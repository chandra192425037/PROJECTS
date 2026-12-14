"""
Automated Tests for Module 4: Vote Counting, Tally Analysis, and Authority Signing
"""

import unittest
from datetime import datetime, timedelta, date
from config import TestConfig
from app import create_app
from models import db, Voter, EligibleVoter, Election, Candidate, VoterKey, VotingToken, Ballot, ElectionResult
from modules.registration import register_voter, verify_voter_otp, issue_voting_token
from modules.rsa_encryption import prepare_ballot_package
from modules.signature_verification import sign_ballot, process_and_cast_ballot
from modules.vote_counting import count_election_votes
from modules.result_audit import verify_authority_tally_signature
from utils.helpers import get_or_create_authority_keys
from utils.crypto_utils import decrypt_private_key_at_rest


class TestVoteCounting(unittest.TestCase):

    def setUp(self):
        self.app = create_app(TestConfig)
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()

        self.authority_priv, self.authority_pub = get_or_create_authority_keys(self.app.config['KEYS_DIR'])

        # Create Election
        self.election = Election(
            title="Counting Test Election 2026",
            start_date=datetime.utcnow() - timedelta(hours=3),
            end_date=datetime.utcnow() + timedelta(hours=1),
            status='OPEN'
        )
        db.session.add(self.election)
        db.session.flush()

        self.c1 = Candidate(election_id=self.election.id, name="Candidate Alpha", party="Alpha Party")
        self.c2 = Candidate(election_id=self.election.id, name="Candidate Beta", party="Beta Party")
        db.session.add_all([self.c1, self.c2])
        db.session.commit()

        # Seed 3 voters: 2 vote for C1, 1 votes for C2
        self.voters = []
        for i in range(1, 4):
            vid = f"VOTECOUNT{i:02d}"
            ev = EligibleVoter(voter_id=vid, full_name=f"Voter {i}", dob=date(2000, 1, 1), email=f"voter{i}@test.com", phone=f"+155500000{i}")
            db.session.add(ev)
            db.session.commit()

            pwd = f"Pass{i}@Secure2026!"
            success, msg, v, otp = register_voter({'full_name': f"Voter {i}", 'voter_id': vid, 'dob': '2000-01-01', 'email': f"voter{i}@test.com", 'phone': f"+155500000{i}", 'password': pwd})
            self.assertTrue(success, f"Registration failed: {msg}")
            verify_voter_otp(v.id, otp)
            self.voters.append((v, pwd))

        # Cast ballots: Voters 0 and 1 choose C1; Voter 2 chooses C2
        choices = [self.c1.id, self.c1.id, self.c2.id]
        for idx, (voter, pwd) in enumerate(self.voters):
            issue_voting_token(voter.id, self.election.id)
            tok = VotingToken.query.filter_by(voter_id=voter.id, election_id=self.election.id).first()
            pkg = prepare_ballot_package(self.election.id, choices[idx], voter.id, tok.id, self.authority_pub)
            vk = VoterKey.query.filter_by(voter_id=voter.id).first()
            v_priv = decrypt_private_key_at_rest(vk.encrypted_private_key, pwd)
            sig = sign_ballot(pkg["ballot_uuid"], pkg["ciphertext_b64"], v_priv)
            process_and_cast_ballot(pkg, sig, voter.id)

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def test_01_unauthorized_counting_while_open_rejected(self):
        """Test 12: Prevent vote counting while election is still OPEN."""
        self.assertEqual(self.election.status, 'OPEN')
        success, msg, summary = count_election_votes(self.election.id, self.authority_priv)
        self.assertFalse(success)
        self.assertIn("must be in CLOSED status", msg)

    def test_02_accurate_vote_counting_and_tally_signing(self):
        """Test 11 & 15: Accurate vote counting, correct winner, margin, and Authority digital signature."""
        # Close election to allow counting
        self.election.status = 'CLOSED'
        db.session.commit()

        success, msg, summary = count_election_votes(self.election.id, self.authority_priv)
        self.assertTrue(success)
        self.assertIsNotNone(summary)

        # Candidate Alpha should have 2 votes, Candidate Beta 1 vote
        self.assertEqual(summary["total_votes_cast"], 3)
        self.assertEqual(summary["winner_candidate_id"], self.c1.id)
        self.assertEqual(summary["winning_margin"], 1)

        # Check election status transitioned to TALLIED
        self.assertEqual(self.election.status, 'TALLIED')

        # Check Election Authority RSA-PSS signature verification on final tally
        sig_valid, sig_msg = verify_authority_tally_signature(self.election.id, self.authority_pub)
        self.assertTrue(sig_valid)
        self.assertIn("verified successfully", sig_msg.lower())


if __name__ == '__main__':
    unittest.main()
