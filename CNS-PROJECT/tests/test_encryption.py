"""
Automated Tests for Module 2: RSA-2048 OAEP Ballot Encryption and Key Management
"""

import unittest
import json
from Crypto.PublicKey import RSA
from utils.crypto_utils import (
    generate_rsa_key_pair,
    rsa_encrypt,
    rsa_decrypt,
    encrypt_private_key_at_rest,
    decrypt_private_key_at_rest
)
from modules.rsa_encryption import create_structured_ballot_payload, encrypt_ballot_payload


class TestRSAEncryption(unittest.TestCase):

    def setUp(self):
        self.priv_pem, self.pub_pem = generate_rsa_key_pair(2048)

    def test_01_rsa_key_generation_parameters(self):
        """Test RSA key pair has 2048-bit modulus and valid PEM formatting."""
        key = RSA.import_key(self.priv_pem)
        self.assertEqual(key.size_in_bits(), 2048)
        self.assertTrue(key.has_private())
        self.assertIn("BEGIN RSA PRIVATE KEY", self.priv_pem)
        self.assertIn("BEGIN PUBLIC KEY", self.pub_pem)

    def test_02_successful_oaep_encryption_and_decryption(self):
        """Test RSA-OAEP encryption with SHA-256 and successful plaintext recovery."""
        plaintext = b"SECRET_BALLOT_CHOICE_CANDIDATE_3"
        ciphertext_b64 = rsa_encrypt(plaintext, self.pub_pem)
        self.assertIsInstance(ciphertext_b64, str)
        self.assertNotEqual(ciphertext_b64, plaintext.decode('latin1'))

        # Decrypt
        decrypted = rsa_decrypt(ciphertext_b64, self.priv_pem)
        self.assertEqual(decrypted, plaintext)

    def test_03_structured_ballot_payload_encryption(self):
        """Test end-to-end ballot JSON serialization, encryption, and deserialization."""
        ballot_uuid, json_payload = create_structured_ballot_payload(election_id=42, candidate_id=7)
        self.assertIn("bid", json_payload)
        self.assertIn("cid", json_payload)
        
        # Encrypt with Authority Public Key
        ciphertext_b64 = encrypt_ballot_payload(json_payload, self.pub_pem)
        
        # Decrypt with Authority Private Key
        decrypted_bytes = rsa_decrypt(ciphertext_b64, self.priv_pem)
        recovered_obj = json.loads(decrypted_bytes.decode('utf-8'))
        
        self.assertEqual(recovered_obj["bid"], ballot_uuid)
        self.assertEqual(recovered_obj["eid"], 42)
        self.assertEqual(recovered_obj["cid"], 7)

    def test_04_decryption_failure_with_wrong_key(self):
        """Test that ciphertext cannot be decrypted by an unauthorized private key."""
        wrong_priv_pem, _ = generate_rsa_key_pair(2048)
        plaintext = b"CONFIDENTIAL_SELECTION"
        ciphertext_b64 = rsa_encrypt(plaintext, self.pub_pem)
        
        with self.assertRaises(ValueError):
            rsa_decrypt(ciphertext_b64, wrong_priv_pem)

    def test_05_private_key_at_rest_encryption(self):
        """Test AES-256-GCM encryption and decryption of private keys at rest."""
        passphrase = "VoterMasterSecretPassphrase@2026!"
        encrypted_pkg = encrypt_private_key_at_rest(self.priv_pem, passphrase)
        self.assertNotIn("BEGIN RSA PRIVATE KEY", encrypted_pkg)

        # Correct password decrypts successfully
        restored_priv = decrypt_private_key_at_rest(encrypted_pkg, passphrase)
        self.assertEqual(restored_priv, self.priv_pem)

        # Wrong password fails decryption
        with self.assertRaises(Exception):
            decrypt_private_key_at_rest(encrypted_pkg, "IncorrectPassword!")


if __name__ == '__main__':
    unittest.main()
