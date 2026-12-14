"""
Public Routes:
Home page, About the project, Public Election Results,
Public Audit Status, and Voter Receipt Verification.
"""

from flask import Blueprint, render_template, request, flash, current_app
from models import Election, Candidate, ElectionResult, AuditLog, Ballot
from modules.result_audit import (
    verify_complete_hash_chain,
    verify_authority_tally_signature,
    verify_voter_receipt
)
from utils.helpers import get_or_create_authority_keys

public_bp = Blueprint('public', __name__)


@public_bp.route('/')
def index():
    open_elections = Election.query.filter_by(status='OPEN').all()
    published_elections = Election.query.filter_by(status='PUBLISHED').all()
    total_ballots_cast = Ballot.query.filter_by(status='ACCEPTED').count()
    total_audit_blocks = AuditLog.query.count()

    return render_template(
        'index.html',
        open_elections=open_elections,
        published_elections=published_elections,
        total_ballots=total_ballots_cast,
        audit_blocks=total_audit_blocks
    )


@public_bp.route('/about')
def about():
    _, pub_pem = get_or_create_authority_keys(current_app.config['KEYS_DIR'])
    return render_template('about.html', authority_pub_key=pub_pem)


@public_bp.route('/results')
def results():
    published_elections = Election.query.filter_by(status='PUBLISHED').order_by(Election.created_at.desc()).all()
    return render_template('results.html', elections=published_elections, selected_election=None)


@public_bp.route('/results/<int:election_id>')
def election_results(election_id: int):
    election = Election.query.filter_by(id=election_id, status='PUBLISHED').first_or_404()
    results = ElectionResult.query.filter_by(election_id=election_id).all()
    first_result = results[0] if results else None

    # Check authority signature
    _, pub_pem = get_or_create_authority_keys(current_app.config['KEYS_DIR'])
    sig_valid, sig_msg = verify_authority_tally_signature(election_id, pub_pem)

    all_published = Election.query.filter_by(status='PUBLISHED').all()

    return render_template(
        'results.html',
        elections=all_published,
        selected_election=election,
        results=results,
        first_result=first_result,
        sig_valid=sig_valid,
        sig_msg=sig_msg
    )


@public_bp.route('/audit-status')
def audit_status():
    chain_valid, chain_msg, chain_info = verify_complete_hash_chain()
    recent_logs = AuditLog.query.order_by(AuditLog.id.desc()).limit(20).all()

    return render_template(
        'audit.html',
        chain_valid=chain_valid,
        chain_msg=chain_msg,
        chain_info=chain_info,
        recent_logs=recent_logs
    )


@public_bp.route('/verify-receipt', methods=['GET', 'POST'])
def verify_receipt():
    verification_result = None
    searched_hash = ''

    if request.method == 'POST':
        searched_hash = request.form.get('receipt_hash', '').strip()
        if not searched_hash:
            flash("Please enter a valid SHA-256 ballot receipt hash.", "warning")
        else:
            success, msg, details = verify_voter_receipt(searched_hash)
            verification_result = {
                "success": success,
                "message": msg,
                "details": details
            }
            if success:
                flash("Ballot receipt successfully verified in the official audit chain!", "success")
            else:
                flash(msg, "danger")

    return render_template(
        'receipt_verify.html',
        result=verification_result,
        searched_hash=searched_hash
    )
