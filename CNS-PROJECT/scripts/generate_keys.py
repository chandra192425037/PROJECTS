"""
Script to generate or rotate Election Authority RSA-2048 master keys.
"""

import os
import sys

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from config import Config
from utils.helpers import get_or_create_authority_keys, logger

def main():
    keys_dir = Config.KEYS_DIR
    print(f"Initializing Election Authority Keys in {keys_dir}...")
    priv_pem, pub_pem = get_or_create_authority_keys(keys_dir)
    print("Authority RSA-2048 Key Pair successfully created and verified.")
    print("Private key stored at: keys/authority_private.pem")
    print("Public key stored at:  keys/authority_public.pem")

if __name__ == '__main__':
    main()
