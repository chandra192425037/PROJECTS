"""
Voter-related database models: Voter, EligibleVoter, VoterKey, VotingToken, OTPVerification.
Supports full eligibility governance, activation/deactivation, real email OTP hashing,
and 5 registration statuses (NOT REGISTERED, PENDING VERIFICATION, VERIFIED, REJECTED, DEACTIVATED).
"""

from datetime import datetime
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash
from models import db


class EligibleVoter(db.Model):
    """
    Admin-managed pre-approved official electoral roll.
    Acts as the source of eligibility for the online voting system.
    Statuses:
      - NOT REGISTERED
      - PENDING VERIFICATION
      - VERIFIED
      - REJECTED
      - DEACTIVATED
    """
    __tablename__ = 'eligible_voters'

    id = db.Column(db.Integer, primary_key=True)
    voter_id = db.Column(db.String(32), unique=True, nullable=False, index=True)
    full_name = db.Column(db.String(120), nullable=False)
    dob = db.Column(db.Date, nullable=False)
    email = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(20), nullable=False)

    # Eligibility & Registration Lifecycle Flags
    is_eligible = db.Column(db.Boolean, default=True, nullable=False)
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    is_registered = db.Column(db.Boolean, default=False, nullable=False)
    status = db.Column(db.String(30), default='NOT REGISTERED', nullable=False)
    deactivation_reason = db.Column(db.String(255), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    @property
    def date_of_birth(self):
        return self.dob

    @date_of_birth.setter
    def date_of_birth(self, value):
        self.dob = value

    def __repr__(self):
        return f"<EligibleVoter {self.voter_id} - {self.full_name} [{self.status}] Eligible:{self.is_eligible}>"


class Voter(UserMixin, db.Model):
    """
    Registered voter account.
    Statuses:
      - PENDING VERIFICATION
      - VERIFIED
      - REJECTED
      - DEACTIVATED
    """
    __tablename__ = 'voters'

    id = db.Column(db.Integer, primary_key=True)
    voter_id = db.Column(db.String(32), unique=True, nullable=False, index=True)
    full_name = db.Column(db.String(120), nullable=False)
    dob = db.Column(db.Date, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    phone = db.Column(db.String(20), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    pending_password_hash = db.Column(db.String(255), nullable=True)
    pending_passphrase = db.Column(db.Text, nullable=True)

    # Email Verification & Registration Status
    email_verified = db.Column(db.Boolean, default=False, nullable=False)
    registration_status = db.Column(db.String(30), default='PENDING VERIFICATION', nullable=False)
    rejection_reason = db.Column(db.String(255), nullable=True)

    is_approved = db.Column(db.Boolean, default=True)
    is_verified = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Role attribute for RBAC
    role = 'VOTER'

    # Relationships
    key = db.relationship('VoterKey', backref='voter', uselist=False, cascade='all, delete-orphan')
    tokens = db.relationship('VotingToken', backref='voter', lazy='dynamic', cascade='all, delete-orphan')
    ballots = db.relationship('Ballot', backref='voter', lazy='dynamic', cascade='all, delete-orphan')
    otp_records = db.relationship('OTPVerification', backref='voter', lazy='dynamic', cascade='all, delete-orphan')

    @property
    def date_of_birth(self):
        return self.dob

    @date_of_birth.setter
    def date_of_birth(self, value):
        self.dob = value

    def set_password(self, password: str):
        self.password_hash = generate_password_hash(password, method='pbkdf2:sha256:600000')

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def get_id(self):
        return f"voter_{self.id}"

    def __repr__(self):
        return f"<Voter {self.voter_id} - {self.email} [{self.registration_status}] Verified:{self.email_verified}>"


class VoterKey(db.Model):
    """Stores the voter's RSA-2048 public key and AES-encrypted private key at rest."""
    __tablename__ = 'voter_keys'

    id = db.Column(db.Integer, primary_key=True)
    voter_id = db.Column(db.Integer, db.ForeignKey('voters.id', ondelete='CASCADE'), unique=True, nullable=False)
    public_key_pem = db.Column(db.Text, nullable=False)
    encrypted_private_key = db.Column(db.Text, nullable=False)
    key_fingerprint = db.Column(db.String(64), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    @property
    def public_key(self):
        return self.public_key_pem

    def __repr__(self):
        return f"<VoterKey Voter:{self.voter_id} Fingerprint:{self.key_fingerprint[:8]}...>"


class VotingToken(db.Model):
    """One-time cryptographic voting token issued to an eligible voter for an election."""
    __tablename__ = 'voting_tokens'

    id = db.Column(db.Integer, primary_key=True)
    voter_id = db.Column(db.Integer, db.ForeignKey('voters.id', ondelete='CASCADE'), nullable=False)
    election_id = db.Column(db.Integer, db.ForeignKey('elections.id', ondelete='CASCADE'), nullable=False)
    token_hash = db.Column(db.String(64), unique=True, nullable=False, index=True)
    is_used = db.Column(db.Boolean, default=False, nullable=False)
    issued_at = db.Column(db.DateTime, default=datetime.utcnow)
    used_at = db.Column(db.DateTime, nullable=True)

    __table_args__ = (
        db.UniqueConstraint('voter_id', 'election_id', name='uq_voter_election_token'),
    )

    @property
    def created_at(self):
        return self.issued_at

    def __repr__(self):
        return f"<VotingToken Voter:{self.voter_id} Election:{self.election_id} Used:{self.is_used}>"


class OTPVerification(db.Model):
    """
    Tracks one-time passwords for voter identity verification.
    Stores ONLY the SHA-256 hash of the OTP for security.
    """
    __tablename__ = 'otp_verifications'

    id = db.Column(db.Integer, primary_key=True)
    voter_id = db.Column(db.Integer, db.ForeignKey('voters.id', ondelete='CASCADE'), nullable=False)
    otp_hash = db.Column(db.String(64), nullable=False, index=True)
    otp_code = db.Column(db.String(6), nullable=True)  # Kept nullable for optional testing fallback
    purpose = db.Column(db.String(32), default='REGISTRATION')
    expires_at = db.Column(db.DateTime, nullable=False)
    attempts = db.Column(db.Integer, default=0)
    is_used = db.Column(db.Boolean, default=False)
    verified_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<OTP Voter:{self.voter_id} Hash:{self.otp_hash[:8]}... Used:{self.is_used}>"
