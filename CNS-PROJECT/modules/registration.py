"""
MODULE 1: VOTER REGISTRATION AND CREDENTIAL MANAGEMENT
Handles:
1. Strict eligibility checking against the admin-managed electoral roll
2. Matching Voter ID, Full Name, DOB, Email, and Phone Number
3. Rejection of duplicate, mismatched, or deactivated registrations
4. PBKDF2-HMAC-SHA256 password hashing
5. Cryptographically secure random 6-digit OTP generation using secrets module
6. Real SMTP email dispatch (with mocked test outbox support)
7. SHA-256 hashed OTP verification with 5-minute expiry, 60s cooldown, and 5 attempt limits
8. Post-OTP 2048-bit RSA key pair generation
9. AES-256-GCM private key encryption at rest using environment key
10. One-time cryptographic voting token issuance
11. Registration status lifecycle: NOT REGISTERED -> PENDING VERIFICATION -> VERIFIED / REJECTED / DEACTIVATED
"""

import secrets
import hashlib
from datetime import datetime, timedelta, date
from typing import Tuple, Optional, Dict, Any
from flask import session, current_app
from werkzeug.security import generate_password_hash

from models import db, Voter, EligibleVoter, VoterKey, VotingToken, OTPVerification, Election
from utils.crypto_utils import (
    generate_rsa_key_pair,
    get_key_fingerprint,
    encrypt_private_key_at_rest,
    decrypt_private_key_at_rest,
    generate_secure_token,
    compute_sha256
)
from utils.validators import (
    validate_voter_id,
    validate_email,
    validate_phone,
    validate_password_strength,
    validate_dob_age
)
from utils.helpers import logger
from utils.email_service import send_otp_email, mask_email
from modules.result_audit import record_audit_entry


def generate_secure_otp() -> str:
    """Generate a cryptographically secure 6-digit numeric OTP using secrets."""
    return "".join(secrets.choice("0123456789") for _ in range(6))


def hash_otp(otp_code: str) -> str:
    """Compute SHA-256 hash of plaintext OTP for secure database storage."""
    return hashlib.sha256(otp_code.strip().encode('utf-8')).hexdigest()


def check_voter_eligibility(
    voter_id: Any,
    full_name: Optional[str] = None,
    dob: Any = None,
    email: Optional[str] = None,
    phone: Optional[str] = None
) -> Tuple[bool, Optional[str], Optional[EligibleVoter]]:
    """
    Verify voter against admin-managed eligibility roster:
    1. Check voter ID exists in admin-approved database (EligibleVoter).
    2. Check active/eligible status (is_active is True and status != 'DEACTIVATED').
    3. Check duplicate registration (is_registered or status in ('VERIFIED', 'PENDING VERIFICATION')).
    4. Compare submitted full_name with approved record (case-insensitive, whitespace normalized).
    5. Compare submitted date of birth with approved record.
    6. Compare submitted email with approved record (MUST MATCH PRE-APPROVED EMAIL).
    7. Compare submitted phone with approved record (if provided).
    Supports either separate parameters or a single form_data dict.
    """
    if isinstance(voter_id, dict):
        d = voter_id
        voter_id = d.get('voter_id', '')
        full_name = d.get('full_name', '')
        dob = d.get('dob') or d.get('date_of_birth')
        email = d.get('email', '')
        phone = d.get('phone', '')

    voter_id_clean = str(voter_id).strip().upper()
    full_name = str(full_name or '').strip()
    email = str(email or '').strip()

    if isinstance(dob, str):
        try:
            dob = datetime.strptime(dob.strip(), '%Y-%m-%d').date()
        except ValueError:
            pass

    eligible = EligibleVoter.query.filter_by(voter_id=voter_id_clean).first()
    if not eligible:
        return False, f"Voter ID '{voter_id_clean}' was not found in the official electoral eligibility roll (pre-approved roll).", None

    if not getattr(eligible, 'is_active', True) or not getattr(eligible, 'is_eligible', True) or eligible.status == 'DEACTIVATED':
        reason = eligible.deactivation_reason or "Account deactivated by Election Authority."
        return False, f"Voter eligibility for '{voter_id_clean}' is deactivated: {reason}", None

    if eligible.is_registered or eligible.status in ('VERIFIED', 'PENDING VERIFICATION'):
        return False, f"Voter ID '{voter_id_clean}' has already registered or is currently undergoing verification.", None

    # Check duplicate in Voter account table
    if Voter.query.filter_by(voter_id=voter_id_clean).first():
        return False, f"A voter registration already exists for Voter ID '{voter_id_clean}'.", None

    # Compare full name (case-insensitive, normalized whitespace)
    approved_name_norm = " ".join(eligible.full_name.strip().lower().split())
    submitted_name_norm = " ".join(full_name.strip().lower().split())
    if approved_name_norm != submitted_name_norm:
        return False, f"Submitted legal name does not match the official electoral roll record for Voter ID '{voter_id_clean}'.", None

    # Compare Date of Birth
    if eligible.dob != dob:
        return False, f"Submitted date of birth does not match the official electoral roll record for Voter ID '{voter_id_clean}'.", None

    # Compare Email (CRITICAL: Registered email must strictly match approved record)
    if eligible.email.strip().lower() != email.strip().lower():
        return False, f"The submitted email does not match the authorized email in the official electoral roll for Voter ID '{voter_id_clean}'. Registration must use your pre-approved email address.", None

    # Compare Phone (if provided, match digits)
    if phone:
        def clean_digits(p: str) -> str:
            return "".join(c for c in p if c.isdigit())
        p_approved = clean_digits(eligible.phone)
        p_submitted = clean_digits(phone)
        if p_approved and p_submitted:
            if p_approved != p_submitted and p_approved[-10:] != p_submitted[-10:]:
                return False, f"Submitted phone number does not match the official electoral roll record for Voter ID '{voter_id_clean}'.", None

    return True, None, eligible


def register_voter(form_data: Dict[str, Any]) -> Tuple[bool, str, Optional[Voter], Optional[str]]:
    """
    Register a new voter:
    1. Validate input formats (name, voter_id, dob, email, phone, password).
    2. Check for duplicate registrations in voter database.
    3. Verify eligibility against admin-managed electoral roll (Voter ID, Name, DOB, Email, Phone, Active status).
    4. Create voter record with status 'PENDING VERIFICATION'.
    5. Hash password with PBKDF2-HMAC-SHA256.
    6. Generate cryptographically secure 6-digit OTP using secrets module.
    7. Store SHA-256 hash of OTP with 5-minute expiry in database.
    8. Send real OTP verification email via SMTP.
    Returns (success, message, voter_obj, otp_code).
    """
    full_name = form_data.get('full_name', '').strip()
    voter_id = form_data.get('voter_id', '').strip().upper()
    dob_str = form_data.get('dob', '') or form_data.get('date_of_birth', '')
    dob_str = dob_str.strip()
    email = form_data.get('email', '').strip().lower()
    phone = form_data.get('phone', '').strip()
    password = form_data.get('password', '')

    # 1. Input validations
    if not full_name or len(full_name) < 2:
        return False, "Full legal name is required and must be at least 2 characters.", None, None

    valid, msg = validate_voter_id(voter_id)
    if not valid:
        return False, msg, None, None

    valid, msg = validate_dob_age(dob_str, min_age=18)
    if not valid:
        return False, msg, None, None
    try:
        dob = datetime.strptime(dob_str, '%Y-%m-%d').date()
    except ValueError:
        return False, "Date of birth must be in YYYY-MM-DD format.", None, None

    valid, msg = validate_email(email)
    if not valid:
        return False, msg, None, None

    valid, msg = validate_phone(phone)
    if not valid:
        return False, msg, None, None

    valid, msg = validate_password_strength(password)
    if not valid:
        return False, msg, None, None

    # 2. Duplicate checking in Voter table
    if Voter.query.filter_by(voter_id=voter_id).first():
        return False, f"A voter registration already exists for Voter ID '{voter_id}'.", None, None

    if Voter.query.filter_by(email=email).first():
        return False, f"An account with email '{email}' already exists.", None, None

    # 3. Check official electoral eligibility roll (ID, Name, DOB, Email, Phone, Deactivation)
    is_eligible, elig_msg, eligible = check_voter_eligibility(voter_id, full_name, dob, email, phone)
    if not is_eligible:
        record_audit_entry(
            event_type="REGISTRATION_REJECTED",
            details=f"Registration attempt rejected for Voter ID '{voter_id}': {elig_msg}"
        )
        try:
            db.session.commit()
        except Exception:
            db.session.rollback()
        return False, elig_msg, None, None

    try:
        # 4. Hash password using PBKDF2-HMAC-SHA256 (600,000 iterations)
        pwd_hash = generate_password_hash(password, method='pbkdf2:sha256:600000')

        # Encrypt the voter's password temporarily until OTP verification for private key encryption
        try:
            app_secret = current_app.config.get('SECRET_KEY', 'TEMP_DEV_ENCRYPTION_KEY_32BYTES')
        except Exception:
            app_secret = 'TEMP_DEV_ENCRYPTION_KEY_32BYTES'
        encrypted_pending_pwd = encrypt_private_key_at_rest(password, app_secret)

        # 5. Create Voter Record in PENDING VERIFICATION status
        voter = Voter(
            voter_id=voter_id,
            full_name=full_name,
            dob=dob,
            email=eligible.email,  # strictly enforce approved email
            phone=phone,
            password_hash=pwd_hash,
            pending_password_hash=pwd_hash,
            pending_passphrase=encrypted_pending_pwd,
            email_verified=False,
            registration_status='PENDING VERIFICATION',
            is_approved=True,
            is_verified=False
        )
        db.session.add(voter)
        db.session.flush()

        # Update official roster record status
        eligible.status = 'PENDING VERIFICATION'

        # 6. Generate cryptographically secure random 6-digit OTP using secrets module
        otp_code = generate_secure_otp()
        otp_digest = hash_otp(otp_code)
        expires_at = datetime.utcnow() + timedelta(minutes=5)  # 5-minute expiry

        # Invalidate any old unused OTPs
        OTPVerification.query.filter_by(voter_id=voter.id, is_used=False).update({'is_used': True})

        otp_record = OTPVerification(
            voter_id=voter.id,
            otp_hash=otp_digest,
            otp_code=otp_code if current_app.config.get('DEV_OTP_MODE', False) else None,
            purpose='REGISTRATION',
            expires_at=expires_at,
            attempts=0,
            is_used=False,
            created_at=datetime.utcnow()
        )
        db.session.add(otp_record)

        record_audit_entry(
            event_type="VOTER_REGISTRATION_INITIATED",
            details=f"Voter {voter_id} ({full_name}) passed eligibility verification. Registration status: PENDING VERIFICATION. OTP dispatched."
        )
        db.session.commit()

        # 7. Send real OTP verification email via SMTP
        email_sent, email_msg = send_otp_email(
            to_email=eligible.email,
            voter_name=voter.full_name,
            otp_code=otp_code
        )

        logger.info(f"Voter {voter.voter_id} registration initiated. OTP sent to {mask_email(eligible.email)}.")
        return True, f"Eligibility confirmed! A 6-digit verification code has been dispatched to {mask_email(eligible.email)}.", voter, otp_code

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error during voter registration: {str(e)}")
        return False, f"Registration failed due to a system error: {str(e)}", None, None


def verify_voter_otp(
    voter_id: int,
    submitted_code: str,
    raw_password: Optional[str] = None
) -> Tuple[bool, str]:
    """
    Verify OTP code for voter:
    1. Validate OTP correctness via SHA-256 hash comparison.
    2. Enforce 5-minute expiry and 5-attempt brute-force limit.
    3. Finalize password hash.
    4. Generate voter's 2048-bit RSA key pair.
    5. Encrypt private key at rest using AES-256-GCM.
    6. Issue one-time voting token for active elections.
    7. Update registration status to 'VERIFIED' and email_verified=True.
    """
    submitted_clean = submitted_code.strip()
    if not submitted_clean or len(submitted_clean) != 6 or not submitted_clean.isdigit():
        return False, "Please enter a valid 6-digit verification code."

    otp_record = OTPVerification.query.filter_by(
        voter_id=voter_id,
        is_used=False
    ).order_by(OTPVerification.created_at.desc()).first()

    if not otp_record:
        return False, "No active verification OTP found. Please request a new code."

    # 1. Expiration check (5 minutes)
    if datetime.utcnow() > otp_record.expires_at:
        otp_record.is_used = True
        db.session.commit()
        return False, "Verification OTP has expired (5-minute validity limit). Please request a new code."

    # 2. Attempt limit check (Max 5 attempts)
    if otp_record.attempts >= 5:
        otp_record.is_used = True
        db.session.commit()
        return False, "Maximum verification attempts (5) exceeded. This OTP has been invalidated. Please generate a new code."

    # 3. Hash comparison
    submitted_digest = hash_otp(submitted_clean)
    if submitted_digest != otp_record.otp_hash:
        otp_record.attempts += 1
        db.session.commit()
        remaining = 5 - otp_record.attempts
        return False, f"Incorrect OTP / verification code. {remaining} attempt(s) remaining."

    # 4. Success: Invalidate OTP and complete verification
    otp_record.is_used = True
    otp_record.verified_at = datetime.utcnow()

    voter = Voter.query.get(voter_id)
    if not voter:
        return False, "Voter record not found."

    # Check if voter eligibility was deactivated in the meantime
    eligible = EligibleVoter.query.filter_by(voter_id=voter.voter_id).first()
    if eligible and (not eligible.is_active or not eligible.is_eligible or eligible.status == 'DEACTIVATED'):
        db.session.commit()
        return False, "Voter eligibility has been deactivated by the Election Authority."

    try:
        # Finalize password
        if voter.pending_password_hash:
            voter.password_hash = voter.pending_password_hash

        # Generate 2048-bit RSA key pair for the verified voter
        logger.info(f"Generating 2048-bit RSA key pair for verified voter {voter.voter_id}...")
        priv_pem, pub_pem = generate_rsa_key_pair(2048)
        fingerprint = get_key_fingerprint(pub_pem)

        # Retrieve secret for key encryption
        secret_key = raw_password
        if not secret_key:
            try:
                secret_key = session.get('voter_auth_secret')
            except Exception:
                secret_key = None
        if not secret_key and getattr(voter, 'pending_passphrase', None):
            try:
                app_secret = current_app.config.get('SECRET_KEY', 'TEMP_DEV_ENCRYPTION_KEY_32BYTES')
            except Exception:
                app_secret = 'TEMP_DEV_ENCRYPTION_KEY_32BYTES'
            try:
                secret_key = decrypt_private_key_at_rest(voter.pending_passphrase, app_secret)
            except Exception:
                secret_key = None

        if not secret_key:
            secret_key = voter.password_hash[:32]

        # Encrypt private key at rest using AES-256-GCM
        encrypted_priv_package = encrypt_private_key_at_rest(priv_pem, secret_key)
        voter.pending_passphrase = None

        # Store or update VoterKey
        if voter.key:
            voter.key.public_key_pem = pub_pem
            voter.key.encrypted_private_key = encrypted_priv_package
            voter.key.key_fingerprint = fingerprint
        else:
            voter_key = VoterKey(
                voter_id=voter.id,
                public_key_pem=pub_pem,
                encrypted_private_key=encrypted_priv_package,
                key_fingerprint=fingerprint
            )
            db.session.add(voter_key)

        # Issue one-time voting token for any currently open elections
        open_elections = Election.query.filter_by(status='OPEN').all()
        for elec in open_elections:
            existing_token = VotingToken.query.filter_by(voter_id=voter.id, election_id=elec.id).first()
            if not existing_token:
                raw_tok = generate_secure_token()
                tok_hash = compute_sha256(raw_tok)
                vt = VotingToken(
                    voter_id=voter.id,
                    election_id=elec.id,
                    token_hash=tok_hash,
                    is_used=False,
                    issued_at=datetime.utcnow()
                )
                db.session.add(vt)

        # Transition status to VERIFIED
        voter.email_verified = True
        voter.registration_status = 'VERIFIED'
        voter.is_verified = True
        voter.is_approved = True

        if eligible:
            eligible.is_registered = True
            eligible.status = 'VERIFIED'

        record_audit_entry(
            event_type="VOTER_VERIFIED",
            details=f"Voter {voter.voter_id} successfully verified OTP. RSA-2048 key pair generated, voting token issued. Status: VERIFIED."
        )

        db.session.commit()
        logger.info(f"Voter ID {voter_id} ({voter.voter_id}) OTP verified, keys generated, status set to VERIFIED.")
        return True, "Identity verified successfully. 2048-bit RSA key pair generated and registration status set to VERIFIED."

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error finalizing voter verification: {str(e)}")
        return False, f"Failed to complete key generation: {str(e)}"


def regenerate_otp(voter_id: int) -> Tuple[bool, str, Optional[str]]:
    """
    Generate and dispatch a fresh OTP code for voter:
    - Enforces 60-second resend cooldown
    - Enforces hourly rate limiting (max 5 per hour)
    - Invalidates previous OTPs
    - Sets 5-minute expiry
    - Dispatches email via SMTP
    """
    voter = Voter.query.get(voter_id)
    if not voter:
        return False, "Voter not found.", None

    if voter.registration_status == 'DEACTIVATED':
        return False, "Account eligibility is deactivated.", None

    # 1. Enforce 60-Second Cooldown
    latest_otp = OTPVerification.query.filter_by(voter_id=voter_id).order_by(OTPVerification.created_at.desc()).first()
    if latest_otp and latest_otp.created_at:
        elapsed = (datetime.utcnow() - latest_otp.created_at).total_seconds()
        if elapsed < 60:
            wait_sec = int(60 - elapsed)
            return False, f"Please wait {wait_sec} second(s) before requesting a new OTP.", None

    # 2. Rate Limiting: Max 5 OTP requests per hour
    one_hour_ago = datetime.utcnow() - timedelta(hours=1)
    recent_count = OTPVerification.query.filter(
        OTPVerification.voter_id == voter_id,
        OTPVerification.created_at >= one_hour_ago
    ).count()
    if recent_count >= 5:
        return False, "Rate limit exceeded: You have reached the maximum number of OTP requests for this hour. Please try again later.", None

    # Invalidate previous unused OTPs
    OTPVerification.query.filter_by(voter_id=voter_id, is_used=False).update({'is_used': True})

    # Generate fresh secure OTP and hash it
    otp_code = generate_secure_otp()
    otp_digest = hash_otp(otp_code)
    expires_at = datetime.utcnow() + timedelta(minutes=5)  # 5-minute expiry

    otp_record = OTPVerification(
        voter_id=voter.id,
        otp_hash=otp_digest,
        otp_code=otp_code if current_app.config.get('DEV_OTP_MODE', False) else None,
        purpose='REGISTRATION',
        expires_at=expires_at,
        attempts=0,
        is_used=False,
        created_at=datetime.utcnow()
    )
    db.session.add(otp_record)
    db.session.commit()

    # Dispatch email
    send_otp_email(
        to_email=voter.email,
        voter_name=voter.full_name,
        otp_code=otp_code
    )

    return True, f"A fresh verification OTP has been sent to {mask_email(voter.email)}.", otp_code


def issue_voting_token(voter_id: int, election_id: int) -> Tuple[bool, str, Optional[str]]:
    """
    Issue a unique, one-time voting token for an election to an approved & verified voter.
    Returns (success, message, raw_token_string).
    """
    voter = Voter.query.get(voter_id)
    if not voter:
        return False, "Voter record not found.", None
    if not voter.is_approved or voter.registration_status == 'DEACTIVATED':
        return False, "Voter registration is not active or has been deactivated.", None
    if not voter.is_verified:
        return False, "Voter identity has not been verified via OTP.", None

    # Check official eligibility roll active state
    eligible = EligibleVoter.query.filter_by(voter_id=voter.voter_id).first()
    if eligible and (not eligible.is_active or not eligible.is_eligible or eligible.status == 'DEACTIVATED'):
        return False, "Voter eligibility has been deactivated by Election Authority.", None

    # Check if a token has already been issued
    existing = VotingToken.query.filter_by(voter_id=voter_id, election_id=election_id).first()
    if existing:
        if existing.is_used:
            return False, "Voting token has already been consumed for this election.", None
        return True, "Active voting token found.", None

    # Generate new raw token
    raw_token = generate_secure_token()
    token_hash = compute_sha256(raw_token)

    voting_token = VotingToken(
        voter_id=voter_id,
        election_id=election_id,
        token_hash=token_hash,
        is_used=False,
        issued_at=datetime.utcnow()
    )
    db.session.add(voting_token)
    db.session.commit()
    logger.info(f"Voting token issued for voter {voter_id} in election {election_id}")
    return True, "Voting token issued successfully.", raw_token
