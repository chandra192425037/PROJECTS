"""
Authentication and Role-Based Access Control Decorators.
"""

from functools import wraps
from flask import flash, redirect, url_for, abort, request
from flask_login import current_user

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated:
            flash("Please log in with admin credentials to access this page.", "warning")
            return redirect(url_for('auth.login', next=request.url))
        if getattr(current_user, 'role', None) != 'ADMIN':
            flash("Access denied: Administrator privileges required.", "danger")
            return abort(403)
        return f(*args, **kwargs)
    return decorated_function

def voter_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not current_user.is_authenticated:
            flash("Please log in as a registered voter to access this page.", "warning")
            return redirect(url_for('auth.login', next=request.url))
        if getattr(current_user, 'role', None) != 'VOTER':
            flash("Access denied: Voter portal requires voter credentials.", "danger")
            return abort(403)
        if getattr(current_user, 'registration_status', None) == 'DEACTIVATED':
            flash("Your voter eligibility has been deactivated by the Election Authority.", "danger")
            return redirect(url_for('voter.dashboard'))
        if not getattr(current_user, 'is_approved', False):
            flash("Your registration is pending approval by the Election Authority.", "info")
            return redirect(url_for('voter.dashboard'))
        if not getattr(current_user, 'is_verified', False):
            flash("Please complete OTP verification before continuing.", "warning")
            return redirect(url_for('auth.verify_otp'))
        return f(*args, **kwargs)
    return decorated_function
