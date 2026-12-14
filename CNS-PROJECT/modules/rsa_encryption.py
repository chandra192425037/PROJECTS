"""
MODULE 2: RSA-BASED VOTE ENCRYPTION
Converts candidate selection into structured ballot payload,
encrypts payload with RSA-2048 OAEP and SHA-256 using Election Authority public key,
and prepares the secure ballot package.
"""

import json
import uuid
import secrets
from datetime import datetime
from typing import Dict, Any, Tuple

from utils.crypto_utils import rsa_encrypt, compute_ballot_receipt_hash
from utils.helpers import logger


def create_structured_ballot_payload(
    election_id: int,
    candidate_id: int,
    ballot_uuid: str = None
) -> Tuple[str, str]:
    """
    Constructs a structured ballot message payload containing candidate choice,
    election ID, unique ballot UUID, and a cryptographic nonce to prevent replay/fingerprinting.
    Returns (ballot_uuid, json_payload_string).
    """
    if not ballot_uuid:
        ballot_uuid = f"BAL-{uuid.uuid4().hex.upper()}"
        
    nonce = secrets.token_hex(16)
    timestamp = datetime.utcnow().isoformat()
    
    payload_dict = {
        "bid": ballot_uuid,
        "eid": election_id,
        "cid": candidate_id,
        "ts": timestamp,
        "n": nonce
    }
    
    # Minified JSON payload fits well within RSA-2048 OAEP SHA-256 capacity (<= 190 bytes)
    json_payload = json.dumps(payload_dict, separators=(',', ':'))
    return ballot_uuid, json_payload


def encrypt_ballot_payload(json_payload: str, authority_public_key_pem: str) -> str:
    """
    Encrypts the structured ballot payload using RSA-2048 OAEP with SHA-256
    using the Election Authority's public key.
    Returns base64-encoded ciphertext.
    """
    payload_bytes = json_payload.encode('utf-8')
    ciphertext_b64 = rsa_encrypt(payload_bytes, authority_public_key_pem)
    return ciphertext_b64


def prepare_ballot_package(
    election_id: int,
    candidate_id: int,
    voter_id: int,
    token_id: int,
    authority_public_key_pem: str
) -> Dict[str, Any]:
    """
    High-level orchestrator for Module 2:
    1. Creates structured ballot
    2. Encrypts payload with Authority public key
    3. Calculates SHA-256 ballot receipt hash
    4. Never exposes or stores plaintext candidate choice alongside ciphertext
    Returns complete ballot packaging dictionary.
    """
    ballot_uuid, json_payload = create_structured_ballot_payload(election_id, candidate_id)
    ciphertext_b64 = encrypt_ballot_payload(json_payload, authority_public_key_pem)
    
    now = datetime.utcnow()
    iso_timestamp = now.isoformat()
    
    # Calculate deterministic receipt hash over (UUID + Ciphertext + Timestamp)
    receipt_hash = compute_ballot_receipt_hash(ballot_uuid, ciphertext_b64, iso_timestamp)
    
    package = {
        "ballot_uuid": ballot_uuid,
        "election_id": election_id,
        "voter_id": voter_id,
        "token_id": token_id,
        "ciphertext_b64": ciphertext_b64,
        "ballot_hash": receipt_hash,
        "timestamp": now,
        "timestamp_str": iso_timestamp
    }
    
    logger.info(f"Ballot {ballot_uuid} encrypted successfully. Receipt hash: {receipt_hash[:16]}...")
    return package
