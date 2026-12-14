"""
Comprehensive Test Suite for:
CSV Voter Eligibility Roll Management & Real Email OTP Verification Module
Domain: Cryptography and Network Security (CNS) Capstone Project

Covers all 18 test scenarios:
1. Valid CSV preview and import confirmation
2. Invalid CSV rejection (empty, invalid extensions)
3. Duplicate voter ID rejection (batch & existing in DB)
4. Missing required columns rejection
5. Successful eligibility check
6. Incorrect name rejection
7. Incorrect DOB rejection
8. Incorrect email rejection (disallowing arbitrary replacement)
9. Duplicate registration rejection
10. OTP email sending (subject, recipient, and body validation)
11. Correct OTP acceptance
12. Incorrect OTP rejection
13. Expired OTP rejection (5-minute limit)
14. OTP attempt limit lockout (5 max attempts)
15. OTP resend cooldown (60 seconds)
16. Successful registration completion and status VERIFIED
17. RSA 2048-bit key generation post-OTP with AES-256-GCM encryption
18. RBAC: Unauthorized access to admin CSV endpoints blocked
"""

import io
import re
import unittest
from datetime import date, datetime, timedelta
from Crypto.PublicKey import RSA

from app import create_app
from config import TestConfig
from models import db, Admin, Voter, EligibleVoter, Election, VoterKey, VotingToken, OTPVerification
from modules.voter_roll import (
    parse_and_validate_voters_csv,
    commit_staged_eligible_voters,
    generate_sample_csv_template
)
from modules.registration import (
    check_voter_eligibility,
    register_voter,
    verify_voter_otp,
    regenerate_otp
)
from utils.email_service import get_test_email_outbox, clear_test_email_outbox
from utils.crypto_utils import decrypt_private_key_at_rest


class TestCSVVoterRollAndEmailOTP(unittest.TestCase):

    def setUp(self):
        self.app = create_app(TestConfig)
        self.client = self.app.test_client()
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()
        clear_test_email_outbox()

        # Seed an admin
        self.admin = Admin(
            username='admin_test',
            email='admin@election.gov',
            full_name='Test Election Officer'
        )
        self.admin.set_password('Admin@TestPass2026!')
        db.session.add(self.admin)

        # Seed an election
        self.election = Election(
            title="General Campus Election 2026",
            description="Testing cryptographic voting",
            start_date=datetime.utcnow() - timedelta(hours=1),
            end_date=datetime.utcnow() + timedelta(days=5),
            status='OPEN'
        )
        db.session.add(self.election)

        # Seed a pre-approved eligible voter for registration tests
        self.pre_approved = EligibleVoter(
            voter_id='VOTER_TEST01',
            full_name='Priya Sharma',
            dob=date(2002, 8, 12),
            email='priya@test.edu',
            phone='+15559876543',
            is_active=True,
            is_eligible=True,
            status='NOT REGISTERED'
        )
        db.session.add(self.pre_approved)
        db.session.commit()

    def tearDown(self):
        clear_test_email_outbox()
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def _login_admin(self):
        """Helper to authenticate as admin via POST to /login."""
        return self.client.post('/login', data={
            'identifier': self.admin.username,
            'password': 'Admin@TestPass2026!',
            'login_type': 'admin'
        }, follow_redirects=True)

    # =========================================================================
    # PART 1: ADMIN CSV MANAGEMENT TESTS
    # =========================================================================

    def test_01_valid_csv_preview_and_confirm_import(self):
        """Test 1: Admin uploads valid CSV, previews staged data, and confirms import atomically."""
        self._login_admin()

        csv_content = (
            "voter_id,full_name,date_of_birth,email,phone\n"
            "VOTER1001,Rahul Kumar,2003-05-15,rahul@test.edu,9876543210\n"
            "VOTER1002,Arun Kumar,2003-02-20,arun@test.edu,9876543212\n"
        )
        data = {
            'csv_file': (io.BytesIO(csv_content.encode('utf-8')), 'eligible_voters.csv')
        }

        # Step 1: Upload CSV -> redirects to preview
        resp = self.client.post(
            '/admin/voters/upload-csv',
            data=data,
            content_type='multipart/form-data',
            follow_redirects=True
        )
        self.assertEqual(resp.status_code, 200)
        self.assertIn(b"CSV Voter Roll Preview & Confirmation", resp.data)
        self.assertIn(b"Rahul Kumar", resp.data)
        self.assertIn(b"VOTER1001", resp.data)

        # Step 2: Confirm import
        confirm_resp = self.client.post('/admin/voters/confirm-import', follow_redirects=True)
        self.assertEqual(confirm_resp.status_code, 200)

        # Verify database committed records
        v1 = EligibleVoter.query.filter_by(voter_id='VOTER1001').first()
        self.assertIsNotNone(v1)
        self.assertEqual(v1.full_name, 'Rahul Kumar')
        self.assertEqual(v1.status, 'NOT REGISTERED')
        self.assertTrue(v1.is_eligible)
        self.assertTrue(v1.is_active)

        v2 = EligibleVoter.query.filter_by(voter_id='VOTER1002').first()
        self.assertIsNotNone(v2)
        self.assertEqual(v2.full_name, 'Arun Kumar')

    def test_02_invalid_csv_rejected_empty_and_corrupt(self):
        """Test 2: Rejects empty CSV and non-CSV file types."""
        self._login_admin()

        # Empty file
        empty_data = {'csv_file': (io.BytesIO(b''), 'empty.csv')}
        resp = self.client.post('/admin/voters/upload-csv', data=empty_data, content_type='multipart/form-data', follow_redirects=True)
        self.assertTrue(b"empty" in resp.data.lower())

        # Invalid file extension
        bad_ext_data = {'csv_file': (io.BytesIO(b'data,here\n1,2'), 'script.sh')}
        resp2 = self.client.post('/admin/voters/upload-csv', data=bad_ext_data, content_type='multipart/form-data', follow_redirects=True)
        self.assertTrue(b"invalid file format" in resp2.data.lower())

    def test_03_duplicate_voter_id_rejected_batch_and_db(self):
        """Test 3: Detects duplicate voter IDs in both batch and existing database records."""
        # VOTER_TEST01 is already in DB
        csv_text = (
            "voter_id,full_name,date_of_birth,email,phone\n"
            "VOTER_TEST01,Priya Sharma,2002-08-12,priya@test.edu,9876543211\n"  # in DB
            "VOTER2001,Sameer Joshi,2001-11-10,sameer@test.edu,9876543215\n"
            "VOTER2001,Sameer Duplicate,2001-11-10,diff@test.edu,9876543216\n"  # in batch
        )

        res = parse_and_validate_voters_csv(csv_text)
        valid_records = res['valid_records']
        invalid_records = res['invalid_records']

        self.assertEqual(len(valid_records), 1)  # Only first VOTER2001 is valid
        self.assertEqual(len(invalid_records), 2)  # VOTER_TEST01 in DB + second VOTER2001 in batch

        errors = [rec.get('error') or rec.get('reason', '') for rec in invalid_records]
        self.assertTrue(any("already exists in the official electoral roll database" in err for err in errors))
        self.assertTrue(any("Duplicate Voter ID" in err for err in errors))

    def test_04_missing_required_columns_rejected(self):
        """Test 4: Rejects CSV files missing required columns."""
        # Missing date_of_birth, email, phone
        corrupt_csv = (
            "voter_id,full_name\n"
            "VOTER9999,Incomplete Record\n"
        )
        res = parse_and_validate_voters_csv(corrupt_csv)
        self.assertFalse(res['success'])
        self.assertEqual(len(res['valid_records']), 0)
        self.assertIn("missing required columns", res['message'].lower())

    # =========================================================================
    # PART 2: VOTER REGISTRATION & ELIGIBILITY VERIFICATION TESTS
    # =========================================================================

    def test_05_successful_eligibility_check(self):
        """Test 5: Verifies an active, eligible citizen successfully against the electoral roll."""
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543'
        }
        eligible, msg, ev = check_voter_eligibility(form_data)
        self.assertTrue(eligible)
        self.assertIsNotNone(ev)

    def test_06_incorrect_name_rejection(self):
        """Test 6: Rejects registration when full legal name does not match the official record."""
        form_data = {
            'full_name': 'Priya Impersonator',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543'
        }
        eligible, msg, _ = check_voter_eligibility(form_data)
        self.assertFalse(eligible)
        self.assertIn("name does not match", msg.lower())

    def test_07_incorrect_dob_rejection(self):
        """Test 7: Rejects registration when date of birth does not match the official record."""
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '1999-01-01',
            'email': 'priya@test.edu',
            'phone': '+15559876543'
        }
        eligible, msg, _ = check_voter_eligibility(form_data)
        self.assertFalse(eligible)
        self.assertIn("date of birth does not match", msg.lower())

    def test_08_incorrect_email_rejection_arbitrary_replacement_blocked(self):
        """Test 8: Strictly prevents replacing pre-approved email with an arbitrary email address."""
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'attacker@malicious.com',  # Arbitrary unauthorized email!
            'phone': '+15559876543'
        }
        eligible, msg, _ = check_voter_eligibility(form_data)
        self.assertFalse(eligible)
        self.assertIn("does not match the authorized email", msg.lower())

    def test_09_duplicate_registration_rejection(self):
        """Test 9: Prevents duplicate registrations for the same voter ID."""
        # Enroll and verify Priya first
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543',
            'password': 'Password@Secure2026!'
        }
        success, _, voter_obj, otp_code = register_voter(form_data)
        self.assertTrue(success)
        verify_voter_otp(voter_obj.id, otp_code, raw_password='Password@Secure2026!')

        # Attempt to register again
        eligible, msg, _ = check_voter_eligibility(form_data)
        self.assertFalse(eligible)
        self.assertIn("already registered", msg.lower())

    # =========================================================================
    # PART 3: REAL EMAIL OTP SYSTEM TESTS
    # =========================================================================

    def test_10_otp_email_sent_to_approved_email(self):
        """Test 10: Ensures email OTP is generated and delivered with exact required subject & body."""
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543',
            'password': 'Password@Secure2026!'
        }
        success, msg, voter_obj, otp_code = register_voter(form_data)
        self.assertTrue(success)
        self.assertIsNotNone(otp_code)
        self.assertEqual(len(otp_code), 6)
        self.assertTrue(otp_code.isdigit())

        # Check outbox
        outbox = get_test_email_outbox()
        self.assertEqual(len(outbox), 1)
        sent_email = outbox[0]

        # Verify exact subject
        self.assertEqual(sent_email['subject'], "Secure Voting System - Email Verification OTP")

        # Verify recipient is the authorized email
        self.assertIn("priya@test.edu", sent_email['recipients'])

        # Verify body contains the 6-digit OTP and required phrasing
        self.assertIn("Your email verification OTP is:", sent_email['body'])
        self.assertIn(otp_code, sent_email['body'])
        self.assertIn("This OTP expires in 5 minutes.", sent_email['body'])

    def test_11_correct_otp_acceptance(self):
        """Test 11: Correct OTP verification marks email as verified and activates account."""
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543',
            'password': 'Password@Secure2026!'
        }
        success, _, voter_obj, otp_code = register_voter(form_data)
        self.assertTrue(success)

        verify_success, verify_msg = verify_voter_otp(voter_obj.id, otp_code, raw_password='Password@Secure2026!')
        self.assertTrue(verify_success)

        # Refresh voter
        voter = db.session.get(Voter, voter_obj.id)
        self.assertTrue(voter.email_verified)
        self.assertTrue(voter.is_verified)
        self.assertEqual(voter.registration_status, 'VERIFIED')

    def test_12_incorrect_otp_rejection(self):
        """Test 12: Submitting an invalid OTP is rejected and increments attempt count."""
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543',
            'password': 'Password@Secure2026!'
        }
        success, _, voter_obj, otp_code = register_voter(form_data)
        self.assertTrue(success)

        # Submit wrong OTP
        verify_success, verify_msg = verify_voter_otp(voter_obj.id, "000000", raw_password='Password@Secure2026!')
        self.assertFalse(verify_success)
        self.assertTrue("incorrect" in verify_msg.lower() or "invalid" in verify_msg.lower())

        otp_rec = OTPVerification.query.filter_by(voter_id=voter_obj.id).first()
        self.assertEqual(otp_rec.attempts, 1)

    def test_13_expired_otp_rejection(self):
        """Test 13: Rejects OTP submitted after 5-minute expiry."""
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543',
            'password': 'Password@Secure2026!'
        }
        success, _, voter_obj, otp_code = register_voter(form_data)
        self.assertTrue(success)

        # Expire the OTP record (>5 minutes ago)
        otp_rec = OTPVerification.query.filter_by(voter_id=voter_obj.id, is_used=False).first()
        otp_rec.expires_at = datetime.utcnow() - timedelta(seconds=1)
        db.session.commit()

        verify_success, verify_msg = verify_voter_otp(voter_obj.id, otp_code, raw_password='Password@Secure2026!')
        self.assertFalse(verify_success)
        self.assertIn("expired", verify_msg.lower())

    def test_14_max_otp_attempts_lockout(self):
        """Test 14: Enforces 5-attempt limit lockout for incorrect OTPs."""
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543',
            'password': 'Password@Secure2026!'
        }
        success, _, voter_obj, otp_code = register_voter(form_data)
        self.assertTrue(success)

        # 5 consecutive failed attempts
        for attempt in range(1, 6):
            s, m = verify_voter_otp(voter_obj.id, f"99999{attempt}", raw_password='Password@Secure2026!')
            self.assertFalse(s)

        # Attempt 6 should be locked out
        s6, m6 = verify_voter_otp(voter_obj.id, otp_code, raw_password='Password@Secure2026!')
        self.assertFalse(s6)
        self.assertIn("exceeded", m6.lower())

    def test_15_otp_resend_cooldown(self):
        """Test 15: Enforces 60-second resend cooldown before allowing a new OTP."""
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543',
            'password': 'Password@Secure2026!'
        }
        success, _, voter_obj, otp1 = register_voter(form_data)
        self.assertTrue(success)

        # Immediate resend request must be rejected by cooldown
        resend_s1, resend_m1, _ = regenerate_otp(voter_obj.id)
        self.assertFalse(resend_s1)
        self.assertIn("please wait", resend_m1.lower())

        # Fast-forward time past 60s cooldown
        otp_rec = OTPVerification.query.filter_by(voter_id=voter_obj.id, is_used=False).first()
        otp_rec.created_at = datetime.utcnow() - timedelta(seconds=65)
        db.session.commit()

        # Now resend succeeds
        resend_s2, resend_m2, otp2 = regenerate_otp(voter_obj.id)
        self.assertTrue(resend_s2)
        self.assertIsNotNone(otp2)

        # Verify old OTP is invalidated (is_used=True)
        old_rec = db.session.get(OTPVerification, otp_rec.id)
        self.assertTrue(old_rec.is_used)

    # =========================================================================
    # PART 4: FULL REGISTRATION & RSA KEY CREATION
    # =========================================================================

    def test_16_successful_registration_completion_and_status(self):
        """Test 16: Complete registration workflow through Flask routes."""
        # 1. Register through web endpoint
        reg_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543',
            'password': 'Password@Secure2026!',
            'confirm_password': 'Password@Secure2026!'
        }
        resp = self.client.post('/register', data=reg_data, follow_redirects=True)
        self.assertEqual(resp.status_code, 200)
        self.assertIn(b"Email OTP Verification", resp.data)

        # Extract generated OTP from outbox
        outbox = get_test_email_outbox()
        self.assertTrue(len(outbox) >= 1)
        sent_body = outbox[-1]['body']
        match = re.search(r"OTP is:\s*([0-9]{6})", sent_body)
        self.assertIsNotNone(match)
        otp = match.group(1)

        # 2. Submit OTP
        verify_resp = self.client.post('/verify-otp', data={'otp_code': otp}, follow_redirects=True)
        self.assertEqual(verify_resp.status_code, 200)
        self.assertIn(b"Registration completed successfully", verify_resp.data)

        # Verify DB status
        voter = Voter.query.filter_by(voter_id='VOTER_TEST01').first()
        self.assertEqual(voter.registration_status, 'VERIFIED')
        self.assertTrue(voter.email_verified)

    def test_17_rsa_key_generation_post_otp(self):
        """Test 17: Verifies 2048-bit RSA keys generated and encrypted at rest with AES-256-GCM."""
        form_data = {
            'full_name': 'Priya Sharma',
            'voter_id': 'VOTER_TEST01',
            'dob': '2002-08-12',
            'email': 'priya@test.edu',
            'phone': '+15559876543',
            'password': 'Password@Secure2026!'
        }
        success, _, voter_obj, otp_code = register_voter(form_data)
        self.assertTrue(success)

        # Complete OTP verification
        verify_voter_otp(voter_obj.id, otp_code, raw_password='Password@Secure2026!')

        # Check VoterKey
        voter_key = VoterKey.query.filter_by(voter_id=voter_obj.id).first()
        self.assertIsNotNone(voter_key)
        self.assertIsNotNone(voter_key.public_key_pem)
        self.assertIsNotNone(voter_key.encrypted_private_key)

        # Verify public key is valid RSA 2048-bit
        rsa_pub = RSA.import_key(voter_key.public_key_pem)
        self.assertEqual(rsa_pub.size_in_bits(), 2048)

        # Verify private key can be cleanly decrypted with user password
        decrypted_priv_pem = decrypt_private_key_at_rest(
            voter_key.encrypted_private_key,
            'Password@Secure2026!'
        )
        rsa_priv = RSA.import_key(decrypted_priv_pem)
        self.assertEqual(rsa_priv.size_in_bits(), 2048)
        self.assertEqual(rsa_priv.publickey().export_key(), rsa_pub.export_key())

    def test_18_unauthorized_access_to_admin_voters_blocked(self):
        """Test 18: Non-admin users cannot access admin CSV upload or confirmation routes."""
        # Unauthenticated user
        resp1 = self.client.get('/admin/voters')
        self.assertEqual(resp1.status_code, 302)
        self.assertIn('/login', resp1.headers.get('Location', ''))

        resp2 = self.client.post('/admin/voters/upload-csv', data={})
        self.assertEqual(resp2.status_code, 302)
        self.assertIn('/login', resp2.headers.get('Location', ''))

        resp3 = self.client.post('/admin/voters/confirm-import')
        self.assertEqual(resp3.status_code, 302)
        self.assertIn('/login', resp3.headers.get('Location', ''))


if __name__ == '__main__':
    unittest.main()
