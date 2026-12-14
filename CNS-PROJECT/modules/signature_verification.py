"""
MODULE 3: DIGITAL SIGNATURE VERIFICATION AND BALLOT CASTING
Generates voter digital signatures using RSA-PSS with SHA-256,
verifies voter signatures against public keys, prevents double voting,
enforces database uniqueness, and creates audit records for accepted/rejected ballots.
"""

from datetime import datetime
from typing import Tuple, Optional, Dict, Any
from sqlalchemy.exc import IntegrityError

from models import db, Ballot, BallotSignature, VotingToken, VoterKey, Voter, Election, AuditLog
from utils.crypto_utils import (
    rsa_pss_sign,
    rsa_pss_verify,
    compute_sha256,
    decrypt_private_key_at_rest
)
from utils.helpers import logger


def generate_ballot_digest(ballot_uuid: str, ciphertext_b64: str) -> bytes:
    """
    Constructs deterministic digest bytes to be signed by the voter.
    Digest = SHA-256(ballot_uuid || ciphertext_b64)
    """
    data = f"{ballot_uuid}|{ciphertext_b64}".encode('utf-8')
    return compute_sha256(data).encode('utf-8')


def sign_ballot(ballot_uuid: str, ciphertext_b64: str, voter_private_key_pem: str) -> str:
    """
    Signs the ballot digest using the voter's RSA-2048 private key with RSA-PSS and SHA-256.
    Returns base64-encoded signature.
    """
    digest_bytes = generate_ballot_digest(ballot_uuid, ciphertext_b64)
    signature_b64 = rsa_pss_sign(digest_bytes, voter_private_key_pem)
    return signature_b64


def verify_ballot_signature(
    ballot_uuid: str,
    ciphertext_b64: str,
    signature_b64: str,
    voter_public_key_pem: str
) -> bool:
    """
    Verifies the RSA-PSS signature against the voter's public key.
    """
    digest_bytes = generate_ballot_digest(ballot_uuid, ciphertext_b64)
    return rsa_pss_verify(digest_bytes, signature_b64, voter_public_key_pem)


def process_and_cast_ballot(
    ballot_package: Dict[str, Any],
    signature_b64: str,
    voter_id: int
) -> Tuple[bool, str, Optional[Ballot], Optional[str]]:
    """
    Complete workflow for Module 3:
    1. Validates election status is OPEN
    2. Checks for duplicate voting attempts
    3. Verifies voter's RSA-PSS digital signature using their registered public key
    4. Enforces token validity and single-use
    5. Saves accepted ballot and marks token consumed
    6. Logs audit trail (including rejection reasons if failed)
    Returns (success, message, ballot_instance, receipt_hash).
    """
    # Import here to avoid circular dependencies with Module 5
    from modules.result_audit import record_audit_entry

    election_id = ballot_package.get("election_id")
    ballot_uuid = ballot_package.get("ballot_uuid")
    ciphertext_b64 = ballot_package.get("ciphertext_b64")
    receipt_hash = ballot_package.get("ballot_hash")
    token_id = ballot_package.get("token_id")

    # 1. Verify Election is active and OPEN
    election = Election.query.get(election_id)
    if not election or election.status != 'OPEN':
        reason = f"Election #{election_id} is not currently open for voting (Status: {getattr(election, 'status', 'UNKNOWN')})."
        record_audit_entry(
            event_type="BALLOT_REJECTED_ELECTION_CLOSED",
            election_id=election_id,
            ballot_hash=receipt_hash,
            details=f"Ballot {ballot_uuid} rejected: {reason}"
        )
        return False, reason, None, None

    # 2. Duplicate Voting Check (Voter-level)
    existing_ballot = Ballot.query.filter_by(voter_id=voter_id, election_id=election_id).first()
    if existing_ballot:
        reason = f"Duplicate voting detected: Voter ID {voter_id} has already cast a ballot in Election #{election_id}."
        logger.warning(reason)
        record_audit_entry(
            event_type="BALLOT_REJECTED_DUPLICATE_VOTE",
            election_id=election_id,
            ballot_hash=receipt_hash,
            details=reason
        )
        return False, "Duplicate voting detected. You have already cast your ballot for this election.", None, None

    # 3. Check Voting Token
    token = VotingToken.query.filter_by(voter_id=voter_id, election_id=election_id).first()
    if not token or token.is_used:
        reason = f"Invalid or already consumed voting token for Voter {voter_id} in Election #{election_id}."
        logger.warning(reason)
        record_audit_entry(
            event_type="BALLOT_REJECTED_INVALID_TOKEN",
            election_id=election_id,
            ballot_hash=receipt_hash,
            details=reason
        )
        return False, "Your voting token has already been consumed or is invalid.", None, None

    # 4. Retrieve Voter Public Key
    voter_key = VoterKey.query.filter_by(voter_id=voter_id).first()
    if not voter_key:
        return False, "Voter cryptographic key pair not found in system registry.", None, None

    # 5. Verify RSA-PSS Signature
    is_valid_sig = verify_ballot_signature(
        ballot_uuid=ballot_uuid,
        ciphertext_b64=ciphertext_b64,
        signature_b64=signature_b64,
        voter_public_key_pem=voter_key.public_key_pem
    )

    if not is_valid_sig:
        reason = f"Cryptographic digital signature verification failed for ballot {ballot_uuid}."
        logger.error(reason)
        record_audit_entry(
            event_type="BALLOT_REJECTED_FORGED_SIGNATURE",
            election_id=election_id,
            ballot_hash=receipt_hash,
            details=reason
        )
        return False, "Digital signature verification failed. Ballot was rejected as untrusted or modified.", None, None

    # 6. Atomic Transaction: Record Ballot, Signature, Mark Token, and Audit Log
    try:
        ballot = Ballot(
            ballot_uuid=ballot_uuid,
            election_id=election_id,
            voter_id=voter_id,
            token_id=token.id,
            encrypted_ballot=ciphertext_b64,
            ballot_hash=receipt_hash,
            status='ACCEPTED',
            rejection_reason=None,
            timestamp=datetime.utcnow()
        )
        db.session.add(ballot)
        db.session.flush()

        # Record signature verification record
        sig_record = BallotSignature(
            ballot_id=ballot.id,
            signature_b64=signature_b64,
            signature_algorithm='RSA-PSS-SHA256',
            is_valid=True,
            verified_at=datetime.utcnow()
        )
        db.session.add(sig_record)

        # Mark voting token as consumed
        token.is_used = True
        token.used_at = datetime.utcnow()

        # Record immutable audit hash chain entry
        audit_entry = record_audit_entry(
            event_type="BALLOT_ACCEPTED",
            election_id=election_id,
            ballot_id=ballot.id,
            ballot_hash=receipt_hash,
            details=f"Ballot {ballot_uuid} accepted with verified RSA-PSS signature."
        )

        db.session.commit()
        logger.info(f"Ballot {ballot_uuid} successfully cast, signed, and accepted. Receipt: {receipt_hash}")
        return True, "Your vote has been securely encrypted, digitally signed, and accepted.", ballot, receipt_hash

    except IntegrityError as ie:
        db.session.rollback()
        reason = f"Integrity constraint violation (race condition / duplicate vote): {str(ie)}"
        logger.error(reason)
        record_audit_entry(
            event_type="BALLOT_REJECTED_RACE_CONDITION",
            election_id=election_id,
            ballot_hash=receipt_hash,
            details=reason
        )
        return False, "Duplicate vote prevented: A ballot for this election has already been recorded.", None, None

    except Exception as e:
        db.session.rollback()
        logger.error(f"Unexpected error casting ballot: {str(e)}")
        return False, f"System error while casting ballot: {str(e)}", None, None
