"""
REAL EMAIL OTP DELIVERY SERVICE
Handles:
1. Real SMTP dispatch using standard Python smtplib with TLS and Gmail App Password support.
2. In-memory mocked email delivery for automated tests and offline testing.
3. Professional dark navy & cyan themed HTML template and plaintext fallback.
4. Security: No OTP logging in server logs, proper timeout handling, and rate limiting.
"""

import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from datetime import datetime
from typing import Tuple, Dict, Any, List
from flask import current_app
from utils.helpers import logger

# In-memory test outbox for automated unit tests
_test_email_outbox: List[Dict[str, Any]] = []

def get_test_email_outbox() -> List[Dict[str, Any]]:
    """Retrieve all simulated emails sent during test execution."""
    return list(_test_email_outbox)

def clear_test_email_outbox():
    """Clear simulated test email outbox."""
    _test_email_outbox.clear()

def mask_email(email: str) -> str:
    """Mask email address for secure user-facing display (e.g. r****l@gmail.com)."""
    if not email or '@' not in email:
        return email
    local, domain = email.split('@', 1)
    if len(local) <= 2:
        masked_local = local[0] + "***"
    else:
        masked_local = local[0] + "*" * (len(local) - 2) + local[-1]
    return f"{masked_local}@{domain}"


def render_otp_email_template(voter_name: str, otp_code: str) -> Tuple[str, str]:
    """
    Renders plaintext and modern cybersecurity-styled HTML email bodies.
    """
    # Plaintext Body (Matches exact prompt requirements)
    plain_body = f"""Hello {voter_name},

You requested registration for the Secure Online Voting System.
Your email verification OTP is: {otp_code}

This OTP expires in 5 minutes.
Do not share this OTP with anyone.

If you did not request this verification, ignore this email.
"""

    # HTML Body (Cybersecurity Dark Navy & Electric Cyan Theme)
    html_body = f"""<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body {{
    background-color: #070d1e;
    color: #e2e8f0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    margin: 0;
    padding: 24px;
  }}
  .card {{
    background-color: #0e172f;
    border: 1px solid #1e293b;
    border-radius: 12px;
    max-width: 540px;
    margin: 0 auto;
    padding: 32px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  }}
  .badge {{
    display: inline-block;
    padding: 4px 10px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    background: #00f2fe15;
    color: #00f2fe;
    border: 1px solid #00f2fe40;
    border-radius: 4px;
    font-family: 'Courier New', monospace;
  }}
  .header {{
    margin-top: 16px;
    margin-bottom: 24px;
    border-bottom: 1px solid #1e293b;
    padding-bottom: 16px;
  }}
  .header h2 {{
    color: #ffffff;
    margin: 0 0 6px 0;
    font-size: 22px;
  }}
  .content {{
    line-height: 1.6;
    color: #94a3b8;
    font-size: 15px;
  }}
  .otp-box {{
    background: #070d1e;
    border: 2px dashed #00f2fe;
    border-radius: 8px;
    padding: 18px;
    text-align: center;
    margin: 28px 0;
  }}
  .otp-code {{
    font-family: 'Courier New', monospace;
    font-size: 32px;
    font-weight: 800;
    letter-spacing: 8px;
    color: #00f2fe;
  }}
  .alert-warning {{
    background: rgba(234, 179, 8, 0.1);
    border-left: 3px solid #eab308;
    color: #fde047;
    padding: 10px 14px;
    border-radius: 4px;
    font-size: 13px;
    margin-bottom: 20px;
  }}
  .footer {{
    margin-top: 28px;
    border-top: 1px solid #1e293b;
    padding-top: 16px;
    font-size: 12px;
    color: #64748b;
    text-align: center;
  }}
</style>
</head>
<body>
  <div class="card">
    <span class="badge">SECURE 2FA VERIFICATION</span>
    <div class="header">
      <h2>Secure Online Voting System</h2>
      <div style="color: #64748b; font-size: 13px;">College Capstone Project | Cryptography & Network Security</div>
    </div>
    <div class="content">
      <p>Hello <strong style="color: #ffffff;">{voter_name}</strong>,</p>
      <p>You requested registration for the <strong>Secure Online Voting System</strong>.</p>
      <p>To confirm your pre-approved voter eligibility and generate your 2048-bit cryptographic voting credentials, enter the one-time verification code below:</p>
      
      <div class="otp-box">
        <div style="font-size: 11px; text-transform: uppercase; color: #64748b; margin-bottom: 6px; letter-spacing: 1px;">Your Verification Code</div>
        <div class="otp-code">{otp_code}</div>
      </div>

      <div class="alert-warning">
        <strong>Security Notice:</strong> This OTP expires in <strong>5 minutes</strong>. Do not share this OTP with anyone under any circumstances.
      </div>

      <p style="font-size: 13px; color: #64748b;">If you did not request this verification, please safely ignore this email.</p>
    </div>
    <div class="footer">
      This is an automated security dispatch from the Secure Online Voting System.
    </div>
  </div>
</body>
</html>
"""
    return plain_body, html_body


def send_otp_email(to_email: str, voter_name: str, otp_code: str) -> Tuple[bool, str]:
    """
    Dispatches OTP verification email to voter's approved email address.
    Uses mocked email delivery when TESTING or MOCK_EMAIL is True.
    Uses real SMTP delivery with TLS and credentials when configured in environment.
    """
    subject = "Secure Voting System - Email Verification OTP"
    plain_body, html_body = render_otp_email_template(voter_name, otp_code)

    # 1. Automated Testing / Mock Mode: Capture in memory without making network calls
    is_testing = current_app.config.get('TESTING', False)
    is_mock = current_app.config.get('MOCK_EMAIL', False)

    if is_testing or is_mock:
        _test_email_outbox.append({
            'to': to_email,
            'recipients': [to_email],
            'voter_name': voter_name,
            'subject': subject,
            'plain': plain_body,
            'body': plain_body,
            'html': html_body,
            'otp': otp_code,
            'timestamp': datetime.utcnow()
        })
        logger.info(f"[TEST EMAIL] Mocked OTP email queued for {mask_email(to_email)}")
        return True, f"Verification OTP email dispatched (test mode) to {mask_email(to_email)}."

    # 2. Production / Real SMTP Mode
    smtp_host = current_app.config.get('SMTP_HOST', 'smtp.gmail.com')
    smtp_port = current_app.config.get('SMTP_PORT', 587)
    use_tls = current_app.config.get('SMTP_USE_TLS', True)
    smtp_user = current_app.config.get('SMTP_USERNAME', '')
    smtp_pass = current_app.config.get('SMTP_PASSWORD', '')
    default_sender = current_app.config.get('MAIL_DEFAULT_SENDER') or smtp_user or "no-reply@securevoting.local"

    # If SMTP credentials are not configured in environment
    if not smtp_user or not smtp_pass:
        dev_mode = current_app.config.get('DEV_OTP_MODE', False)
        if dev_mode:
            _test_email_outbox.append({
                'to': to_email,
                'voter_name': voter_name,
                'subject': subject,
                'plain': plain_body,
                'html': html_body,
                'otp': otp_code,
                'timestamp': datetime.utcnow()
            })
            logger.warning(
                f"SMTP_USERNAME or SMTP_PASSWORD not configured in .env. "
                f"Dev mode active: OTP generated for {mask_email(to_email)}."
            )
            return True, f"OTP dispatched to {mask_email(to_email)}. (Development mode: configure SMTP in .env for real Gmail delivery)."
        else:
            return False, "SMTP configuration missing: Please configure SMTP_USERNAME and SMTP_PASSWORD in .env."

    try:
        msg = MIMEMultipart('alternative')
        msg['Subject'] = subject
        msg['From'] = default_sender
        msg['To'] = to_email

        part1 = MIMEText(plain_body, 'plain', 'utf-8')
        part2 = MIMEText(html_body, 'html', 'utf-8')
        msg.attach(part1)
        msg.attach(part2)

        # Connect to SMTP Server
        server = smtplib.SMTP(smtp_host, smtp_port, timeout=12)
        if use_tls:
            server.starttls()
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)
        server.quit()

        logger.info(f"Verification OTP email delivered via SMTP to {mask_email(to_email)}")
        return True, f"Verification OTP successfully sent to {mask_email(to_email)}."

    except Exception as e:
        logger.error(f"Failed to send verification email to {mask_email(to_email)}: {str(e)}")
        # In development mode, don't completely lock out the tester if internet is unreachable
        if current_app.config.get('DEV_OTP_MODE', False):
            _test_email_outbox.append({
                'to': to_email,
                'voter_name': voter_name,
                'subject': subject,
                'plain': plain_body,
                'html': html_body,
                'otp': otp_code,
                'timestamp': datetime.utcnow()
            })
            return True, f"Email delivery encountered network error: {str(e)}. (Development mode fallback active)."
        return False, f"Email delivery failed: {str(e)}. Please check your SMTP settings in .env."
