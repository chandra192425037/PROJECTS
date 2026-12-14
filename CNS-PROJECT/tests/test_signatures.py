"""
Automated Tests for Module 3: RSA-PSS Digital Signatures and Forgery Detection
"""

import unittest
from utils.crypto_utils import (
    generate_rsa_key_pair,
    rsa_pss_sign,
    rsa_pss_verify,
    compute_sha256
)
from modules.signature_verification import generate_ballot_digest, sign_ballot, verify_ballot_signature


class TestDigitalSignatures(unittest.TestCase):

    def setUp(self):
        self.voter_priv, self.voter_pub = generate_rsa_key_pair(2048)
        self.attacker_priv, self.attacker_pub = generate_rsa_key_pair(2048)
        self.ballot_uuid = "BAL-TEST-UUID-12345"
        self.ciphertext_b64 = "VGVzdEVuY3J5cHRlZEJhbGxvdENpcGhlcnRleHRGYWtlMTIzNA=="

    def test_01_successful_signature_generation_and_verification(self):
        """Test 6: Successful RSA-PSS signature generation and verification."""
        sig_b64 = sign_ballot(self.ballot_uuid, self.ciphertext_b64, self.voter_priv)
        self.assertIsInstance(sig_b64, str)

        is_valid = verify_ballot_signature(
            ballot_uuid=self.ballot_uuid,
            ciphertext_b64=self.ciphertext_b64,
            signature_b64=sig_b64,
            voter_public_key_pem=self.voter_pub
        )
        self.assertTrue(is_valid)

    def test_02_modified_ballot_detection(self):
        """Test 7: Tampering with ciphertext is immediately detected by signature verification."""
        sig_b64 = sign_ballot(self.ballot_uuid, self.ciphertext_b64, self.voter_priv)

        # Alter one character in ciphertext
        tampered_ciphertext = self.ciphertext_b64[:-2] + "AA"
        
        is_valid = verify_ballot_signature(
            ballot_uuid=self.ballot_uuid,
            ciphertext_b64=tampered_ciphertext,
            signature_b64=sig_b64,
            voter_public_key_pem=self.voter_pub
        )
        self.assertFalse(is_valid, "Tampered ciphertext must fail digital signature verification!")

    def test_03_forged_signature_rejection(self):
        """Test 8: Reject digital signature created using attacker's unauthorized private key."""
        # Attacker generates signature using their own private key
        forged_sig = sign_ballot(self.ballot_uuid, self.ciphertext_b64, self.attacker_priv)

        # Verification against legitimate voter's registered public key must fail
        is_valid = verify_ballot_signature(
            ballot_uuid=self.ballot_uuid,
            ciphertext_b64=self.ciphertext_b64,
            signature_b64=forged_sig,
            voter_public_key_pem=self.voter_pub
        )
        self.assertFalse(is_valid, "Signature from attacker key must be rejected!")

    def test_04_tampered_ballot_uuid_rejection(self):
        """Test: Modifying ballot UUID invalidates the signed digest."""
        sig_b64 = sign_ballot(self.ballot_uuid, self.ciphertext_b64, self.voter_priv)

        is_valid = verify_ballot_signature(
            ballot_uuid="BAL-TAMPERED-UUID-99999",
            ciphertext_b64=self.ciphertext_b64,
            signature_b64=sig_b64,
            voter_public_key_pem=self.voter_pub
        )
        self.assertFalse(is_valid)


if __name__ == '__main__':
    unittest.main()
