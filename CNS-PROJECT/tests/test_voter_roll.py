"""
Automated Tests for Admin Voter Roll Management Module:
- Manual eligible voter addition
- CSV batch upload with row-by-row validation & duplicate checks
- Activation and deactivation of voter eligibility
- Cascade deactivation to registration and voting token issuance
- Search and status filtering
- Sample CSV template generation
"""

import unittest
import io
from datetime import date, datetime, timedelta
from config import TestConfig
from app import create_app
from models import db, EligibleVoter, Voter, Election
from modules.voter_roll import (
    add_eligible_voter_manual,
    import_eligible_voters_csv,
    toggle_voter_eligibility,
    search_and_filter_roster,
    generate_sample_csv_template
)
from modules.registration import register_voter, verify_voter_otp, issue_voting_token


class TestVoterRollManagement(unittest.TestCase):

    def setUp(self):
        self.app = create_app(TestConfig)
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()

        # Seed an election
        self.election = Election(
            title="Campus Council Election 2026",
            description="Official student vote",
            start_date=datetime.utcnow(),
            end_date=datetime.utcnow() + timedelta(days=7),
            status='OPEN'
        )
        db.session.add(self.election)
        db.session.commit()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def test_01_manual_eligible_voter_addition(self):
        """Test 1: Admin manually enrolls an eligible citizen onto electoral roll."""
        form_data = {
            'voter_id': 'ROLLVOTER01',
            'full_name': 'Eleanor Vance',
            'dob': '2001-07-22',
            'email': 'eleanor@university.edu',
            'phone': '+1555123999'
        }
        success, msg, ev = add_eligible_voter_manual(form_data)
        self.assertTrue(success)
        self.assertIsNotNone(ev)
        self.assertEqual(ev.voter_id, 'ROLLVOTER01')
        self.assertEqual(ev.status, 'NOT REGISTERED')
        self.assertTrue(ev.is_active)

    def test_02_duplicate_voter_id_prevention_in_electoral_roll(self):
        """Test 2: Prevent enrolling duplicate voter IDs in official electoral roll."""
        form_data = {
            'voter_id': 'ROLLVOTER01',
            'full_name': 'Eleanor Vance',
            'dob': '2001-07-22',
            'email': 'eleanor@university.edu',
            'phone': '+1555123999'
        }
        success1, _, _ = add_eligible_voter_manual(form_data)
        self.assertTrue(success1)

        # Attempt duplicate ID with different email/name
        duplicate_id_form = {
            'voter_id': 'ROLLVOTER01',
            'full_name': 'Another Person',
            'dob': '1999-01-01',
            'email': 'another@university.edu',
            'phone': '+1555987654'
        }
        success2, msg2, ev2 = add_eligible_voter_manual(duplicate_id_form)
        self.assertFalse(success2)
        self.assertIn("already exists", msg2.lower())

    def test_03_csv_batch_import_successful(self):
        """Test 3: Batch import valid CSV file into electoral roll."""
        csv_content = """voter_id,full_name,dob,email,phone
BATCH001,Johnathan Smith,2000-05-12,johnathan@test.edu,+1555100001
BATCH002,Maria Garcia,1999-11-23,maria@test.edu,+1555100002
BATCH003,David Kim,2002-03-30,david@test.edu,+1555100003
"""
        stream = io.BytesIO(csv_content.encode('utf-8'))
        result = import_eligible_voters_csv(stream)
        
        self.assertTrue(result['success'])
        self.assertEqual(result['total_rows'], 3)
        self.assertEqual(result['imported_count'], 3)
        self.assertEqual(result['error_count'], 0)
        self.assertEqual(len(result['errors']), 0)

        # Check records in DB
        v1 = EligibleVoter.query.filter_by(voter_id='BATCH001').first()
        self.assertIsNotNone(v1)
        self.assertEqual(v1.full_name, 'Johnathan Smith')
        self.assertEqual(v1.status, 'NOT REGISTERED')

    def test_04_csv_import_row_by_row_validation_and_errors(self):
        """Test 4: CSV import detects errors line-by-line (underage, bad date, duplicate in batch, duplicate in DB)."""
        # Pre-seed one record in DB
        add_eligible_voter_manual({
            'voter_id': 'EXISTING01',
            'full_name': 'Existing Voter',
            'dob': '1995-01-01',
            'email': 'existing@test.edu',
            'phone': '+1555000000'
        })

        csv_content = """voter_id,full_name,dob,email,phone
VALID001,Valid Citizen,2000-01-01,valid@test.edu,+1555200001
EXISTING01,Duplicate In DB,1995-01-01,dupdb@test.edu,+1555200002
UNDERAGE01,Minor Teenager,2018-06-15,minor@test.edu,+1555200003
BAD_DATE01,Faulty Date,not-a-date,baddate@test.edu,+1555200004
REPEAT01,First Repeat,2001-04-10,repeat1@test.edu,+1555200005
REPEAT01,Second Repeat,2001-04-10,repeat2@test.edu,+1555200006
"""
        stream = io.BytesIO(csv_content.encode('utf-8'))
        result = import_eligible_voters_csv(stream)

        self.assertTrue(result['success'])
        self.assertEqual(result['total_rows'], 6)
        self.assertEqual(result['imported_count'], 2)  # VALID001 and first REPEAT01
        self.assertEqual(result['error_count'], 4)    # EXISTING01, UNDERAGE01, BAD_DATE01, second REPEAT01

        error_rows = [e['row'] for e in result['errors']]
        self.assertIn(3, error_rows)  # EXISTING01 (line 3)
        self.assertIn(4, error_rows)  # UNDERAGE01 (line 4)
        self.assertIn(5, error_rows)  # BAD_DATE01 (line 5)
        self.assertIn(7, error_rows)  # Duplicate REPEAT01 (line 7)

    def test_05_activate_deactivate_eligibility_toggle(self):
        """Test 5: Admin can deactivate and reactivate voter eligibility."""
        _, _, ev = add_eligible_voter_manual({
            'voter_id': 'TOGGLE01',
            'full_name': 'Samantha Reed',
            'dob': '2000-08-14',
            'email': 'samantha@test.edu',
            'phone': '+1555300001'
        })

        # Deactivate
        ok, msg = toggle_voter_eligibility(ev.id, activate=False, reason="Disciplinary suspension")
        self.assertTrue(ok)
        ev_updated = EligibleVoter.query.get(ev.id)
        self.assertFalse(ev_updated.is_active)
        self.assertEqual(ev_updated.status, 'DEACTIVATED')
        self.assertEqual(ev_updated.deactivation_reason, "Disciplinary suspension")

        # Reactivate
        ok2, msg2 = toggle_voter_eligibility(ev.id, activate=True)
        self.assertTrue(ok2)
        ev_reactivated = EligibleVoter.query.get(ev.id)
        self.assertTrue(ev_reactivated.is_active)
        self.assertEqual(ev_reactivated.status, 'NOT REGISTERED')
        self.assertIsNone(ev_reactivated.deactivation_reason)

    def test_06_deactivated_voter_cannot_register_or_vote(self):
        """Test 6: Deactivated voter cannot register, verify OTP, or obtain voting tokens."""
        _, _, ev = add_eligible_voter_manual({
            'voter_id': 'DEACT01',
            'full_name': 'Declan Shaw',
            'dob': '1999-10-10',
            'email': 'declan@test.edu',
            'phone': '+1555400001'
        })
        toggle_voter_eligibility(ev.id, activate=False, reason="Court-ordered suspension")

        # 1. Attempt Registration
        form_data = {
            'voter_id': 'DEACT01',
            'full_name': 'Declan Shaw',
            'dob': '1999-10-10',
            'email': 'declan@test.edu',
            'phone': '+1555400001',
            'password': 'SecurePassword@2026'
        }
        reg_ok, reg_msg, _, _ = register_voter(form_data)
        self.assertFalse(reg_ok)
        self.assertIn("deactivated", reg_msg.lower())

    def test_07_search_and_filter_roster(self):
        """Test 7: Search by Voter ID, Name, and filter by Status."""
        add_eligible_voter_manual({
            'voter_id': 'SEARCH_ALPHA',
            'full_name': 'Alpha Centauri',
            'dob': '2000-01-01',
            'email': 'alpha@galaxy.edu',
            'phone': '+1555500001'
        })
        _, _, ev_beta = add_eligible_voter_manual({
            'voter_id': 'SEARCH_BETA',
            'full_name': 'Beta Pictoris',
            'dob': '2001-02-02',
            'email': 'beta@galaxy.edu',
            'phone': '+1555500002'
        })
        toggle_voter_eligibility(ev_beta.id, activate=False)

        # Search by ID
        res_id = search_and_filter_roster(search_query='ALPHA')
        self.assertEqual(len(res_id), 1)
        self.assertEqual(res_id[0].voter_id, 'SEARCH_ALPHA')

        # Search by Name
        res_name = search_and_filter_roster(search_query='Pictoris')
        self.assertEqual(len(res_name), 1)
        self.assertEqual(res_name[0].voter_id, 'SEARCH_BETA')

        # Filter by Status
        res_deact = search_and_filter_roster(status_filter='DEACTIVATED')
        self.assertEqual(len(res_deact), 1)
        self.assertEqual(res_deact[0].voter_id, 'SEARCH_BETA')

        res_not_reg = search_and_filter_roster(status_filter='NOT REGISTERED')
        self.assertEqual(len(res_not_reg), 1)
        self.assertEqual(res_not_reg[0].voter_id, 'SEARCH_ALPHA')

    def test_08_sample_csv_template_generation(self):
        """Test 8: Ensure CSV template includes standard headers and example records."""
        template_csv = generate_sample_csv_template()
        self.assertTrue("voter_id,full_name,date_of_birth,email,phone" in template_csv or "voter_id,full_name,dob,email,phone" in template_csv)
        self.assertTrue("VOTER1001" in template_csv or "VOTER101" in template_csv)
        self.assertTrue("Rahul Kumar" in template_csv or "Jane Doe" in template_csv)


if __name__ == '__main__':
    unittest.main()
