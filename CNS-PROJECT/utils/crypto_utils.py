"""
Cryptographic Utilities Module
Provides RSA key generation, OAEP encryption/decryption, PSS signing/verification,
AES key protection, SHA-256 hashing, and token generation.
"""

import base64
import hashlib
import json
import secrets
from typing import Tuple, Optional, Dict, Any

from Crypto.PublicKey import RSA
from Crypto.Cipher import PKCS1_OAEP, AES
from Crypto.Signature import pss
from Crypto.Hash import SHA256
from Crypto.Random import get_random_bytes
from Crypto.Protocol.KDF import PBKDF2


# ==============================================================================
# 1. RSA KEY MANAGEMENT
# ==============================================================================

def generate_rsa_key_pair(key_size: int = 2048) -> Tuple[str, str]:
    """
    Generate an RSA key pair of specified size (default 2048 bits).
    Returns (private_key_pem, public_key_pem).
    """
    key = RSA.generate(key_size)
    private_pem = key.export_key(format='PEM').decode('utf-8')
    public_pem = key.publickey().export_key(format='PEM').decode('utf-8')
    return private_pem, public_pem


def get_key_fingerprint(public_key_pem: str) -> str:
    """
    Calculate SHA-256 fingerprint of a public key PEM.
    """
    digest = hashlib.sha256(public_key_pem.strip().encode('utf-8')).hexdigest()
    # Format as colon-separated hex pairs for readability
    return ":".join(digest[i:i+2] for i in range(0, min(32, len(digest)), 2)).upper()


def encrypt_private_key_at_rest(private_key_pem: str, passphrase: str) -> str:
    """
    Encrypt a private key PEM at rest using AES-256-GCM with PBKDF2 derived key.
    Returns base64-encoded JSON string containing salt, nonce, tag, and ciphertext.
    """
    salt = get_random_bytes(16)
    # Derive 32-byte AES key from passphrase
    aes_key = PBKDF2(passphrase, salt, dkLen=32, count=100000, hmac_hash_module=SHA256)
    
    cipher = AES.new(aes_key, AES.MODE_GCM)
    ciphertext, tag = cipher.encrypt_and_digest(private_key_pem.encode('utf-8'))
    
    package = {
        'salt': base64.b64encode(salt).decode('utf-8'),
        'nonce': base64.b64encode(cipher.nonce).decode('utf-8'),
        'tag': base64.b64encode(tag).decode('utf-8'),
        'ciphertext': base64.b64encode(ciphertext).decode('utf-8')
    }
    return json.dumps(package)


def decrypt_private_key_at_rest(encrypted_package_json: str, passphrase: str) -> str:
    """
    Decrypt an AES-256-GCM encrypted private key package.
    """
    package = json.loads(encrypted_package_json)
    salt = base64.b64decode(package['salt'])
    nonce = base64.b64decode(package['nonce'])
    tag = base64.b64decode(package['tag'])
    ciphertext = base64.b64decode(package['ciphertext'])
    
    aes_key = PBKDF2(passphrase, salt, dkLen=32, count=100000, hmac_hash_module=SHA256)
    cipher = AES.new(aes_key, AES.MODE_GCM, nonce=nonce)
    decrypted_bytes = cipher.decrypt_and_verify(ciphertext, tag)
    return decrypted_bytes.decode('utf-8')


# ==============================================================================
# 2. RSA-OAEP ENCRYPTION AND DECRYPTION (BALLOT PROTECTION)
# ==============================================================================

def rsa_encrypt(data_bytes: bytes, public_key_pem: str) -> str:
    """
    Encrypt data bytes using RSA-2048 with OAEP padding and SHA-256.
    Returns base64-encoded ciphertext string.
    """
    pub_key = RSA.import_key(public_key_pem)
    cipher = PKCS1_OAEP.new(pub_key, hashAlgo=SHA256)
    ciphertext = cipher.encrypt(data_bytes)
    return base64.b64encode(ciphertext).decode('utf-8')


def rsa_decrypt(ciphertext_b64: str, private_key_pem: str) -> bytes:
    """
    Decrypt base64-encoded ciphertext using RSA-2048 with OAEP padding and SHA-256.
    Returns decrypted data bytes.
    """
    priv_key = RSA.import_key(private_key_pem)
    cipher = PKCS1_OAEP.new(priv_key, hashAlgo=SHA256)
    ciphertext = base64.b64decode(ciphertext_b64)
    return cipher.decrypt(ciphertext)


# ==============================================================================
# 3. RSA-PSS DIGITAL SIGNATURES AND VERIFICATION
# ==============================================================================

def rsa_pss_sign(data_bytes: bytes, private_key_pem: str) -> str:
    """
    Compute SHA-256 digest of data_bytes and sign using RSA-PSS.
    Returns base64-encoded digital signature string.
    """
    priv_key = RSA.import_key(private_key_pem)
    hasher = SHA256.new(data_bytes)
    signer = pss.new(priv_key)
    signature = signer.sign(hasher)
    return base64.b64encode(signature).decode('utf-8')


def rsa_pss_verify(data_bytes: bytes, signature_b64: str, public_key_pem: str) -> bool:
    """
    Verify RSA-PSS signature over SHA-256 digest of data_bytes using public_key_pem.
    Returns True if valid, False otherwise.
    """
    try:
        pub_key = RSA.import_key(public_key_pem)
        hasher = SHA256.new(data_bytes)
        verifier = pss.new(pub_key)
        signature = base64.b64decode(signature_b64)
        verifier.verify(hasher, signature)
        return True
    except (ValueError, TypeError):
        return False


# ==============================================================================
# 4. SHA-256 HASHING AND AUDIT CHAIN
# ==============================================================================

def compute_sha256(data: str or bytes) -> str:
    """
    Compute SHA-256 hexadecimal string of string or bytes input.
    """
    if isinstance(data, str):
        data = data.encode('utf-8')
    return hashlib.sha256(data).hexdigest()


def compute_ballot_receipt_hash(ballot_uuid: str, ciphertext_b64: str, timestamp_str: str) -> str:
    """
    Compute unique deterministic SHA-256 receipt hash for a cast ballot.
    This receipt hash is provided to the voter for inclusion verification.
    """
    payload = f"{ballot_uuid}|{ciphertext_b64}|{timestamp_str}".encode('utf-8')
    return hashlib.sha256(payload).hexdigest()


def compute_audit_hash(event_id: str, event_type: str, ballot_hash: str, timestamp_str: str, prev_hash: str, details_str: str = "NONE") -> str:
    """
    Compute hash for an audit log entry in the hash chain:
    H = SHA-256(event_id || event_type || ballot_hash || details || timestamp || prev_hash)
    """
    block_data = f"{event_id}|{event_type}|{ballot_hash}|{details_str}|{timestamp_str}|{prev_hash}".encode('utf-8')
    return hashlib.sha256(block_data).hexdigest()


# ==============================================================================
# 5. TOKENS AND OTP
# ==============================================================================

def generate_secure_token() -> str:
    """
    Generate cryptographically strong 32-byte URL-safe voting token.
    """
    return secrets.token_urlsafe(32)


def generate_otp_code() -> str:
    """
    Generate 6-digit numeric OTP.
    """
    return f"{secrets.randbelow(900000) + 100000:06d}"
