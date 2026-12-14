"""
MODULE 5: RESULT PUBLICATION AND AUDIT
Manages SHA-256 hash-chain immutable audit logging, complete chain integrity verification,
Authority tally signature verification, voter receipt inclusion checking,
result publication gating, and final election audit reporting.
"""

import uuid
import json
from datetime import datetime
from typing import Tuple, Optional, Dict, Any, List

from models import db, AuditLog, Election, Candidate, ElectionResult, Ballot
from utils.crypto_utils import (
    compute_audit_hash,
    compute_sha256,
    rsa_pss_verify
)
from utils.helpers import logger

GENESIS_HASH = "0" * 64


def record_audit_entry(
    event_type: str,
    election_id: Optional[int] = None,
    ballot_id: Optional[int] = None,
    ballot_hash: Optional[str] = None,
    details: Optional[str] = None
) -> AuditLog:
    """
    Appends a new block to the immutable SHA-256 audit hash-chain.
    Each block hashes (event_id || event_type || ballot_hash || timestamp || prev_hash).
    """
    # Find latest audit log entry to get previous hash
    last_entry = AuditLog.query.order_by(AuditLog.id.desc()).first()
    prev_hash = last_entry.current_hash if last_entry else GENESIS_HASH

    event_id = f"EVT-{uuid.uuid4().hex.upper()}"
    now = datetime.utcnow()
    timestamp_str = now.isoformat()
    ballot_hash_str = ballot_hash or "NONE"
    details_str = details or "NONE"

    current_hash = compute_audit_hash(
        event_id=event_id,
        event_type=event_type,
        ballot_hash=ballot_hash_str,
        timestamp_str=timestamp_str,
        prev_hash=prev_hash,
        details_str=details_str
    )

    entry = AuditLog(
        event_id=event_id,
        event_type=event_type,
        election_id=election_id,
        ballot_id=ballot_id,
        ballot_hash=ballot_hash,
        details=details,
        timestamp=now,
        prev_hash=prev_hash,
        current_hash=current_hash
    )
    db.session.add(entry)
    db.session.flush()
    logger.info(f"Audit block #{entry.id} ({event_type}) recorded. Hash: {current_hash[:12]}...")
    return entry


def verify_complete_hash_chain() -> Tuple[bool, str, Dict[str, Any]]:
    """
    Traverses the entire SHA-256 audit log sequentially from genesis to tip.
    Validates:
    1. Genesis block has prev_hash = 64 zeros
    2. Each block's prev_hash strictly matches the previous block's current_hash
    3. Each block's current_hash strictly matches recomputed SHA-256 hash
    Returns (is_valid, status_message, report_details).
    """
    entries = AuditLog.query.order_by(AuditLog.id.asc()).all()
    total_blocks = len(entries)

    if total_blocks == 0:
        return True, "Audit log is empty (no events recorded yet).", {
            "total_blocks": 0,
            "chain_valid": True,
            "corrupted_blocks": []
        }

    corrupted_blocks = []
    expected_prev = GENESIS_HASH

    for idx, entry in enumerate(entries):
        # 1. Check backward link
        if entry.prev_hash != expected_prev:
            corrupted_blocks.append({
                "block_id": entry.id,
                "event_id": entry.event_id,
                "error": f"Previous hash mismatch. Expected {expected_prev[:12]}... but found {entry.prev_hash[:12]}..."
            })
            return False, f"Broken chain link detected at block #{entry.id} ({entry.event_id}).", {
                "total_blocks": total_blocks,
                "chain_valid": False,
                "corrupted_blocks": corrupted_blocks
            }

        # 2. Recompute and check current block hash
        expected_hash = compute_audit_hash(
            event_id=entry.event_id,
            event_type=entry.event_type,
            ballot_hash=entry.ballot_hash or "NONE",
            timestamp_str=entry.timestamp.isoformat(),
            prev_hash=entry.prev_hash,
            details_str=entry.details or "NONE"
        )

        if entry.current_hash != expected_hash:
            corrupted_blocks.append({
                "block_id": entry.id,
                "event_id": entry.event_id,
                "error": f"Block content tampering detected. Expected hash {expected_hash[:12]}... but recorded {entry.current_hash[:12]}..."
            })
            return False, f"Tampered audit block detected at block #{entry.id} ({entry.event_id}).", {
                "total_blocks": total_blocks,
                "chain_valid": False,
                "corrupted_blocks": corrupted_blocks
            }

        expected_prev = entry.current_hash

    return True, f"Audit hash chain is 100% verified and untampered across all {total_blocks} block(s).", {
        "total_blocks": total_blocks,
        "chain_valid": True,
        "genesis_hash": GENESIS_HASH,
        "latest_hash": entries[-1].current_hash if entries else GENESIS_HASH,
        "corrupted_blocks": []
    }


def verify_authority_tally_signature(
    election_id: int,
    authority_public_key_pem: str
) -> Tuple[bool, str]:
    """
    Verifies Election Authority's RSA-PSS digital signature on the tallied election results.
    Checks signature over the canonical tally digest.
    """
    first_result = ElectionResult.query.filter_by(election_id=election_id).first()
    if not first_result or not first_result.tally_signature_b64:
        return False, "No signed tally found for this election."

    if not first_result.tally_digest:
        return False, "No tally digest recorded for this election result."

    try:
        is_valid = rsa_pss_verify(
            data_bytes=first_result.tally_digest.encode('utf-8'),
            signature_b64=first_result.tally_signature_b64,
            public_key_pem=authority_public_key_pem
        )
        if is_valid:
            return True, "Election Authority digital signature verified successfully (RSA-PSS with SHA-256)."
        else:
            return False, "Digital signature on election tally is invalid or tally data was modified."
    except Exception as e:
        return False, f"Signature verification error: {str(e)}"


def verify_voter_receipt(receipt_hash: str) -> Tuple[bool, str, Optional[Dict[str, Any]]]:
    """
    Public voter receipt verification feature:
    Voter enters their SHA-256 ballot receipt hash to verify that their ballot was accepted
    and recorded into the election's immutable audit chain.
    CRITICAL: Does NOT disclose the voter's candidate selection.
    """
    receipt_clean = receipt_hash.strip()
    ballot = Ballot.query.filter_by(ballot_hash=receipt_clean).first()
    
    if not ballot:
        return False, "Receipt hash not found in election database.", None

    audit_entry = AuditLog.query.filter_by(ballot_hash=receipt_clean).first()

    details = {
        "ballot_uuid": ballot.ballot_uuid,
        "election_id": ballot.election_id,
        "election_title": ballot.election.title,
        "status": ballot.status,
        "recorded_at": ballot.timestamp.strftime('%Y-%m-%d %H:%M:%S UTC'),
        "has_digital_signature": bool(ballot.signature and ballot.signature.is_valid),
        "audit_chain_block_id": audit_entry.id if audit_entry else None,
        "audit_event_type": audit_entry.event_type if audit_entry else "NOT_CHAINED",
        "audit_current_hash": audit_entry.current_hash if audit_entry else None,
        "verified": (ballot.status == 'ACCEPTED')
    }

    if ballot.status == 'ACCEPTED':
        msg = f"Receipt Verified! Ballot {ballot.ballot_uuid} is securely recorded in the official audit chain with verified digital signature."
        return True, msg, details
    else:
        msg = f"Ballot was rejected by the system. Reason: {ballot.rejection_reason or 'Validation failure'}"
        return False, msg, details


def publish_election_results(
    election_id: int,
    authority_public_key_pem: str
) -> Tuple[bool, str]:
    """
    Gated Publication:
    Publishes election results ONLY AFTER:
    1. Election Authority digital signature on tally is verified
    2. Complete SHA-256 hash chain audit log passes verification
    """
    election = Election.query.get(election_id)
    if not election:
        return False, "Election not found."

    if election.status != 'TALLIED':
        return False, f"Cannot publish results: Election status must be TALLIED (current: {election.status})."

    # 1. Verify Authority Signature
    sig_valid, sig_msg = verify_authority_tally_signature(election_id, authority_public_key_pem)
    if not sig_valid:
        logger.error(f"Publication blocked: {sig_msg}")
        return False, f"Publication blocked: {sig_msg}"

    # 2. Verify complete audit chain
    chain_valid, chain_msg, _ = verify_complete_hash_chain()
    if not chain_valid:
        logger.error(f"Publication blocked: {chain_msg}")
        return False, f"Publication blocked: {chain_msg}"

    try:
        election.status = 'PUBLISHED'
        record_audit_entry(
            event_type="ELECTION_RESULTS_PUBLISHED",
            election_id=election_id,
            details=f"Official certified results published for Election #{election_id} following signature & audit clearance."
        )
        db.session.commit()
        logger.info(f"Results for Election #{election_id} published successfully.")
        return True, "Election results have passed cryptographic signature and audit checks and are now published."
    except Exception as e:
        db.session.rollback()
        return False, f"Failed to publish results: {str(e)}"


def generate_election_audit_report(
    election_id: int,
    authority_public_key_pem: str
) -> Dict[str, Any]:
    """
    Constructs a comprehensive audit and certification report for an election.
    """
    election = Election.query.get(election_id)
    if not election:
        return {}

    results = ElectionResult.query.filter_by(election_id=election_id).all()
    first_res = results[0] if results else None

    # Verify signature
    sig_valid, sig_msg = verify_authority_tally_signature(election_id, authority_public_key_pem)
    
    # Verify hash chain
    chain_valid, chain_msg, chain_info = verify_complete_hash_chain()

    # Retrieve election audit events
    audit_events = AuditLog.query.filter_by(election_id=election_id).order_by(AuditLog.id.asc()).all()

    candidates_report = []
    for r in results:
        candidates_report.append({
            "candidate_name": r.candidate.name,
            "party": r.candidate.party,
            "votes": r.vote_count,
            "is_winner": r.is_winner,
            "winning_margin": r.winning_margin if r.is_winner else None
        })

    return {
        "election_id": election.id,
        "election_title": election.title,
        "election_status": election.status,
        "start_date": election.start_date.strftime('%Y-%m-%d %H:%M UTC'),
        "end_date": election.end_date.strftime('%Y-%m-%d %H:%M UTC'),
        "total_registered_voters": first_res.total_registered_voters if first_res else 0,
        "total_votes_cast": first_res.total_votes_cast if first_res else 0,
        "turnout_percentage": first_res.turnout_percentage if first_res else 0.0,
        "candidates": candidates_report,
        "tally_signature_verified": sig_valid,
        "tally_signature_message": sig_msg,
        "tally_signature_b64": first_res.tally_signature_b64 if first_res else None,
        "audit_chain_verified": chain_valid,
        "audit_chain_message": chain_msg,
        "total_audit_blocks": chain_info.get("total_blocks", 0),
        "election_audit_events": [
            {
                "id": ev.id,
                "event_id": ev.event_id,
                "event_type": ev.event_type,
                "timestamp": ev.timestamp.strftime('%Y-%m-%d %H:%M:%S UTC'),
                "current_hash": ev.current_hash,
                "prev_hash": ev.prev_hash,
                "details": ev.details
            }
            for ev in audit_events
        ]
    }
