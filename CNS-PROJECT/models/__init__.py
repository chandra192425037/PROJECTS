"""
Models package export.
"""

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

from models.admin import Admin
from models.voter import EligibleVoter, Voter, VoterKey, VotingToken, OTPVerification
from models.election import Election, Candidate, ElectionResult
from models.ballot import Ballot, BallotSignature
from models.audit import AuditLog

__all__ = [
    'db',
    'Admin',
    'EligibleVoter',
    'Voter',
    'VoterKey',
    'VotingToken',
    'OTPVerification',
    'Election',
    'Candidate',
    'ElectionResult',
    'Ballot',
    'BallotSignature',
    'AuditLog',
]
