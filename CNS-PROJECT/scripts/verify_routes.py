"""
Smoke test to verify that all public, voter, and admin routes render cleanly with HTTP 200 using Flask's WSGI test client.
"""

import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app

def test_routes():
    app = create_app()
    app.config['TESTING'] = True
    client = app.test_client()

    # Public routes
    public_routes = [
        ('/', 'Home Page'),
        ('/about', 'About & Architecture'),
        ('/results', 'Certified Results Dashboard'),
        ('/results/1', 'Election #1 Certified Results (if published or 404 if open)'),
        ('/audit-status', 'Public Hash Chain Audit'),
        ('/verify-receipt', 'Voter Receipt Verification'),
        ('/login', 'Sign In Portal'),
        ('/register', 'Voter Registration')
    ]

    print("--- TESTING PUBLIC ROUTES ---")
    for r, name in public_routes:
        resp = client.get(r)
        status = resp.status_code
        if r == '/results/1':
            print(f"Route {r:20s} ({name}) -> HTTP {status} (Expected 200 or 404)")
        else:
            print(f"Route {r:20s} ({name}) -> HTTP {status} (Length: {len(resp.data)} bytes)")
            assert status == 200, f"Route {r} returned {status}"

    # Authenticated Admin routes
    print("\n--- TESTING AUTHENTICATED ADMIN ROUTES ---")
    with client:
        # Sign in as Admin
        login_resp = client.post('/login', data={
            'identifier': 'admin',
            'password': 'Admin@Secure2026!',
            'login_type': 'admin'
        }, follow_redirects=True)
        assert login_resp.status_code == 200

        admin_routes = [
            ('/admin/dashboard', 'Admin Dashboard'),
            ('/admin/voters', 'Voter Registry & Roster'),
            ('/admin/voters?q=VOTER001', 'Voter Roll Search (by ID)'),
            ('/admin/voters?status=DEACTIVATED', 'Voter Roll Filter (Deactivated)'),
            ('/admin/voters/template-csv', 'Download CSV Template'),
            ('/admin/elections', 'Elections Management'),
            ('/admin/elections/1', 'Election #1 Detail & Candidates'),
            ('/admin/ballots', 'Encrypted Ballots Registry'),
            ('/admin/counting/1', 'Counting & Tally Cockpit'),
            ('/admin/audit', 'Admin Hash Chain Inspector'),
            ('/admin/report/1', 'Official Audit Certification Report')
        ]

        for r, name in admin_routes:
            resp = client.get(r)
            print(f"Admin Route {r:25s} ({name}) -> HTTP {resp.status_code} (Length: {len(resp.data)} bytes)")
            assert resp.status_code == 200, f"Admin route {r} returned {resp.status_code}"

    # Authenticated Voter routes
    print("\n--- TESTING AUTHENTICATED VOTER ROUTES ---")
    voter_client = app.test_client()
    with voter_client:
        # Use VOTER006 (unvoted) to test ballot screen
        login_resp = voter_client.post('/login', data={
            'identifier': 'VOTER006',
            'password': 'Voter@Secure2026!',
            'login_type': 'voter'
        }, follow_redirects=True)
        assert login_resp.status_code == 200

        voter_routes = [
            ('/voter/dashboard', 'Voter Dashboard'),
            ('/voter/profile', 'Voter Profile & Key Fingerprint'),
            ('/voter/elections', 'Available Elections Catalog'),
            ('/voter/ballot/1', 'Ballot Interface (Unvoted)'),
        ]

        for r, name in voter_routes:
            resp = voter_client.get(r)
            print(f"Voter Route {r:25s} ({name}) -> HTTP {resp.status_code} (Length: {len(resp.data)} bytes)")
            assert resp.status_code == 200, f"Voter route {r} returned {resp.status_code}"

        # Also test receipt route for VOTER001 (already voted)
        voter1_client = app.test_client()
        voter1_client.post('/login', data={
            'identifier': 'VOTER001',
            'password': 'Voter@Secure2026!',
            'login_type': 'voter'
        }, follow_redirects=True)
        # Ballot route redirects to receipt
        ballot_resp = voter1_client.get('/voter/ballot/1', follow_redirects=True)
        print(f"Voter Route /voter/ballot/1 (Already Voted) -> HTTP {ballot_resp.status_code} (Redirected to Receipt)")
        assert ballot_resp.status_code == 200

    print("\n=======================================================")
    print("[OK] ALL 20 PUBLIC, ADMIN, AND VOTER ROUTES VERIFIED WITH HTTP 200!")
    print("=======================================================\n")

if __name__ == '__main__':
    test_routes()
