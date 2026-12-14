"""
Audit Log database model for SHA-256 hash-chain immutable verification.
"""

from datetime import datetime
from models import db

class AuditLog(db.Model):
    """
    Immutable cryptographic audit trail record forming a SHA-256 hash chain.
    Every accepted ballot and major election milestone is recorded as a linked block.
    """
    __tablename__ = 'audit_logs'

    id = db.Column(db.Integer, primary_key=True)
    event_id = db.Column(db.String(64), unique=True, nullable=False, index=True)
    event_type = db.Column(db.String(50), nullable=False)  # BALLOT_ACCEPTED, BALLOT_REJECTED, ELECTION_OPENED, TALLY_GENERATED, etc.
    election_id = db.Column(db.Integer, db.ForeignKey('elections.id', ondelete='SET NULL'), nullable=True)
    ballot_id = db.Column(db.Integer, nullable=True)
    ballot_hash = db.Column(db.String(64), nullable=True, index=True)
    details = db.Column(db.Text, nullable=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    
    # Hash-chain links
    prev_hash = db.Column(db.String(64), nullable=False)
    current_hash = db.Column(db.String(64), nullable=False, index=True)

    def __repr__(self):
        return f"<AuditLog #{self.id} Event:{self.event_type} Hash:{self.current_hash[:8]}...>"
