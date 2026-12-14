"""
Automated Tests for Module 1: Voter Registration, Eligibility Verification, and OTP Workflow.
Verifies the complete 2-phase lifecycle:
1. Registration eligibility validation (ID, Name, DOB, Deactivation checks) -> PENDING VERIFICATION
2. OTP verification -> RSA-2048 key pair generation -> VERIFIED status
"""

import unittest
from datetime import date
from config import TestConfig
from app import create_app
from models import db, Voter, EligibleVoter, OTPVerification, VoterKey
from modules.registration import register_voter, verify_voter_otp, check_voter_eligibility


class TestVoterRegistration(unittest.TestCase):

    def setUp(self):
        self.app = create_app(TestConfig)
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()

        # Seed pre-approved eligible voters
        ev1 = EligibleVoter(
            voter_id="TESTVOTER01",
            full_name="Alice Candidate",
            dob=date(2000, 1, 15),
            email="alice@test.edu",
            phone="+1555111222",
            is_registered=False,
            is_active=True,
            status='NOT REGISTERED'
        )
        ev2 = EligibleVoter(
            voter_id="TESTVOTER02",
            full_name="Bob Underage",
            dob=date(2015, 6, 20),  # Underage
            email="bob@test.edu",
            phone="+1555333444",
            is_registered=False,
            is_active=True,
            status='NOT REGISTERED'
        )
        ev3 = EligibleVoter(
            voter_id="TESTVOTER03",
            full_name="Charles Deactivated",
            dob=date(1998, 4, 10),
            email="charles@test.edu",
            phone="+1555444555",
            is_registered=False,
            is_active=False,
            status='DEACTIVATED',
            deactivation_reason="Flagged for administrative review."
        )
        db.session.add_all([ev1, ev2, ev3])
        db.session.commit()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def test_01_successful_voter_registration_lifecycle(self):
        """Test 1: Full registration lifecycle: PENDING VERIFICATION -> OTP -> VERIFIED + RSA Keys."""
        form_data = {
            'full_name': 'Alice Candidate',
            'voter_id': 'TESTVOTER01',
            'dob': '2000-01-15',
            'email': 'alice@test.edu',
            'phone': '+1555111222',
            'password': 'SecurePassword@2026'
        }
        success, msg, voter, otp_code = register_voter(form_data)
        self.assertTrue(success)
        self.assertIsNotNone(voter)
        self.assertEqual(len(otp_code), 6)
        self.assertEqual(voter.registration_status, 'PENDING VERIFICATION')
        self.assertFalse(voter.is_verified)
        
        # RSA keys should be deferred until OTP verification
        voter_key = VoterKey.query.filter_by(voter_id=voter.id).first()
        self.assertIsNone(voter_key)

        # Complete OTP Verification
        otp_ok, otp_msg = verify_voter_otp(voter.id, otp_code, raw_password=form_data['password'])
        self.assertTrue(otp_ok)
        
        # Verify RSA-2048 key was generated upon OTP verification
        voter_key = VoterKey.query.filter_by(voter_id=voter.id).first()
        self.assertIsNotNone(voter_key)
        self.assertIn("BEGIN PUBLIC KEY", voter_key.public_key_pem)

        # Verify voter status transitioned to VERIFIED
        updated_voter = Voter.query.get(voter.id)
        self.assertTrue(updated_voter.is_verified)
        self.assertEqual(updated_voter.registration_status, 'VERIFIED')

        # Verify electoral roll record transitioned to VERIFIED
        ev = EligibleVoter.query.filter_by(voter_id='TESTVOTER01').first()
        self.assertTrue(ev.is_registered)
        self.assertEqual(ev.status, 'VERIFIED')

    def test_02_duplicate_voter_registration_rejection(self):
        """Test 2: Reject duplicate voter ID and duplicate email registrations."""
        form_data = {
            'full_name': 'Alice Candidate',
            'voter_id': 'TESTVOTER01',
            'dob': '2000-01-15',
            'email': 'alice@test.edu',
            'phone': '+1555111222',
            'password': 'SecurePassword@2026'
        }
        # First registration
        success1, _, voter1, _ = register_voter(form_data)
        self.assertTrue(success1)

        # Attempt duplicate registration with same voter ID
        success2, msg2, voter2, _ = register_voter(form_data)
        self.assertFalse(success2)
        self.assertIn("already exists", msg2.lower())

    def test_03_ineligible_voter_rejection(self):
        """Test 3: Reject registration for voter not on official eligibility roll."""
        form_data = {
            'full_name': 'Mallory Hacker',
            'voter_id': 'UNLISTED999',
            'dob': '1999-05-10',
            'email': 'mallory@external.net',
            'phone': '+1555999000',
            'password': 'SecurePassword@2026'
        }
        success, msg, voter, _ = register_voter(form_data)
        self.assertFalse(success)
        self.assertIn("not found in the official electoral eligibility roll", msg.lower())

    def test_04_underage_voter_rejection(self):
        """Test 4: Reject registration for underage voter."""
        form_data = {
            'full_name': 'Bob Underage',
            'voter_id': 'TESTVOTER02',
            'dob': '2015-06-20',
            'email': 'bob@test.edu',
            'phone': '+1555333444',
            'password': 'SecurePassword@2026'
        }
        success, msg, voter, _ = register_voter(form_data)
        self.assertFalse(success)
        self.assertIn("at least 18 years old", msg)

    def test_05_otp_verification_workflow(self):
        """Test 5: OTP generation, incorrect code handling, and successful verification."""
        form_data = {
            'full_name': 'Alice Candidate',
            'voter_id': 'TESTVOTER01',
            'dob': '2000-01-15',
            'email': 'alice@test.edu',
            'phone': '+1555111222',
            'password': 'SecurePassword@2026'
        }
        success, _, voter, otp_code = register_voter(form_data)
        self.assertTrue(success)
        self.assertFalse(voter.is_verified)

        # Submit incorrect OTP
        wrong_success, wrong_msg = verify_voter_otp(voter.id, "000000")
        self.assertFalse(wrong_success)
        self.assertIn("Incorrect OTP", wrong_msg)

        # Submit correct OTP
        valid_success, valid_msg = verify_voter_otp(voter.id, otp_code)
        self.assertTrue(valid_success)
        
        # Verify database updated
        updated_voter = Voter.query.get(voter.id)
        self.assertTrue(updated_voter.is_verified)

    def test_06_name_mismatch_rejection(self):
        """Test 6: Reject registration when submitted name differs from pre-approved roll."""
        form_data = {
            'full_name': 'Impostor Alice',
            'voter_id': 'TESTVOTER01',
            'dob': '2000-01-15',
            'email': 'alice@test.edu',
            'phone': '+1555111222',
            'password': 'SecurePassword@2026'
        }
        success, msg, voter, _ = register_voter(form_data)
        self.assertFalse(success)
        self.assertIn("does not match", msg.lower())

    def test_07_dob_mismatch_rejection(self):
        """Test 7: Reject registration when submitted DOB differs from pre-approved roll."""
        form_data = {
            'full_name': 'Alice Candidate',
            'voter_id': 'TESTVOTER01',
            'dob': '1995-12-31',  # Correct is 2000-01-15
            'email': 'alice@test.edu',
            'phone': '+1555111222',
            'password': 'SecurePassword@2026'
        }
        success, msg, voter, _ = register_voter(form_data)
        self.assertFalse(success)
        self.assertIn("date of birth does not match", msg.lower())

    def test_08_deactivated_voter_registration_rejection(self):
        """Test 8: Reject registration when voter eligibility is deactivated by authority."""
        form_data = {
            'full_name': 'Charles Deactivated',
            'voter_id': 'TESTVOTER03',
            'dob': '1998-04-10',
            'email': 'charles@test.edu',
            'phone': '+1555444555',
            'password': 'SecurePassword@2026'
        }
        success, msg, voter, _ = register_voter(form_data)
        self.assertFalse(success)
        self.assertIn("deactivated", msg.lower())


if __name__ == '__main__':
    unittest.main()
