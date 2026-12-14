"""
Authentication Routes: Login, Voter Registration, Real Email OTP Verification, Logout.
"""

from datetime import datetime
from flask import Blueprint, render_template, redirect, url_for, flash, request, session, current_app
from flask_login import login_user, logout_user, login_required, current_user

from models import db, Admin, Voter, OTPVerification
from modules.registration import register_voter, verify_voter_otp, regenerate_otp
from utils.email_service import mask_email
from utils.helpers import logger

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/login', methods=['GET', 'POST'])
def login():
    if current_user.is_authenticated:
        if current_user.role == 'ADMIN':
            return redirect(url_for('admin.dashboard'))
        return redirect(url_for('voter.dashboard'))

    if request.method == 'POST':
        identifier = request.form.get('identifier', '').strip()
        password = request.form.get('password', '')
        login_type = request.form.get('login_type', 'voter')  # 'admin' or 'voter'

        if not identifier or not password:
            flash("Please enter both identifier and password.", "danger")
            return render_template('login.html', identifier=identifier, login_type=login_type)

        if login_type == 'admin':
            admin = Admin.query.filter(
                (Admin.username == identifier) | (Admin.email == identifier.lower())
            ).first()
            if admin and admin.check_password(password):
                login_user(admin)
                flash(f"Welcome back, Administrator {admin.full_name}!", "success")
                next_page = request.args.get('next')
                return redirect(next_page or url_for('admin.dashboard'))
            flash("Invalid administrator username/email or password.", "danger")

        else:  # voter login
            voter = Voter.query.filter(
                (Voter.voter_id == identifier.upper()) | (Voter.email == identifier.lower())
            ).first()
            if voter and voter.check_password(password):
                if voter.registration_status == 'DEACTIVATED':
                    reason = voter.rejection_reason or "Account suspended by Election Authority"
                    flash(f"Account Access Denied: Voter eligibility is deactivated ({reason}).", "danger")
                    return render_template('login.html', identifier=identifier, login_type=login_type)

                # Save password in session for cryptographic signing
                session['voter_auth_secret'] = password
                session['pending_voter_id'] = voter.id

                if not voter.is_verified or not voter.email_verified:
                    login_user(voter)
                    flash("Please complete your email OTP verification to activate your voting credentials.", "warning")
                    return redirect(url_for('auth.verify_otp'))

                login_user(voter)
                flash(f"Welcome, {voter.full_name}! You are authenticated as an eligible voter.", "success")
                next_page = request.args.get('next')
                return redirect(next_page or url_for('voter.dashboard'))
            flash("Invalid Voter ID/email or password. Please verify your credentials or register.", "danger")

    return render_template('login.html')


@auth_bp.route('/register', methods=['GET', 'POST'])
def register():
    if current_user.is_authenticated:
        return redirect(url_for('voter.dashboard'))

    if request.method == 'POST':
        form_data = {
            'full_name': request.form.get('full_name', ''),
            'voter_id': request.form.get('voter_id', ''),
            'dob': request.form.get('dob', '') or request.form.get('date_of_birth', ''),
            'email': request.form.get('email', ''),
            'phone': request.form.get('phone', ''),
            'password': request.form.get('password', '')
        }
        confirm_password = request.form.get('confirm_password', '')

        if form_data['password'] != confirm_password:
            flash("Passwords do not match. Please re-enter identical passwords.", "danger")
            return render_template('register.html', form_data=form_data)

        success, msg, voter, otp_code = register_voter(form_data)
        if success and voter:
            # Store temporary auth secret and pending ID in session
            session['voter_auth_secret'] = form_data['password']
            session['pending_voter_id'] = voter.id
            login_user(voter)

            flash(msg, "success")
            return redirect(url_for('auth.verify_otp'))
        else:
            flash(msg, "danger")
            return render_template('register.html', form_data=form_data)

    return render_template('register.html', form_data={})


@auth_bp.route('/verify-otp', methods=['GET', 'POST'])
def verify_otp():
    # Resolve target voter: either logged in or in pending session
    target_voter = None
    if current_user.is_authenticated and getattr(current_user, 'role', None) == 'VOTER':
        target_voter = current_user
    elif session.get('pending_voter_id'):
        target_voter = Voter.query.get(session.get('pending_voter_id'))

    if not target_voter:
        flash("No active registration session found. Please register or log in.", "warning")
        return redirect(url_for('auth.login'))

    if target_voter.is_verified and target_voter.email_verified:
        flash("Your account is already verified. Please sign in.", "info")
        return redirect(url_for('voter.dashboard'))

    # Lookup active OTP record for timer and cooldown
    otp_record = OTPVerification.query.filter_by(
        voter_id=target_voter.id,
        is_used=False
    ).order_by(OTPVerification.created_at.desc()).first()

    cooldown_remaining = 0
    expires_in_seconds = 300
    if otp_record:
        if otp_record.created_at:
            elapsed = (datetime.utcnow() - otp_record.created_at).total_seconds()
            if elapsed < 60:
                cooldown_remaining = int(60 - elapsed)
        if otp_record.expires_at:
            rem = (otp_record.expires_at - datetime.utcnow()).total_seconds()
            expires_in_seconds = max(0, int(rem))

    if request.method == 'POST':
        otp_code = request.form.get('otp_code', '').strip()
        auth_secret = session.get('voter_auth_secret')

        success, msg = verify_voter_otp(target_voter.id, otp_code, raw_password=auth_secret)
        if success:
            # Per Part 4: Redirect the voter to the login page with a success message
            session.pop('voter_auth_secret', None)
            session.pop('pending_voter_id', None)
            logout_user()
            flash("Registration completed successfully! Your email has been verified and your 2048-bit RSA keys have been generated. Please sign in with your credentials.", "success")
            return redirect(url_for('auth.login'))
        else:
            flash(msg, "danger")

    return render_template(
        'otp_verify.html',
        voter=target_voter,
        masked_email=mask_email(target_voter.email),
        cooldown_remaining=cooldown_remaining,
        expires_in_seconds=expires_in_seconds
    )


@auth_bp.route('/resend-otp', methods=['POST'])
def resend_otp():
    target_voter = None
    if current_user.is_authenticated and getattr(current_user, 'role', None) == 'VOTER':
        target_voter = current_user
    elif session.get('pending_voter_id'):
        target_voter = Voter.query.get(session.get('pending_voter_id'))

    if not target_voter:
        flash("Session expired. Please log in or register again.", "warning")
        return redirect(url_for('auth.login'))

    success, msg, _ = regenerate_otp(target_voter.id)
    if success:
        flash(msg, "success")
    else:
        flash(msg, "warning")

    return redirect(url_for('auth.verify_otp'))


@auth_bp.route('/logout')
def logout():
    session.pop('voter_auth_secret', None)
    session.pop('pending_voter_id', None)
    logout_user()
    flash("You have been securely logged out.", "info")
    return redirect(url_for('public.index'))
