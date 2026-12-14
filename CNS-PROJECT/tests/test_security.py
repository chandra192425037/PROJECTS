"""
Automated Tests for Security Enforcements, RBAC, and Route Protection
"""

import unittest
from datetime import date
from config import TestConfig
from app import create_app
from models import db, Admin, Voter, EligibleVoter
from modules.registration import register_voter, verify_voter_otp


class TestSecurityAndAccessControl(unittest.TestCase):

    def setUp(self):
        self.app = create_app(TestConfig)
        self.client = self.app.test_client()
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()

        # Seed Admin
        self.admin = Admin(
            username='admin_security_test',
            email='admin@sec.gov',
            full_name='Security Admin'
        )
        self.admin.set_password('AdminSec@2026!')
        db.session.add(self.admin)

        # Seed Voter
        ev = EligibleVoter(
            voter_id="SEC_VOTER_01",
            full_name="Security Voter",
            dob=date(2000, 1, 1),
            email="voter@sec.gov",
            phone="+1555777888",
            is_registered=False
        )
        db.session.add(ev)
        db.session.commit()

        voter_pwd = "VoterSec@2026!"
        _, _, self.voter, otp = register_voter({
            'full_name': 'Security Voter',
            'voter_id': 'SEC_VOTER_01',
            'dob': '2000-01-01',
            'email': 'voter@sec.gov',
            'phone': '+1555777888',
            'password': voter_pwd
        })
        verify_voter_otp(self.voter.id, otp)

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def test_01_unauthenticated_user_redirected(self):
        """Test: Unauthenticated requests to protected endpoints redirect to login."""
        response = self.client.get('/admin/dashboard')
        self.assertEqual(response.status_code, 302)
        self.assertIn('/login', response.headers['Location'])

        response = self.client.get('/voter/dashboard')
        self.assertEqual(response.status_code, 302)
        self.assertIn('/login', response.headers['Location'])

    def test_02_voter_forbidden_from_admin_endpoints(self):
        """Test 16: Authenticated voter receives 403 Forbidden when accessing admin endpoints."""
        # Login as voter
        self.client.post('/login', data={
            'identifier': 'SEC_VOTER_01',
            'password': 'VoterSec@2026!',
            'login_type': 'voter'
        })

        # Attempt to access admin dashboard
        response = self.client.get('/admin/dashboard')
        self.assertEqual(response.status_code, 403)

        # Attempt to access admin voters manager
        response = self.client.get('/admin/voters')
        self.assertEqual(response.status_code, 403)

    def test_03_admin_access_allowed(self):
        """Test: Admin can access admin dashboard."""
        self.client.post('/login', data={
            'identifier': 'admin_security_test',
            'password': 'AdminSec@2026!',
            'login_type': 'admin'
        })

        response = self.client.get('/admin/dashboard')
        self.assertEqual(response.status_code, 200)

    def test_04_password_hashing_algorithm(self):
        """Test: Passwords are hashed with PBKDF2-HMAC-SHA256."""
        self.assertTrue(self.admin.password_hash.startswith('pbkdf2:sha256:'))
        self.assertTrue(self.voter.password_hash.startswith('pbkdf2:sha256:'))
        self.assertTrue(self.admin.check_password('AdminSec@2026!'))
        self.assertFalse(self.admin.check_password('WrongPassword!'))


if __name__ == '__main__':
    unittest.main()
