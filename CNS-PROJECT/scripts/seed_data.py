"""
Seed script to populate initial demonstration data:
- 1 Admin / Authority account
- 20 Pre-approved eligible voters demonstrating 5 lifecycle statuses:
  * VOTER001 - VOTER005: VERIFIED, cast accepted ballots with SHA-256 receipts
  * VOTER006 - VOTER015: VERIFIED, RSA-2048 keys generated, active voting tokens issued
  * VOTER016 - VOTER018: NOT REGISTERED, pre-approved on roll, ready for live registration testing
  * VOTER019: DEACTIVATED, suspended by authority (tests rejection of deactivated citizens)
  * VOTER020: NOT REGISTERED, pre-approved on roll
- 1 Active election with 4 sample candidates
- 5 Pre-cast encrypted & digitally signed sample ballots
"""

import os
import sys
from datetime import datetime, timedelta, date

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app
from models import db, Admin, Voter, EligibleVoter, Election, Candidate, VoterKey, VotingToken, Ballot
from modules.registration import register_voter, verify_voter_otp, issue_voting_token
from modules.rsa_encryption import prepare_ballot_package
from modules.signature_verification import sign_ballot, process_and_cast_ballot
from modules.result_audit import record_audit_entry
from utils.helpers import get_or_create_authority_keys, logger
from utils.crypto_utils import decrypt_private_key_at_rest


def seed_database():
    app = create_app()
    with app.app_context():
        print("Initializing database tables...")
        db.create_all()

        # 1. Seed Admin
        admin = Admin.query.filter_by(username='admin').first()
        if not admin:
            admin = Admin(
                username='admin',
                email='admin@election.gov',
                full_name='Chief Election Commissioner'
            )
            admin.set_password('Admin@Secure2026!')
            db.session.add(admin)
            db.session.commit()
            print("[OK] Admin created: username='admin', password='Admin@Secure2026!'")
        else:
            print("[OK] Admin account already exists.")

        # 2. Seed 20 Pre-Approved Eligible Voters
        print("Seeding 20 eligible voters on official electoral roll...")
        sample_voter_names = [
            "Alice Montgomery", "Bob Henderson", "Charlie Zhang", "Diana Prince",
            "Evan Wright", "Fiona Gallagher", "George Clark", "Hannah Abbott",
            "Ian Malcolm", "Julia Roberts", "Kevin Flynn", "Laura Croft",
            "Marcus Holloway", "Natalie Portman", "Oscar Isaac", "Penelope Cruz",
            "Quinn Fabray", "Riley Reid", "Samuel Fisher", "Tara Maclay"
        ]

        voter_password = "Voter@Secure2026!"

        for i, name in enumerate(sample_voter_names, start=1):
            vid = f"VOTER{i:03d}"
            email = f"voter{i:03d}@university.edu"
            phone = f"+1555000{i:03d}"
            dob = date(2001, 1 + (i % 12), 1 + (i % 25))

            # Determine initial status
            if i == 19:
                ev_status = 'DEACTIVATED'
                ev_active = False
                ev_registered = False
                ev_reason = "Eligibility suspended pending administrative address verification."
            else:
                ev_status = 'NOT REGISTERED'
                ev_active = True
                ev_registered = False
                ev_reason = None

            # Add to EligibleVoter roll if not present
            ev = EligibleVoter.query.filter_by(voter_id=vid).first()
            if not ev:
                ev = EligibleVoter(
                    voter_id=vid,
                    full_name=name,
                    dob=dob,
                    email=email,
                    phone=phone,
                    is_registered=ev_registered,
                    is_active=ev_active,
                    status=ev_status,
                    deactivation_reason=ev_reason
                )
                db.session.add(ev)
                db.session.commit()
            else:
                ev.status = ev_status
                ev.is_active = ev_active
                ev.is_registered = ev_registered
                ev.deactivation_reason = ev_reason
                db.session.commit()

            # Register accounts for Voters 1-15 (leave 16-20 unregistered/deactivated for live testing)
            if i <= 15:
                existing_voter = Voter.query.filter_by(voter_id=vid).first()
                if not existing_voter:
                    form_data = {
                        'full_name': name,
                        'voter_id': vid,
                        'dob': dob.strftime('%Y-%m-%d'),
                        'email': email,
                        'phone': phone,
                        'password': voter_password
                    }
                    success, msg, voter_obj, otp_code = register_voter(form_data)
                    if success and voter_obj:
                        verify_voter_otp(voter_obj.id, otp_code, raw_password=voter_password)
                        print(f"  [OK] Enrolled & verified: {vid} ({name}) -> Status: VERIFIED")
                else:
                    existing_voter.is_approved = True
                    existing_voter.is_verified = True
                    existing_voter.registration_status = 'VERIFIED'
                    db.session.commit()
            elif i == 19:
                print(f"  [OK] Pre-approved: {vid} ({name}) -> Status: DEACTIVATED (Demo suspension)")
            else:
                print(f"  [OK] Pre-approved: {vid} ({name}) -> Status: NOT REGISTERED (Ready for live registration)")

        # 3. Seed Sample Election
        election = Election.query.filter_by(title="University Presidential Election 2026").first()
        if not election:
            election = Election(
                title="University Presidential Election 2026",
                description="Official campus-wide election for Student Body President. Ballots are encrypted with RSA-2048 OAEP and signed with RSA-PSS.",
                start_date=datetime.utcnow() - timedelta(hours=2),
                end_date=datetime.utcnow() + timedelta(days=7),
                status='OPEN'
            )
            db.session.add(election)
            db.session.flush()

            record_audit_entry(
                event_type="ELECTION_CREATED_OPEN",
                election_id=election.id,
                details="University Presidential Election 2026 opened for ballot submissions."
            )
            db.session.commit()
            print(f"[OK] Election created: '{election.title}' (ID: #{election.id})")
        else:
            print(f"[OK] Election already exists: '{election.title}'")

        # 4. Seed 4 Candidates
        candidate_specs = [
            ("Candidate A", "Cyber Security Coalition", "Advocating for campus digital privacy, open-source computer labs, and transparent student representation."),
            ("Candidate B", "Progressive Tech Alliance", "Expanding high-performance computing facilities, 24/7 library access, and cutting-edge tech equipment."),
            ("Candidate C", "Academic Excellence Party", "Strengthening undergraduate research fellowships, peer tutoring networks, and modern coursework resources."),
            ("Candidate D", "Student Rights Front", "Focusing on equitable tuition allocation, comprehensive healthcare benefits, and student club subsidies.")
        ]

        candidates = Candidate.query.filter_by(election_id=election.id).all()
        if not candidates:
            for c_name, c_party, c_manifesto in candidate_specs:
                cand = Candidate(
                    election_id=election.id,
                    name=c_name,
                    party=c_party,
                    manifesto=c_manifesto
                )
                db.session.add(cand)
            db.session.commit()
            candidates = Candidate.query.filter_by(election_id=election.id).all()
            print(f"[OK] {len(candidates)} candidates created for '{election.title}'.")
        else:
            print(f"[OK] {len(candidates)} candidates already exist.")

        # 5. Pre-cast 5 Sample Encrypted & Signed Ballots (VOTER001 - VOTER005)
        print("Pre-casting 5 encrypted & signed ballots for demonstration...")
        _, authority_pub_pem = get_or_create_authority_keys(app.config['KEYS_DIR'])

        for idx in range(1, 6):
            vid = f"VOTER{idx:03d}"
            voter = Voter.query.filter_by(voter_id=vid).first()
            if not voter:
                continue

            existing_ballot = Ballot.query.filter_by(voter_id=voter.id, election_id=election.id).first()
            if existing_ballot:
                continue

            # Issue token
            issue_voting_token(voter.id, election.id)
            token = VotingToken.query.filter_by(voter_id=voter.id, election_id=election.id).first()

            # Candidate choice distribution
            cand_id = candidates[(idx - 1) % len(candidates)].id

            # Prepare encrypted ballot
            ballot_pkg = prepare_ballot_package(
                election_id=election.id,
                candidate_id=cand_id,
                voter_id=voter.id,
                token_id=token.id,
                authority_public_key_pem=authority_pub_pem
            )

            # Decrypt voter private key to sign
            voter_key = VoterKey.query.filter_by(voter_id=voter.id).first()
            voter_priv_pem = decrypt_private_key_at_rest(voter_key.encrypted_private_key, voter_password)

            # Sign with RSA-PSS
            sig_b64 = sign_ballot(
                ballot_uuid=ballot_pkg["ballot_uuid"],
                ciphertext_b64=ballot_pkg["ciphertext_b64"],
                voter_private_key_pem=voter_priv_pem
            )

            # Cast ballot
            success, msg, ballot_obj, receipt_hash = process_and_cast_ballot(
                ballot_package=ballot_pkg,
                signature_b64=sig_b64,
                voter_id=voter.id
            )
            if success:
                print(f"  [OK] Sample ballot cast for {vid} -> Receipt: {receipt_hash[:16]}...")

        # Issue tokens for voters 6-15 so they can cast live ballots immediately
        for idx in range(6, 16):
            vid = f"VOTER{idx:03d}"
            voter = Voter.query.filter_by(voter_id=vid).first()
            if voter:
                issue_voting_token(voter.id, election.id)

        print("\n=======================================================")
        print("[OK] SEEDING COMPLETED SUCCESSFULLY!")
        print("Admin Login:   username='admin' | password='Admin@Secure2026!'")
        print("Verified Voters (Ready to Vote):  VOTER006 - VOTER015 | password='Voter@Secure2026!'")
        print("Voters with Cast Ballots:         VOTER001 - VOTER005 | password='Voter@Secure2026!'")
        print("Pre-Approved for Live Reg:       VOTER016 - VOTER018, VOTER020")
        print("Deactivated Voter (Demo):         VOTER019 (Demonstrates rejection)")
        print("=======================================================\n")


if __name__ == '__main__':
    seed_database()
