"""
Election-related database models: Election, Candidate, ElectionResult.
"""

from datetime import datetime
from models import db

class Election(db.Model):
    """Election managed by the Election Authority."""
    __tablename__ = 'elections'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    description = db.Column(db.Text, nullable=True)
    start_date = db.Column(db.DateTime, nullable=False)
    end_date = db.Column(db.DateTime, nullable=False)
    # Status: DRAFT, OPEN, CLOSED, TALLIED, PUBLISHED
    status = db.Column(db.String(20), default='DRAFT', nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    candidates = db.relationship('Candidate', backref='election', lazy=True, cascade='all, delete-orphan')
    ballots = db.relationship('Ballot', backref='election', lazy='dynamic', cascade='all, delete-orphan')
    results = db.relationship('ElectionResult', backref='election', lazy=True, cascade='all, delete-orphan')
    tokens = db.relationship('VotingToken', backref='election', lazy='dynamic', cascade='all, delete-orphan')
    audit_logs = db.relationship('AuditLog', backref='election', lazy='dynamic')

    @property
    def is_open(self) -> bool:
        return self.status == 'OPEN'

    @property
    def is_closed(self) -> bool:
        return self.status in ('CLOSED', 'TALLIED', 'PUBLISHED')

    @property
    def is_published(self) -> bool:
        return self.status == 'PUBLISHED'

    def __repr__(self):
        return f"<Election {self.id}: {self.title} [{self.status}]>"


class Candidate(db.Model):
    """Candidate standing for an election."""
    __tablename__ = 'candidates'

    id = db.Column(db.Integer, primary_key=True)
    election_id = db.Column(db.Integer, db.ForeignKey('elections.id', ondelete='CASCADE'), nullable=False)
    name = db.Column(db.String(120), nullable=False)
    party = db.Column(db.String(100), nullable=False)
    manifesto = db.Column(db.Text, nullable=True)
    photo_url = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f"<Candidate {self.id}: {self.name} ({self.party})>"


class ElectionResult(db.Model):
    """Candidate-wise tallied and published election outcome with authority digital signature."""
    __tablename__ = 'election_results'

    id = db.Column(db.Integer, primary_key=True)
    election_id = db.Column(db.Integer, db.ForeignKey('elections.id', ondelete='CASCADE'), nullable=False)
    candidate_id = db.Column(db.Integer, db.ForeignKey('candidates.id', ondelete='CASCADE'), nullable=False)
    vote_count = db.Column(db.Integer, default=0, nullable=False)
    is_winner = db.Column(db.Boolean, default=False)
    winning_margin = db.Column(db.Integer, default=0)
    turnout_percentage = db.Column(db.Float, default=0.0)
    total_votes_cast = db.Column(db.Integer, default=0)
    total_registered_voters = db.Column(db.Integer, default=0)
    total_rejected_ballots = db.Column(db.Integer, default=0)
    
    # Authority Digital Signature on the complete election tally
    tally_signature_b64 = db.Column(db.Text, nullable=True)
    tally_digest = db.Column(db.String(64), nullable=True)
    published_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    candidate = db.relationship('Candidate', backref='results')

    def __repr__(self):
        return f"<ElectionResult Election:{self.election_id} Candidate:{self.candidate_id} Votes:{self.vote_count}>"
