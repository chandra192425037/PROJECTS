"""
Secure Online Voting System Using Cryptography
Main Flask Application Factory and Entry Point
"""

import os
from flask import Flask, render_template, session
from flask_login import LoginManager

from config import Config
from models import db, Admin, Voter
from routes import auth_bp, voter_bp, admin_bp, public_bp
from utils.helpers import (
    generate_csrf_token,
    validate_csrf,
    get_or_create_authority_keys,
    logger
)


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize Database
    db.init_app(app)

    # Initialize Flask-Login
    login_manager = LoginManager()
    login_manager.login_view = 'auth.login'
    login_manager.login_message = "Please sign in to access this security-controlled portal."
    login_manager.login_message_category = "warning"
    login_manager.init_app(app)

    @login_manager.user_loader
    def load_user(user_id: str):
        if not user_id:
            return None
        try:
            if user_id.startswith('admin_'):
                admin_id = int(user_id.split('_', 1)[1])
                return Admin.query.get(admin_id)
            elif user_id.startswith('voter_'):
                voter_id = int(user_id.split('_', 1)[1])
                return Voter.query.get(voter_id)
        except (ValueError, IndexError):
            return None
        return None

    # Register Blueprints
    app.register_blueprint(public_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(voter_bp)
    app.register_blueprint(admin_bp)

    # Context Processors for Templates
    @app.context_processor
    def inject_security_utilities():
        return {
            'csrf_token': generate_csrf_token,
            'dev_otp_mode': app.config.get('DEV_OTP_MODE', True)
        }

    # CSRF Protection Hook
    @app.before_request
    def check_csrf_protection():
        # Exempt testing environment if configured
        if not app.config.get('TESTING', False):
            validate_csrf()

    # Error Handlers
    @app.errorhandler(403)
    def forbidden_error(error):
        return render_template('base.html', error_title="403 Forbidden", error_msg="Access Denied: Insufficient cryptographic privileges or unauthorized role."), 403

    @app.errorhandler(404)
    def not_found_error(error):
        return render_template('base.html', error_title="404 Not Found", error_msg="The requested voting portal resource was not found on the secure server."), 404

    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return render_template('base.html', error_title="500 Internal Error", error_msg="An internal cryptographic processing error occurred. System administrator notified."), 500

    # Ensure keys and database exist on startup
    with app.app_context():
        os.makedirs(os.path.join(app.root_path, 'instance'), exist_ok=True)
        db.create_all()
        # Initialize Authority 2048-bit RSA Keys
        get_or_create_authority_keys(app.config['KEYS_DIR'])
        logger.info("Secure Online Voting System initialized successfully.")

    return app


app = create_app()

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
