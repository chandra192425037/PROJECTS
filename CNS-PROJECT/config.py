import os
from datetime import timedelta

BASE_DIR = os.path.abspath(os.path.dirname(__file__))

def load_env_file(filepath=None):
    """
    Lightweight, zero-dependency .env loader.
    Populates os.environ if key is not already defined.
    """
    if filepath is None:
        filepath = os.path.join(BASE_DIR, '.env')
    if os.path.exists(filepath):
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if line and not line.startswith('#') and '=' in line:
                        k, v = line.split('=', 1)
                        k = k.strip()
                        v = v.strip().strip("'\"")
                        if k and k not in os.environ:
                            os.environ[k] = v
        except Exception:
            pass

# Load .env file automatically
load_env_file()


class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'cybersecurity-voting-key-cns-capstone-2026')
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        'DATABASE_URL',
        f"sqlite:///{os.path.join(BASE_DIR, 'instance', 'voting_system.db')}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Session Configuration
    PERMANENT_SESSION_LIFETIME = timedelta(minutes=60)
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'

    # Key Storage
    KEYS_DIR = os.path.join(BASE_DIR, 'keys')
    PRIVATE_KEY_ENCRYPTION_KEY = os.environ.get(
        'PRIVATE_KEY_ENCRYPTION_KEY',
        'cns-private-key-vault-aes256-salt-key-2026'
    )

    # Maximum upload size (5 MB limit for CSV files)
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024

    # Real Email SMTP Configuration (Gmail / standard SMTP)
    SMTP_HOST = os.environ.get('SMTP_HOST', 'smtp.gmail.com')
    SMTP_PORT = int(os.environ.get('SMTP_PORT', '587'))
    SMTP_USE_TLS = os.environ.get('SMTP_USE_TLS', 'true').lower() in ('true', '1', 'yes')
    SMTP_USERNAME = os.environ.get('SMTP_USERNAME', '')
    SMTP_PASSWORD = os.environ.get('SMTP_PASSWORD', '')
    MAIL_DEFAULT_SENDER = os.environ.get('MAIL_DEFAULT_SENDER', '')

    # Development OTP Mode
    DEV_OTP_MODE = os.environ.get('DEV_OTP_MODE', 'True').lower() in ('true', '1', 'yes')

    # Cryptographic Constants & OTP Governance
    RSA_KEY_SIZE = 2048
    OTP_EXPIRY_MINUTES = 5              # 5-minute expiry per specification
    OTP_RESEND_COOLDOWN_SECONDS = 60    # 60-second resend cooldown
    MAX_OTP_ATTEMPTS = 5                # Max 5 incorrect attempts before lockout


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    WTF_CSRF_ENABLED = False
    DEV_OTP_MODE = True
    MOCK_EMAIL = True
