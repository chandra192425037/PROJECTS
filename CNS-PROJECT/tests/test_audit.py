"""
Automated Tests for Module 5: SHA-256 Hash Chain Audit and Voter Receipt Verification
"""

import unittest
from datetime import datetime
from config import TestConfig
from app import create_app
from models import db, AuditLog, Ballot, Election
from modules.result_audit import (
    record_audit_entry,
    verify_complete_hash_chain,
    verify_voter_receipt,
    GENESIS_HASH
)


class TestAuditHashChain(unittest.TestCase):

    def setUp(self):
        self.app = create_app(TestConfig)
        self.app_context = self.app.app_context()
        self.app_context.push()
        db.create_all()

    def tearDown(self):
        db.session.remove()
        db.drop_all()
        self.app_context.pop()

    def test_01_audit_hash_chain_sequential_linking(self):
        """Test 13: Validate complete SHA-256 hash-chain from genesis to tip."""
        # Create 5 sequential audit events
        e1 = record_audit_entry("ELECTION_CREATED", details="Election created")
        self.assertEqual(e1.prev_hash, GENESIS_HASH)

        e2 = record_audit_entry("BALLOT_ACCEPTED", ballot_hash="HASH_SAMPLE_001", details="Ballot 1 accepted")
        self.assertEqual(e2.prev_hash, e1.current_hash)

        e3 = record_audit_entry("BALLOT_ACCEPTED", ballot_hash="HASH_SAMPLE_002", details="Ballot 2 accepted")
        self.assertEqual(e3.prev_hash, e2.current_hash)

        db.session.commit()

        # Run full chain verification
        is_valid, msg, info = verify_complete_hash_chain()
        self.assertTrue(is_valid)
        self.assertEqual(info["total_blocks"], 3)
        self.assertEqual(len(info["corrupted_blocks"]), 0)

    def test_02_detect_modified_audit_record(self):
        """Test 14: Modify details of an audit block and verify tamper detection."""
        record_audit_entry("BALLOT_ACCEPTED", ballot_hash="HASH_01", details="Original details")
        record_audit_entry("BALLOT_ACCEPTED", ballot_hash="HASH_02", details="Second block")
        db.session.commit()

        # Chain initially valid
        valid1, _, _ = verify_complete_hash_chain()
        self.assertTrue(valid1)

        # Alter details of Block 1 in database directly
        block1 = AuditLog.query.get(1)
        block1.details = "MALICIOUS_TAMPERED_DETAILS"
        db.session.commit()

        # Verification must catch the block tampering
        valid2, msg2, info2 = verify_complete_hash_chain()
        self.assertFalse(valid2)
        self.assertIn("tampered", msg2.lower())
        self.assertEqual(len(info2["corrupted_blocks"]), 1)
        self.assertEqual(info2["corrupted_blocks"][0]["block_id"], 1)

    def test_03_detect_broken_chain_link(self):
        """Test: Detect broken previous-hash pointer link in chain."""
        e1 = record_audit_entry("EVENT_1")
        e2 = record_audit_entry("EVENT_2")
        db.session.commit()

        # Break previous pointer on Block 2
        block2 = AuditLog.query.get(2)
        block2.prev_hash = "1" * 64
        db.session.commit()

        is_valid, msg, info = verify_complete_hash_chain()
        self.assertFalse(is_valid)
        self.assertIn("broken chain link", msg.lower())

    def test_04_voter_receipt_inclusion_verification(self):
        """Test: Voter receipt verification verifies ballot inclusion without candidate disclosure."""
        # Create election
        election = Election(
            title="Receipt Test Election",
            start_date=datetime.utcnow(),
            end_date=datetime.utcnow()
        )
        db.session.add(election)
        db.session.flush()

        test_hash = "9fe0fc4c306c8bac363d5351f42c8a5f169c9cdeb4f23c4a98b60b5dc393d5a1"
        ballot = Ballot(
            ballot_uuid="BAL-RECEIPT-TEST-999",
            election_id=election.id,
            voter_id=1,
            encrypted_ballot="CIPHERTEXT_BASE64_STUB",
            ballot_hash=test_hash,
            status='ACCEPTED'
        )
        db.session.add(ballot)
        db.session.flush()

        # Record in audit chain
        record_audit_entry("BALLOT_ACCEPTED", election_id=election.id, ballot_id=ballot.id, ballot_hash=test_hash)
        db.session.commit()

        # Query receipt hash
        success, msg, details = verify_voter_receipt(test_hash)
        self.assertTrue(success)
        self.assertEqual(details["ballot_uuid"], "BAL-RECEIPT-TEST-999")
        self.assertEqual(details["status"], "ACCEPTED")
        # Ensure candidate choice is NEVER present in the receipt verification dictionary
        self.assertNotIn("candidate_id", details)
        self.assertNotIn("candidate_name", details)


if __name__ == '__main__':
    unittest.main()
