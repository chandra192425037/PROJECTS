"""
Ballot and Digital Signature database models.
"""

from datetime import datetime
from models import db

class Ballot(db.Model):
    """
    Encrypted voter ballot.
    Stores ONLY ciphertext and metadata. Plaintext choice is NEVER stored here.
    """
    __tablename__ = 'ballots'

    id = db.Column(db.Integer, primary_key=True)
    ballot_uuid = db.Column(db.String(64), unique=True, nullable=False, index=True)
    election_id = db.Column(db.Integer, db.ForeignKey('elections.id', ondelete='CASCADE'), nullable=False)
    voter_id = db.Column(db.Integer, db.ForeignKey('voters.id', ondelete='CASCADE'), nullable=False)
    token_id = db.Column(db.Integer, db.ForeignKey('voting_tokens.id'), nullable=True)
    
    # RSA-OAEP encrypted ballot ciphertext (base64 encoded)
    encrypted_ballot = db.Column(db.Text, nullable=False)
    
    # SHA-256 Receipt Hash of the ballot (published for voter verification)
    ballot_hash = db.Column(db.String(64), nullable=False, index=True)
    
    # Status: ACCEPTED, REJECTED
    status = db.Column(db.String(20), default='ACCEPTED', nullable=False)
    rejection_reason = db.Column(db.String(255), nullable=True)
    
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    # Relationship
    signature = db.relationship('BallotSignature', backref='ballot', uselist=False, cascade='all, delete-orphan')

    # CRITICAL: Enforce strict one ballot per voter per election at the DB engine level
    __table_args__ = (
        db.UniqueConstraint('voter_id', 'election_id', name='uq_voter_election_ballot'),
    )

    def __repr__(self):
        return f"<Ballot UUID:{self.ballot_uuid[:8]} Voter:{self.voter_id} Status:{self.status}>"


class BallotSignature(db.Model):
    """
    Stores voter's RSA-PSS digital signature over the encrypted ballot digest.
    """
    __tablename__ = 'ballot_signatures'

    id = db.Column(db.Integer, primary_key=True)
    ballot_id = db.Column(db.Integer, db.ForeignKey('ballots.id', ondelete='CASCADE'), unique=True, nullable=False)
    
    # Base64-encoded RSA-PSS signature
    signature_b64 = db.Column(db.Text, nullable=False)
    signature_algorithm = db.Column(db.String(32), default='RSA-PSS-SHA256', nullable=False)
    
    is_valid = db.Column(db.Boolean, default=True, nullable=False)
    verified_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<BallotSignature Ballot:{self.ballot_id} Valid:{self.is_valid}>"
