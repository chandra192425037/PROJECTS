"""
Routes package export.
"""

from routes.auth_routes import auth_bp
from routes.voter_routes import voter_bp
from routes.admin_routes import admin_bp
from routes.public_routes import public_bp

__all__ = [
    'auth_bp',
    'voter_bp',
    'admin_bp',
    'public_bp'
]
