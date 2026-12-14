"""
General helper functions: CSRF protection, logging, date formatting, and Election Authority key loader.
"""

import os
import secrets
import logging
from flask import session, request, abort, current_app
from utils.crypto_utils import generate_rsa_key_pair

# Configure logger
logger = logging.getLogger('secure_voting')
logger.setLevel(logging.INFO)
handler = logging.StreamHandler()
handler.setFormatter(logging.Formatter('[%(asctime)s] %(levelname)s in %(module)s: %(message)s'))
if not logger.handlers:
    logger.addHandler(handler)

def generate_csrf_token() -> str:
    """Generate or retrieve the session CSRF token."""
    if '_csrf_token' not in session:
        session['_csrf_token'] = secrets.token_hex(32)
    return session['_csrf_token']

def validate_csrf():
    """Verify CSRF token on POST/PUT/DELETE requests."""
    if request.method in ("POST", "PUT", "DELETE"):
        token = request.form.get('csrf_token') or request.headers.get('X-CSRF-Token')
        session_token = session.get('_csrf_token')
        if not token or not session_token or token != session_token:
            logger.warning(f"CSRF validation failed for IP: {request.remote_addr} on {request.path}")
            abort(400, description="Invalid or missing CSRF token.")

def get_or_create_authority_keys(keys_dir: str):
    """
    Load or create the master Election Authority RSA-2048 key pair.
    Keys are stored in keys_dir/authority_private.pem and keys_dir/authority_public.pem.
    """
    os.makedirs(keys_dir, exist_ok=True)
    priv_path = os.path.join(keys_dir, 'authority_private.pem')
    pub_path = os.path.join(keys_dir, 'authority_public.pem')
    
    if os.path.exists(priv_path) and os.path.exists(pub_path):
        with open(priv_path, 'r', encoding='utf-8') as f:
            priv_pem = f.read()
        with open(pub_path, 'r', encoding='utf-8') as f:
            pub_pem = f.read()
    else:
        logger.info("Generating new 2048-bit Election Authority RSA Key Pair...")
        priv_pem, pub_pem = generate_rsa_key_pair(2048)
        with open(priv_path, 'w', encoding='utf-8') as f:
            f.write(priv_pem)
        with open(pub_path, 'w', encoding='utf-8') as f:
            f.write(pub_pem)
        logger.info(f"Authority keys stored in {keys_dir}")
        
    return priv_pem, pub_pem
