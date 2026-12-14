"""
Voter Portal Routes: Dashboard, Profile, Election Browser, Ballot Casting, and Receipts.
"""

from datetime import datetime
from flask import Blueprint, render_template, redirect, url_for, flash, request, session, current_app
from flask_login import login_required, current_user

from models import db, Election, Candidate, Ballot, VotingToken, VoterKey
from modules.registration import issue_voting_token
from modules.rsa_encryption import prepare_ballot_package
from modules.signature_verification import sign_ballot, process_and_cast_ballot
from utils.decorators import voter_required
from utils.helpers import get_or_create_authority_keys, logger
from utils.crypto_utils import decrypt_private_key_at_rest

voter_bp = Blueprint('voter', __name__, url_prefix='/voter')

@voter_bp.route('/dashboard')
@login_required
def dashboard():
    if current_user.role != 'VOTER':
        return redirect(url_for('admin.dashboard'))

    # Active / Open elections
    open_elections = Election.query.filter_by(status='OPEN').all()

    # Voter's ballots
    voter_ballots = Ballot.query.filter_by(voter_id=current_user.id).order_by(Ballot.timestamp.desc()).all()
    voted_election_ids = {b.election_id for b in voter_ballots if b.status == 'ACCEPTED'}

    # Published elections for results
    published_elections = Election.query.filter_by(status='PUBLISHED').all()

    voter_key = VoterKey.query.filter_by(voter_id=current_user.id).first()

    return render_template(
        'voter_dashboard.html',
        voter=current_user,
        open_elections=open_elections,
        voted_election_ids=voted_election_ids,
        voter_ballots=voter_ballots,
        published_elections=published_elections,
        voter_key=voter_key
    )


@voter_bp.route('/profile')
@login_required
def profile():
    if current_user.role != 'VOTER':
        return redirect(url_for('admin.dashboard'))

    voter_key = VoterKey.query.filter_by(voter_id=current_user.id).first()
    return render_template('profile.html', voter=current_user, voter_key=voter_key)


@voter_bp.route('/elections')
@login_required
@voter_required
def elections():
    all_elections = Election.query.order_by(Election.created_at.desc()).all()
    voter_ballots = Ballot.query.filter_by(voter_id=current_user.id, status='ACCEPTED').all()
    voted_election_ids = {b.election_id for b in voter_ballots}

    return render_template(
        'elections.html',
        elections=all_elections,
        voted_election_ids=voted_election_ids
    )


@voter_bp.route('/ballot/<int:election_id>', methods=['GET', 'POST'])
@login_required
@voter_required
def cast_ballot(election_id: int):
    election = Election.query.get_or_404(election_id)

    if election.status != 'OPEN':
        flash(f"Voting is closed for election: {election.title} (Status: {election.status})", "danger")
        return redirect(url_for('voter.dashboard'))

    # Check if already voted
    existing_ballot = Ballot.query.filter_by(
        voter_id=current_user.id,
        election_id=election_id,
        status='ACCEPTED'
    ).first()
    if existing_ballot:
        flash("You have already cast your ballot for this election. Duplicate voting is prevented.", "warning")
        return redirect(url_for('voter.receipt', ballot_uuid=existing_ballot.ballot_uuid))

    candidates = Candidate.query.filter_by(election_id=election_id).all()
    if not candidates:
        flash("No candidates registered for this election.", "warning")
        return redirect(url_for('voter.dashboard'))

    if request.method == 'POST':
        candidate_id_str = request.form.get('candidate_id')
        confirm_password = request.form.get('confirm_password', '')

        if not candidate_id_str:
            flash("Please select one candidate to cast your vote.", "danger")
            return render_template('ballot.html', election=election, candidates=candidates)

        try:
            candidate_id = int(candidate_id_str)
        except ValueError:
            flash("Invalid candidate selection.", "danger")
            return render_template('ballot.html', election=election, candidates=candidates)

        # Validate candidate belongs to this election
        candidate = Candidate.query.filter_by(id=candidate_id, election_id=election_id).first()
        if not candidate:
            flash("Selected candidate does not belong to this election.", "danger")
            return render_template('ballot.html', election=election, candidates=candidates)

        # Validate voter password to unlock private key
        auth_secret = confirm_password or session.get('voter_auth_secret')
        if not auth_secret or not current_user.check_password(auth_secret):
            flash("Security check failed: Incorrect password provided to unlock your signing key.", "danger")
            return render_template('ballot.html', election=election, candidates=candidates)

        # Unlock voter's private key from AES-encrypted storage
        voter_key = VoterKey.query.filter_by(voter_id=current_user.id).first()
        if not voter_key:
            flash("Voter cryptographic key pair is missing.", "danger")
            return redirect(url_for('voter.dashboard'))

        try:
            voter_priv_key_pem = decrypt_private_key_at_rest(voter_key.encrypted_private_key, auth_secret)
        except Exception as e:
            logger.error(f"Failed to decrypt private key for voter {current_user.id}: {str(e)}")
            flash("Cryptographic key unlock failed. Please verify your password.", "danger")
            return render_template('ballot.html', election=election, candidates=candidates)

        # 1. Issue / Retrieve One-Time Voting Token (Module 1)
        token_success, token_msg, raw_token = issue_voting_token(current_user.id, election_id)
        token = VotingToken.query.filter_by(voter_id=current_user.id, election_id=election_id).first()
        if not token or token.is_used:
            flash("A valid voting token could not be obtained or has already been used.", "danger")
            return redirect(url_for('voter.dashboard'))

        # 2. Retrieve Election Authority's Public Key
        _, authority_pub_pem = get_or_create_authority_keys(current_app.config['KEYS_DIR'])

        # 3. RSA-2048 OAEP Encryption of Ballot (Module 2)
        # Note: Plaintext choice is NEVER saved to database.
        ballot_package = prepare_ballot_package(
            election_id=election_id,
            candidate_id=candidate_id,
            voter_id=current_user.id,
            token_id=token.id,
            authority_public_key_pem=authority_pub_pem
        )

        # 4. Digital Signature Generation using Voter's Private Key (Module 3)
        # Sign SHA-256 digest of (UUID + Ciphertext) with RSA-PSS
        signature_b64 = sign_ballot(
            ballot_uuid=ballot_package["ballot_uuid"],
            ciphertext_b64=ballot_package["ciphertext_b64"],
            voter_private_key_pem=voter_priv_key_pem
        )

        # 5. Process and Cast Ballot: Verify signature & store accepted ballot + audit block (Module 3)
        cast_success, cast_msg, ballot_obj, receipt_hash = process_and_cast_ballot(
            ballot_package=ballot_package,
            signature_b64=signature_b64,
            voter_id=current_user.id
        )

        if cast_success and ballot_obj:
            flash("Your vote was successfully encrypted, digitally signed, and accepted by the Election Authority!", "success")
            return redirect(url_for('voter.receipt', ballot_uuid=ballot_obj.ballot_uuid))
        else:
            flash(f"Vote submission failed: {cast_msg}", "danger")
            return render_template('ballot.html', election=election, candidates=candidates)

    return render_template('ballot.html', election=election, candidates=candidates)


@voter_bp.route('/receipt/<ballot_uuid>')
@login_required
def receipt(ballot_uuid: str):
    ballot = Ballot.query.filter_by(ballot_uuid=ballot_uuid).first_or_404()
    
    # Voter can only view their own receipt
    if current_user.role == 'VOTER' and ballot.voter_id != current_user.id:
        flash("Access denied: You can only view your own ballot receipts.", "danger")
        return redirect(url_for('voter.dashboard'))

    return render_template('receipt.html', ballot=ballot)
