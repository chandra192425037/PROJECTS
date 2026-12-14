"""
Admin / Election Authority Portal Routes:
Dashboard, Voter Management, Election & Candidate Management,
Ballot Inspection, Signature Verification, Vote Counting,
Result Publication, Hash-Chain Audit, and Certification Reports.
"""

from datetime import datetime
from flask import Blueprint, render_template, redirect, url_for, flash, request, current_app, jsonify, Response, session
from flask_login import login_required, current_user

from models import (
    db, Admin, Voter, EligibleVoter, Election, Candidate,
    Ballot, BallotSignature, ElectionResult, AuditLog, VoterKey
)
from werkzeug.utils import secure_filename
from modules.vote_counting import count_election_votes
from modules.result_audit import (
    verify_complete_hash_chain,
    publish_election_results,
    generate_election_audit_report,
    record_audit_entry
)
from modules.signature_verification import verify_ballot_signature
from modules.voter_roll import (
    add_eligible_voter_manual,
    parse_and_validate_voters_csv,
    commit_staged_eligible_voters,
    import_eligible_voters_csv,
    toggle_voter_eligibility,
    search_and_filter_roster,
    generate_sample_csv_template
)
from utils.decorators import admin_required
from utils.helpers import get_or_create_authority_keys, logger

admin_bp = Blueprint('admin', __name__, url_prefix='/admin')


@admin_bp.route('/dashboard')
@login_required
@admin_required
def dashboard():
    total_registered_voters = Voter.query.count()
    verified_voters = Voter.query.filter_by(is_approved=True, is_verified=True).count()
    total_elections = Election.query.count()
    active_elections = Election.query.filter_by(status='OPEN').count()
    
    total_accepted_ballots = Ballot.query.filter_by(status='ACCEPTED').count()
    total_rejected_ballots = Ballot.query.filter_by(status='REJECTED').count()
    total_audit_blocks = AuditLog.query.count()

    # Recent elections
    recent_elections = Election.query.order_by(Election.created_at.desc()).limit(5).all()

    # Recent audit events
    recent_audits = AuditLog.query.order_by(AuditLog.id.desc()).limit(8).all()

    overall_turnout = round((total_accepted_ballots / verified_voters * 100), 2) if verified_voters > 0 else 0.0

    return render_template(
        'admin/admin_dashboard.html',
        total_voters=total_registered_voters,
        verified_voters=verified_voters,
        total_elections=total_elections,
        active_elections=active_elections,
        accepted_ballots=total_accepted_ballots,
        rejected_ballots=total_rejected_ballots,
        audit_blocks=total_audit_blocks,
        overall_turnout=overall_turnout,
        recent_elections=recent_elections,
        recent_audits=recent_audits
    )


@admin_bp.route('/voters', methods=['GET', 'POST'])
@login_required
@admin_required
def voters():
    if request.method == 'POST':
        action = request.form.get('action')
        
        if action == 'add_eligible':
            form_data = {
                'voter_id': request.form.get('voter_id', ''),
                'full_name': request.form.get('full_name', ''),
                'dob': request.form.get('dob', ''),
                'email': request.form.get('email', ''),
                'phone': request.form.get('phone', '')
            }
            success, msg, ev = add_eligible_voter_manual(form_data)
            if success:
                flash(msg, "success")
            else:
                flash(msg, "danger")

        elif action == 'approve_voter':
            voter_id_num = request.form.get('voter_id_num')
            voter = Voter.query.get(voter_id_num)
            if voter:
                voter.is_approved = True
                db.session.commit()
                flash(f"Voter {voter.voter_id} has been manually approved.", "success")

    # Search & Filter
    search_query = request.args.get('q', '').strip()
    status_filter = request.args.get('status', 'ALL').strip()
    active_filter = request.args.get('active', '').strip()

    eligible_roster = search_and_filter_roster(
        search_query=search_query,
        status_filter=status_filter,
        active_filter=active_filter
    )
    registered_voters = Voter.query.order_by(Voter.created_at.desc()).all()
    csv_import_report = session.pop('csv_import_report', None)

    return render_template(
        'admin/voters.html',
        registered_voters=registered_voters,
        eligible_roster=eligible_roster,
        search_query=search_query,
        status_filter=status_filter,
        active_filter=active_filter,
        csv_import_report=csv_import_report
    )


@admin_bp.route('/voters/upload-csv', methods=['POST'])
@login_required
@admin_required
def upload_voters_csv():
    if 'csv_file' not in request.files:
        flash("No file was uploaded.", "danger")
        return redirect(url_for('admin.voters'))
    
    file = request.files['csv_file']
    if not file or file.filename == '':
        flash("No file was selected for upload.", "danger")
        return redirect(url_for('admin.voters'))

    filename = secure_filename(file.filename)
    if not (filename.lower().endswith('.csv') or filename.lower().endswith('.txt')):
        flash("Invalid file format. Please upload a standard CSV file (.csv).", "warning")
        return redirect(url_for('admin.voters'))

    # Parse and validate every row
    result = parse_and_validate_voters_csv(file.stream)
    
    if not result['success']:
        flash(f"CSV Validation Error: {result['message']}", "danger")
        return redirect(url_for('admin.voters'))

    # Store staged records in session for preview and confirmation step
    session['staged_voters_import'] = {
        'filename': filename,
        'total_rows': result['total_rows'],
        'valid_count': result['valid_count'],
        'error_count': result['error_count'],
        'valid_records': result['valid_records'],
        'invalid_records': result['invalid_records']
    }

    return redirect(url_for('admin.preview_voters_csv'))


@admin_bp.route('/voters/csv-preview', methods=['GET'])
@login_required
@admin_required
def preview_voters_csv():
    staged = session.get('staged_voters_import')
    if not staged:
        flash("No staged CSV upload found for preview. Please upload a CSV file.", "info")
        return redirect(url_for('admin.voters'))

    return render_template('admin/csv_preview.html', staged=staged)


@admin_bp.route('/voters/confirm-import', methods=['POST'])
@login_required
@admin_required
def confirm_voters_import():
    staged = session.get('staged_voters_import')
    if not staged:
        flash("No staged CSV data to import. Please upload a file first.", "warning")
        return redirect(url_for('admin.voters'))

    valid_records = staged.get('valid_records', [])
    if not valid_records:
        flash("There are no valid voter records in the uploaded file to import.", "danger")
        session.pop('staged_voters_import', None)
        return redirect(url_for('admin.voters'))

    success, msg, imported_count = commit_staged_eligible_voters(valid_records)
    session.pop('staged_voters_import', None)

    if success:
        flash(f"Import Confirmed: Enrolled {imported_count} pre-approved voter records into the official electoral roll.", "success")
    else:
        flash(f"Import Failed: {msg}", "danger")

    return redirect(url_for('admin.voters'))


@admin_bp.route('/voters/cancel-import', methods=['GET', 'POST'])
@login_required
@admin_required
def cancel_voters_import():
    session.pop('staged_voters_import', None)
    flash("CSV import cancelled. No records were added to the electoral roll.", "info")
    return redirect(url_for('admin.voters'))


@admin_bp.route('/voters/template-csv')
@login_required
@admin_required
def download_csv_template():
    csv_data = generate_sample_csv_template()
    return Response(
        csv_data,
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=eligible_voters_template.csv"}
    )


@admin_bp.route('/voters/toggle-status/<int:eligible_id>', methods=['POST'])
@login_required
@admin_required
def toggle_voter_status(eligible_id: int):
    target_state = request.form.get('target_state', 'toggle')
    reason = request.form.get('reason', '').strip() or None
    ev = EligibleVoter.query.get_or_404(eligible_id)
    
    if target_state == 'activate':
        new_state = True
    elif target_state == 'deactivate':
        new_state = False
    else:
        new_state = not ev.is_active

    success, msg = toggle_voter_eligibility(eligible_id, activate=new_state, reason=reason)
    if success:
        flash(msg, "success")
    else:
        flash(msg, "danger")

    return redirect(url_for('admin.voters'))


@admin_bp.route('/elections', methods=['GET', 'POST'])
@login_required
@admin_required
def elections():
    if request.method == 'POST':
        title = request.form.get('title', '').strip()
        description = request.form.get('description', '').strip()
        start_date_str = request.form.get('start_date', '').strip()
        end_date_str = request.form.get('end_date', '').strip()
        initial_status = request.form.get('status', 'OPEN')

        if not title or not start_date_str or not end_date_str:
            flash("Election title, start date, and end date are required.", "danger")
        else:
            try:
                start_date = datetime.strptime(start_date_str, '%Y-%m-%dT%H:%M')
                end_date = datetime.strptime(end_date_str, '%Y-%m-%dT%H:%M')
                
                if end_date <= start_date:
                    flash("End date must be chronologically after start date.", "danger")
                else:
                    new_election = Election(
                        title=title,
                        description=description,
                        start_date=start_date,
                        end_date=end_date,
                        status=initial_status
                    )
                    db.session.add(new_election)
                    db.session.flush()

                    record_audit_entry(
                        event_type=f"ELECTION_CREATED_{initial_status}",
                        election_id=new_election.id,
                        details=f"Election '{title}' created with status {initial_status}."
                    )
                    db.session.commit()
                    flash(f"Election '{title}' created successfully.", "success")
                    return redirect(url_for('admin.election_detail', election_id=new_election.id))
            except Exception as e:
                db.session.rollback()
                flash(f"Failed to create election: {str(e)}", "danger")

    all_elections = Election.query.order_by(Election.created_at.desc()).all()
    return render_template('admin/elections.html', elections=all_elections)


@admin_bp.route('/elections/<int:election_id>', methods=['GET', 'POST'])
@login_required
@admin_required
def election_detail(election_id: int):
    election = Election.query.get_or_404(election_id)

    if request.method == 'POST':
        action = request.form.get('action')

        if action == 'add_candidate':
            name = request.form.get('name', '').strip()
            party = request.form.get('party', '').strip()
            manifesto = request.form.get('manifesto', '').strip()
            photo_url = request.form.get('photo_url', '').strip()

            if not name or not party:
                flash("Candidate name and political party are required.", "danger")
            else:
                candidate = Candidate(
                    election_id=election.id,
                    name=name,
                    party=party,
                    manifesto=manifesto,
                    photo_url=photo_url or None
                )
                db.session.add(candidate)
                db.session.commit()
                flash(f"Candidate '{name}' ({party}) added successfully.", "success")

        elif action == 'set_status':
            new_status = request.form.get('status')
            if new_status in ('DRAFT', 'OPEN', 'CLOSED'):
                old_status = election.status
                election.status = new_status
                record_audit_entry(
                    event_type=f"ELECTION_STATUS_CHANGED",
                    election_id=election.id,
                    details=f"Election status changed from {old_status} to {new_status}."
                )
                db.session.commit()
                flash(f"Election status transitioned to '{new_status}'.", "info")

    candidates = Candidate.query.filter_by(election_id=election.id).all()
    ballot_count = Ballot.query.filter_by(election_id=election.id, status='ACCEPTED').count()

    return render_template(
        'admin/election_detail.html',
        election=election,
        candidates=candidates,
        ballot_count=ballot_count
    )


@admin_bp.route('/ballots')
@login_required
@admin_required
def ballots():
    election_id = request.args.get('election_id', type=int)
    
    query = Ballot.query
    if election_id:
        query = query.filter_by(election_id=election_id)
        
    all_ballots = query.order_by(Ballot.timestamp.desc()).all()
    all_elections = Election.query.all()

    return render_template(
        'admin/ballots.html',
        ballots=all_ballots,
        elections=all_elections,
        selected_election_id=election_id
    )


@admin_bp.route('/verify-signature/<int:ballot_id>')
@login_required
@admin_required
def verify_signature(ballot_id: int):
    ballot = Ballot.query.get_or_404(ballot_id)
    voter_key = VoterKey.query.filter_by(voter_id=ballot.voter_id).first()
    sig_record = BallotSignature.query.filter_by(ballot_id=ballot.id).first()

    if not voter_key or not sig_record:
        return jsonify({
            "valid": False,
            "message": "Missing voter key or signature record in database."
        })

    is_valid = verify_ballot_signature(
        ballot_uuid=ballot.ballot_uuid,
        ciphertext_b64=ballot.encrypted_ballot,
        signature_b64=sig_record.signature_b64,
        voter_public_key_pem=voter_key.public_key_pem
    )

    return jsonify({
        "valid": is_valid,
        "ballot_uuid": ballot.ballot_uuid,
        "algorithm": sig_record.signature_algorithm,
        "verified_at": datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC'),
        "voter_key_fingerprint": voter_key.key_fingerprint,
        "message": "Signature verified authentic using RSA-PSS and SHA-256." if is_valid else "Signature verification failed!"
    })


@admin_bp.route('/counting/<int:election_id>', methods=['GET', 'POST'])
@login_required
@admin_required
def counting(election_id: int):
    election = Election.query.get_or_404(election_id)

    # Authority RSA private key needed for decryption and signing
    priv_pem, pub_pem = get_or_create_authority_keys(current_app.config['KEYS_DIR'])

    if request.method == 'POST':
        success, msg, tally_summary = count_election_votes(election_id, priv_pem)
        if success:
            flash(msg, "success")
        else:
            flash(msg, "danger")
        return redirect(url_for('admin.counting', election_id=election.id))

    # Existing tally results if available
    results = ElectionResult.query.filter_by(election_id=election_id).all()
    first_result = results[0] if results else None
    ballots_count = Ballot.query.filter_by(election_id=election_id, status='ACCEPTED').count()

    return render_template(
        'admin/counting.html',
        election=election,
        results=results,
        first_result=first_result,
        ballots_count=ballots_count
    )


@admin_bp.route('/publish/<int:election_id>', methods=['POST'])
@login_required
@admin_required
def publish_results(election_id: int):
    _, pub_pem = get_or_create_authority_keys(current_app.config['KEYS_DIR'])
    success, msg = publish_election_results(election_id, pub_pem)
    if success:
        flash(msg, "success")
    else:
        flash(msg, "danger")
    return redirect(url_for('admin.counting', election_id=election_id))


@admin_bp.route('/audit', methods=['GET', 'POST'])
@login_required
@admin_required
def audit():
    chain_valid, chain_msg, chain_info = verify_complete_hash_chain()
    
    # Check if admin wants to simulate tamper detection
    if request.method == 'POST' and request.form.get('simulate_tamper') == 'true':
        target_entry = AuditLog.query.order_by(AuditLog.id.desc()).first()
        if target_entry:
            # Tamper with the details of the block without updating hash
            original = target_entry.details
            target_entry.details = f"TAMPERED_CONTENT_UNAUTHORIZED_ALTERATION"
            db.session.commit()
            
            # Re-verify
            tampered_valid, tampered_msg, tampered_info = verify_complete_hash_chain()
            
            # Restore immediately
            target_entry.details = original
            db.session.commit()

            return render_template(
                'admin/audit.html',
                audit_logs=AuditLog.query.order_by(AuditLog.id.desc()).all(),
                chain_valid=tampered_valid,
                chain_msg=tampered_msg,
                chain_info=tampered_info,
                simulated=True
            )

    all_logs = AuditLog.query.order_by(AuditLog.id.desc()).all()

    return render_template(
        'admin/audit.html',
        audit_logs=all_logs,
        chain_valid=chain_valid,
        chain_msg=chain_msg,
        chain_info=chain_info,
        simulated=False
    )


@admin_bp.route('/report/<int:election_id>')
@login_required
@admin_required
def report(election_id: int):
    _, pub_pem = get_or_create_authority_keys(current_app.config['KEYS_DIR'])
    report_data = generate_election_audit_report(election_id, pub_pem)
    return render_template('admin/report.html', report=report_data)
