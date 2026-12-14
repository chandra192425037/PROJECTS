"""
MODULE 4: VOTE COUNTING AND RESULT ANALYSIS
Performs post-closure ballot decryption using Authority private key,
re-verifies voter digital signatures, tallies candidate votes,
computes winner, margin, turnout, and digitally signs final tally with RSA-PSS.
"""

import json
from datetime import datetime
from typing import Tuple, Dict, Any, Optional

from models import db, Election, Candidate, Ballot, BallotSignature, ElectionResult, Voter, VoterKey
from utils.crypto_utils import (
    rsa_decrypt,
    rsa_pss_verify,
    rsa_pss_sign,
    compute_sha256
)
from utils.helpers import logger


def count_election_votes(
    election_id: int,
    authority_private_key_pem: str
) -> Tuple[bool, str, Optional[Dict[str, Any]]]:
    """
    Executes Module 4 counting workflow:
    1. Verifies election status is CLOSED
    2. Retrieves accepted encrypted ballots
    3. Re-verifies each ballot's digital signature for tamper-evidence
    4. Decrypts ballots using Authority private key (RSA-OAEP)
    5. Validates candidate IDs and ballot structures
    6. Aggregates candidate-wise votes, calculates winner, margin, turnout
    7. Signs final tally digest using Authority private key with RSA-PSS
    8. Records ElectionResult rows and transitions status to TALLIED
    Returns (success, message, tally_summary).
    """
    from modules.result_audit import record_audit_entry

    election = Election.query.get(election_id)
    if not election:
        return False, "Election not found.", None

    if election.status not in ('CLOSED', 'TALLIED', 'PUBLISHED'):
        return False, f"Counting rejected: Election must be in CLOSED status before counting (current: {election.status}).", None

    candidates = Candidate.query.filter_by(election_id=election_id).all()
    if not candidates:
        return False, "No candidates found for this election.", None
        
    candidate_map = {c.id: c for c in candidates}
    tally = {c.id: 0 for c in candidates}

    # Retrieve all accepted ballots
    accepted_ballots = Ballot.query.filter_by(election_id=election_id, status='ACCEPTED').all()
    total_votes_cast = len(accepted_ballots)
    
    # Calculate registered voters (all verified voters eligible in system)
    total_registered = Voter.query.filter_by(is_approved=True, is_verified=True).count()
    if total_registered == 0:
        total_registered = max(1, total_votes_cast)

    decrypted_valid_count = 0
    corrupted_ballots_count = 0

    logger.info(f"Initiating decryption and tallying for Election #{election_id} ({total_votes_cast} ballots)...")

    for ballot in accepted_ballots:
        try:
            # 1. Re-verify digital signature before decryption
            voter_key = VoterKey.query.filter_by(voter_id=ballot.voter_id).first()
            sig_record = BallotSignature.query.filter_by(ballot_id=ballot.id).first()
            
            if not voter_key or not sig_record:
                logger.error(f"Missing cryptographic credentials for ballot {ballot.ballot_uuid}")
                corrupted_ballots_count += 1
                continue

            digest_data = f"{ballot.ballot_uuid}|{ballot.encrypted_ballot}".encode('utf-8')
            digest = compute_sha256(digest_data).encode('utf-8')
            
            if not rsa_pss_verify(digest, sig_record.signature_b64, voter_key.public_key_pem):
                logger.error(f"Signature verification failed during counting for ballot {ballot.ballot_uuid}!")
                corrupted_ballots_count += 1
                continue

            # 2. Decrypt ballot using Election Authority RSA private key
            decrypted_bytes = rsa_decrypt(ballot.encrypted_ballot, authority_private_key_pem)
            payload = json.loads(decrypted_bytes.decode('utf-8'))

            # 3. Validate ballot structure and candidate eligibility
            cid = payload.get('cid')
            bid = payload.get('bid')

            if bid != ballot.ballot_uuid or cid not in candidate_map:
                logger.warning(f"Decrypted ballot {ballot.ballot_uuid} has invalid candidate #{cid}")
                corrupted_ballots_count += 1
                continue

            # 4. Count vote
            tally[cid] += 1
            decrypted_valid_count += 1

        except Exception as e:
            logger.error(f"Failed to decrypt/count ballot {ballot.ballot_uuid}: {str(e)}")
            corrupted_ballots_count += 1

    # Calculate statistics
    turnout = round((total_votes_cast / total_registered) * 100, 2) if total_registered > 0 else 0.0

    # Sort candidates by vote count
    sorted_candidates = sorted(tally.items(), key=lambda x: x[1], reverse=True)
    winner_cid = sorted_candidates[0][0] if sorted_candidates else None
    highest_votes = sorted_candidates[0][1] if sorted_candidates else 0
    runner_up_votes = sorted_candidates[1][1] if len(sorted_candidates) > 1 else 0
    winning_margin = highest_votes - runner_up_votes if len(sorted_candidates) > 1 else highest_votes

    # 5. Build structured tally string for Authority RSA-PSS digital signature
    tally_data = {
        "election_id": election_id,
        "total_registered": total_registered,
        "total_votes_cast": total_votes_cast,
        "valid_decrypted_votes": decrypted_valid_count,
        "corrupted_ballots": corrupted_ballots_count,
        "turnout_percentage": turnout,
        "candidate_tally": tally,
        "winner_id": winner_cid,
        "winning_margin": winning_margin,
        "tallied_at": datetime.utcnow().isoformat()
    }
    
    tally_json = json.dumps(tally_data, sort_keys=True, separators=(',', ':'))
    tally_digest = compute_sha256(tally_json)
    
    # 6. Sign final tally digest with Authority Private Key (RSA-PSS with SHA-256)
    authority_signature_b64 = rsa_pss_sign(tally_digest.encode('utf-8'), authority_private_key_pem)

    # 7. Persist ElectionResult records
    try:
        # Clear any prior unfinalized results
        ElectionResult.query.filter_by(election_id=election_id).delete()

        for cid, votes in tally.items():
            result_row = ElectionResult(
                election_id=election_id,
                candidate_id=cid,
                vote_count=votes,
                is_winner=(cid == winner_cid and highest_votes > 0),
                winning_margin=winning_margin if cid == winner_cid else 0,
                turnout_percentage=turnout,
                total_votes_cast=total_votes_cast,
                total_registered_voters=total_registered,
                total_rejected_ballots=corrupted_ballots_count,
                tally_signature_b64=authority_signature_b64,
                tally_digest=tally_digest,
                published_at=datetime.utcnow()
            )
            db.session.add(result_row)

        election.status = 'TALLIED'
        
        # Log to immutable audit chain
        record_audit_entry(
            event_type="ELECTION_TALLIED_AND_SIGNED",
            election_id=election_id,
            ballot_hash=tally_digest,
            details=f"Election #{election_id} tallied. Winner: Candidate #{winner_cid} ({highest_votes} votes). Authority signature attached."
        )

        db.session.commit()
        logger.info(f"Election #{election_id} successfully tallied and signed. Digest: {tally_digest}")

        tally_summary = {
            "election_id": election_id,
            "total_registered": total_registered,
            "total_votes_cast": total_votes_cast,
            "valid_decrypted": decrypted_valid_count,
            "corrupted_ballots": corrupted_ballots_count,
            "turnout_percentage": turnout,
            "winner_candidate_id": winner_cid,
            "winner_candidate_name": candidate_map[winner_cid].name if winner_cid else "None",
            "winning_margin": winning_margin,
            "candidate_results": [
                {
                    "candidate_id": cid,
                    "name": candidate_map[cid].name,
                    "party": candidate_map[cid].party,
                    "votes": votes,
                    "percentage": round((votes / decrypted_valid_count * 100), 2) if decrypted_valid_count > 0 else 0
                }
                for cid, votes in sorted_candidates
            ],
            "tally_digest": tally_digest,
            "tally_signature_b64": authority_signature_b64
        }

        return True, "Election votes counted, analyzed, and digitally signed successfully.", tally_summary

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error persisting election results: {str(e)}")
        return False, f"Failed to save tallied election results: {str(e)}", None
