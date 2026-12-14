"""
Automated Tests for Duplicate Voting Prevention and Token Enforcements
"""

import unittest
from datetime import datetime, timedelta, date
from config import TestConfig
from app import create_app
from models import db, Voter, EligibleVoter, Election, Candidate, VoterKey, VotingToken, Ballot
from modules.registration import register_voter, verify_voter_otp, issue_voting_token
from modules.rsa_encryption import prepare_ballot_package
from modules.signature_verification import sign_ballot, process_and_cast_ballot
from utils.helpers import get_or_create_authority_keys
from utils.crypto_utils import decrypt_private_key_at_rest


class TestDuplicateVoting(unittest.TestCase):

    def setUp(self):
        self.app = create_app(TestConfig)
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()

        # Seed pre-approved voter
        ev = EligibleVoter(
            voter_id="VOTER_DUP_01",
            full_name="Duplicate Tester",
            dob=date(2000, 1, 1),
            email="tester@dup.edu",
            phone="+1555000999",
            is_registered=False
        )
        db.session.add(ev)
        db.session.commit()

        # Register voter
        voter_pwd = "VoterPassword@2026!"
        self.voter_pwd = voter_pwd
        _, _, self.voter, otp_code = register_voter({
            'full_name': 'Duplicate Tester',
            'voter_id': 'VOTER_DUP_01',
            'dob': '2000-01-01',
            'email': 'tester@dup.edu',
            'phone': '+1555000999',
            'password': voter_pwd
        })
        verify_voter_otp(self.voter.id, otp_code)

        # Seed Election & Candidates
        self.election = Election(
            title="Integrity Election 2026",
            start_date=datetime.utcnow() - timedelta(hours=1),
            end_date=datetime.utcnow() + timedelta(days=2),
            status='OPEN'
        )
        db.session.add(self.election)
        db.session.flush()

        self.c1 = Candidate(election_id=self.election.id, name="Candidate Alpha", party="Party A")
        self.c2 = Candidate(election_id=self.election.id, name="Candidate Beta", party="Party B")
        db.session.add_all([self.c1, self.c2])
        db.session.commit()

        _, self.authority_pub = get_or_create_authority_keys(self.app.config['KEYS_DIR'])

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def test_01_single_vote_accepted_and_token_consumed(self):
        """Test: First ballot submission succeeds and marks token consumed."""
        # Issue voting token
        issue_voting_token(self.voter.id, self.election.id)
        token = VotingToken.query.filter_by(voter_id=self.voter.id, election_id=self.election.id).first()
        self.assertFalse(token.is_used)

        # Prepare & cast ballot
        ballot_pkg = prepare_ballot_package(
            election_id=self.election.id,
            candidate_id=self.c1.id,
            voter_id=self.voter.id,
            token_id=token.id,
            authority_public_key_pem=self.authority_pub
        )

        voter_key = VoterKey.query.filter_by(voter_id=self.voter.id).first()
        voter_priv = decrypt_private_key_at_rest(voter_key.encrypted_private_key, self.voter_pwd)
        sig = sign_ballot(ballot_pkg["ballot_uuid"], ballot_pkg["ciphertext_b64"], voter_priv)

        success, msg, ballot_obj, receipt = process_and_cast_ballot(ballot_pkg, sig, self.voter.id)
        self.assertTrue(success)
        self.assertEqual(ballot_obj.status, 'ACCEPTED')

        # Check token is now marked used
        token = VotingToken.query.filter_by(voter_id=self.voter.id, election_id=self.election.id).first()
        self.assertTrue(token.is_used)

    def test_02_duplicate_voting_attempt_rejected(self):
        """Test 9: Prevent multiple votes from same voter in same election."""
        # Vote 1
        issue_voting_token(self.voter.id, self.election.id)
        token = VotingToken.query.filter_by(voter_id=self.voter.id, election_id=self.election.id).first()
        ballot_pkg1 = prepare_ballot_package(self.election.id, self.c1.id, self.voter.id, token.id, self.authority_pub)
        voter_key = VoterKey.query.filter_by(voter_id=self.voter.id).first()
        voter_priv = decrypt_private_key_at_rest(voter_key.encrypted_private_key, self.voter_pwd)
        sig1 = sign_ballot(ballot_pkg1["ballot_uuid"], ballot_pkg1["ciphertext_b64"], voter_priv)
        success1, _, _, _ = process_and_cast_ballot(ballot_pkg1, sig1, self.voter.id)
        self.assertTrue(success1)

        # Attempt Vote 2 (Duplicate Voting)
        ballot_pkg2 = prepare_ballot_package(self.election.id, self.c2.id, self.voter.id, token.id, self.authority_pub)
        sig2 = sign_ballot(ballot_pkg2["ballot_uuid"], ballot_pkg2["ciphertext_b64"], voter_priv)
        success2, msg2, ballot_obj2, _ = process_and_cast_ballot(ballot_pkg2, sig2, self.voter.id)
        
        self.assertFalse(success2)
        self.assertIn("duplicate voting detected", msg2.lower())

    def test_03_invalid_or_consumed_token_rejected(self):
        """Test 10: Reject ballot when voting token is invalid or consumed."""
        # Manually create consumed token
        token = VotingToken(
            voter_id=self.voter.id,
            election_id=self.election.id,
            token_hash="FAKE_USED_HASH_12345678",
            is_used=True
        )
        db.session.add(token)
        db.session.commit()

        ballot_pkg = prepare_ballot_package(self.election.id, self.c1.id, self.voter.id, token.id, self.authority_pub)
        voter_key = VoterKey.query.filter_by(voter_id=self.voter.id).first()
        voter_priv = decrypt_private_key_at_rest(voter_key.encrypted_private_key, self.voter_pwd)
        sig = sign_ballot(ballot_pkg["ballot_uuid"], ballot_pkg["ciphertext_b64"], voter_priv)

        success, msg, _, _ = process_and_cast_ballot(ballot_pkg, sig, self.voter.id)
        self.assertFalse(success)
        self.assertIn("token", msg.lower())


if __name__ == '__main__':
    unittest.main()
