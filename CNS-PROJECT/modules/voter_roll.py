"""
ADMIN VOTER ROLL MANAGEMENT MODULE
Handles:
1. Manual eligible voter addition with full duplicate and eligibility checks
2. CSV batch upload with row-by-row validation, error reporting, and duplicate prevention
3. Previewing CSV voter records before importing with a confirmation step
4. Atomic database transactions to prevent partial or corrupted imports
5. Search and filtering by Voter ID, Name, Email, and Registration Status
6. Activation and Deactivation of voter eligibility
7. Downloadable pre-formatted sample CSV template
"""

import csv
import io
import re
from datetime import datetime, date
from typing import Tuple, Dict, Any, List, Optional
from werkzeug.utils import secure_filename

from models import db, EligibleVoter, Voter
from utils.validators import (
    validate_voter_id,
    validate_email,
    validate_phone,
    validate_dob_age
)
from utils.helpers import logger
from modules.result_audit import record_audit_entry


def add_eligible_voter_manual(form_data: Dict[str, Any]) -> Tuple[bool, str, Optional[EligibleVoter]]:
    """
    Manually add an eligible voter to the pre-approved electoral roll.
    Prevents duplicate voter IDs in the roll.
    """
    voter_id = form_data.get('voter_id', '').strip().upper()
    full_name = form_data.get('full_name', '').strip()
    dob_str = form_data.get('dob', '') or form_data.get('date_of_birth', '')
    dob_str = dob_str.strip()
    email = form_data.get('email', '').strip().lower()
    phone = form_data.get('phone', '').strip()

    # 1. Validation
    valid, msg = validate_voter_id(voter_id)
    if not valid:
        return False, msg, None

    if not full_name or len(full_name) < 2:
        return False, "Full legal name is required (at least 2 characters).", None

    valid, msg = validate_dob_age(dob_str, min_age=18)
    if not valid:
        return False, msg, None
    try:
        dob = datetime.strptime(dob_str, '%Y-%m-%d').date()
    except ValueError:
        return False, "Date of birth must be in YYYY-MM-DD format.", None

    valid, msg = validate_email(email)
    if not valid:
        return False, msg, None

    valid, msg = validate_phone(phone)
    if not valid:
        return False, msg, None

    # 2. Prevent duplicate voter ID and email in the roll
    if EligibleVoter.query.filter_by(voter_id=voter_id).first():
        return False, f"Voter ID '{voter_id}' already exists in the official electoral roll.", None

    if EligibleVoter.query.filter_by(email=email).first():
        return False, f"An eligible voter with email '{email}' already exists in the roll.", None

    try:
        ev = EligibleVoter(
            voter_id=voter_id,
            full_name=full_name,
            dob=dob,
            email=email,
            phone=phone,
            is_eligible=True,
            is_active=True,
            is_registered=False,
            status='NOT REGISTERED'
        )
        db.session.add(ev)
        db.session.flush()

        record_audit_entry(
            event_type="ELIGIBLE_VOTER_ADDED",
            details=f"Voter {voter_id} ({full_name}) manually enrolled onto pre-approved electoral roll."
        )
        db.session.commit()
        logger.info(f"Eligible voter {voter_id} added manually to official roll.")
        return True, f"Voter {voter_id} ({full_name}) successfully added to official roll.", ev

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error adding eligible voter {voter_id}: {str(e)}")
        return False, f"Failed to add voter: {str(e)}", None


def parse_flexible_date(date_str: str) -> Optional[date]:
    """Tries standard YYYY-MM-DD format first, then common date formats."""
    date_str = date_str.strip()
    formats = ['%Y-%m-%d', '%d/%m/%Y', '%m/%d/%Y', '%d-%m-%Y', '%Y/%m/%d']
    for fmt in formats:
        try:
            return datetime.strptime(date_str, fmt).date()
        except ValueError:
            continue
    return None


def parse_and_validate_voters_csv(file_stream) -> Dict[str, Any]:
    """
    Parses and thoroughly validates a CSV upload of pre-approved voters.
    Checks:
    - Missing required columns (voter_id, full_name, date_of_birth, email, phone)
    - Empty fields
    - Invalid email addresses
    - Date of birth format YYYY-MM-DD and minimum age (>= 18)
    - Duplicate voter IDs inside the same CSV
    - Duplicate voter IDs already in the database
    - Duplicate emails inside the same CSV and in database
    Returns detailed summary with both valid records and invalid records (with line numbers & reasons).
    """
    try:
        if isinstance(file_stream, str):
            text_content = file_stream
        elif isinstance(file_stream, bytes):
            try:
                text_content = file_stream.decode('utf-8-sig')
            except UnicodeDecodeError:
                text_content = file_stream.decode('latin-1')
        elif hasattr(file_stream, 'read'):
            content = file_stream.read()
            if isinstance(content, bytes):
                try:
                    text_content = content.decode('utf-8-sig')
                except UnicodeDecodeError:
                    text_content = content.decode('latin-1')
            else:
                text_content = str(content)
        else:
            text_content = str(file_stream)

        if not text_content.strip():
            return {
                "success": False,
                "message": "Uploaded CSV file is completely empty.",
                "total_rows": 0,
                "valid_count": 0,
                "error_count": 0,
                "valid_records": [],
                "invalid_records": []
            }

        csv_file = io.StringIO(text_content)
        reader = csv.reader(csv_file)

        header_row = next(reader, None)
        if not header_row:
            return {
                "success": False,
                "message": "CSV file does not contain a header row.",
                "total_rows": 0,
                "valid_count": 0,
                "error_count": 0,
                "valid_records": [],
                "invalid_records": []
            }

        # Normalize header indices
        header_map = {}
        for idx, col in enumerate(header_row):
            cleaned = col.strip().lower().replace('_', '').replace(' ', '')
            if cleaned in ('voterid', 'id', 'voteridentification'):
                header_map['voter_id'] = idx
            elif cleaned in ('fullname', 'name', 'votername'):
                header_map['full_name'] = idx
            elif cleaned in ('dateofbirth', 'dob', 'birthdate'):
                header_map['dob'] = idx
            elif cleaned in ('email', 'emailaddress', 'mail'):
                header_map['email'] = idx
            elif cleaned in ('phone', 'phonenumber', 'mobile', 'contact'):
                header_map['phone'] = idx

        required_keys = ['voter_id', 'full_name', 'dob', 'email', 'phone']
        missing_keys = [k for k in required_keys if k not in header_map]
        if missing_keys:
            display_missing = [k if k != 'dob' else 'date_of_birth' for k in missing_keys]
            return {
                "success": False,
                "message": f"CSV is missing required columns: {', '.join(display_missing)}. Required: voter_id, full_name, date_of_birth, email, phone.",
                "total_rows": 0,
                "valid_count": 0,
                "error_count": 0,
                "valid_records": [],
                "invalid_records": []
            }

        total_rows = 0
        valid_records: List[Dict[str, Any]] = []
        invalid_records: List[Dict[str, Any]] = []

        seen_voter_ids_in_batch = set()
        seen_emails_in_batch = set()

        # Pre-cache existing IDs and emails to optimize lookups
        existing_voter_ids = set(r[0] for r in db.session.query(EligibleVoter.voter_id).all())
        existing_emails = set(r[0].lower() for r in db.session.query(EligibleVoter.email).all())

        for row_num, row in enumerate(reader, start=2):
            if not row or all(c.strip() == '' for c in row):
                continue  # Skip blank lines

            total_rows += 1
            row_errors = []

            # Check column count
            max_idx = max(header_map.values())
            if len(row) <= max_idx:
                invalid_records.append({
                    "row": row_num,
                    "voter_id": "MALFORMED",
                    "full_name": "N/A",
                    "error": "Malformed row: Insufficient number of columns."
                })
                continue

            raw_voter_id = row[header_map['voter_id']].strip().upper()
            raw_name = row[header_map['full_name']].strip()
            raw_dob = row[header_map['dob']].strip()
            raw_email = row[header_map['email']].strip().lower()
            raw_phone = row[header_map['phone']].strip()

            # 1. Empty field checks
            if not raw_voter_id:
                row_errors.append("Voter ID is empty")
            if not raw_name:
                row_errors.append("Full name is empty")
            if not raw_dob:
                row_errors.append("Date of birth is empty")
            if not raw_email:
                row_errors.append("Email is empty")
            if not raw_phone:
                row_errors.append("Phone is empty")

            # 2. Validate Voter ID
            if raw_voter_id:
                valid_vid, vid_msg = validate_voter_id(raw_voter_id)
                if not valid_vid:
                    row_errors.append(vid_msg)
                elif raw_voter_id in seen_voter_ids_in_batch:
                    row_errors.append(f"Duplicate Voter ID '{raw_voter_id}' repeated inside this CSV file.")
                elif raw_voter_id in existing_voter_ids:
                    row_errors.append(f"Voter ID '{raw_voter_id}' already exists in the official electoral roll database.")

            # 3. Validate Name
            if raw_name and len(raw_name) < 2:
                row_errors.append("Full name must contain at least 2 characters.")

            # 4. Validate Date of Birth (YYYY-MM-DD)
            parsed_dob = None
            if raw_dob:
                parsed_dob = parse_flexible_date(raw_dob)
                if not parsed_dob:
                    row_errors.append(f"Invalid date format '{raw_dob}'. Must be YYYY-MM-DD.")
                else:
                    valid_age, age_msg = validate_dob_age(parsed_dob, min_age=18)
                    if not valid_age:
                        row_errors.append(age_msg)

            # 5. Validate Email
            if raw_email:
                valid_em, em_msg = validate_email(raw_email)
                if not valid_em:
                    row_errors.append(em_msg)
                elif raw_email in seen_emails_in_batch:
                    row_errors.append(f"Duplicate email '{raw_email}' repeated in this CSV.")
                elif raw_email in existing_emails:
                    row_errors.append(f"Email '{raw_email}' already enrolled in official roll.")

            # 6. Validate Phone
            if raw_phone:
                valid_ph, ph_msg = validate_phone(raw_phone)
                if not valid_ph:
                    row_errors.append(ph_msg)

            if row_errors:
                err_text = "; ".join(row_errors)
                invalid_records.append({
                    "row": row_num,
                    "voter_id": raw_voter_id or "MISSING",
                    "full_name": raw_name or "MISSING",
                    "raw_data": f"{raw_voter_id}, {raw_name}, {raw_dob}, {raw_email}, {raw_phone}",
                    "error": err_text,
                    "reason": err_text
                })
            else:
                seen_voter_ids_in_batch.add(raw_voter_id)
                seen_emails_in_batch.add(raw_email)
                valid_records.append({
                    "row": row_num,
                    "voter_id": raw_voter_id,
                    "full_name": raw_name,
                    "dob": parsed_dob.strftime('%Y-%m-%d') if parsed_dob else raw_dob,
                    "email": raw_email,
                    "phone": raw_phone
                })

        return {
            "success": True,
            "message": f"CSV Validation Complete: {len(valid_records)} valid, {len(invalid_records)} rejected.",
            "total_rows": total_rows,
            "valid_count": len(valid_records),
            "error_count": len(invalid_records),
            "valid_records": valid_records,
            "invalid_records": invalid_records
        }

    except Exception as e:
        logger.error(f"Error parsing CSV: {str(e)}")
        return {
            "success": False,
            "message": f"Failed to parse CSV file: {str(e)}",
            "total_rows": 0,
            "valid_count": 0,
            "error_count": 1,
            "valid_records": [],
            "invalid_records": [{"row": 0, "voter_id": "FILE", "full_name": "N/A", "error": str(e)}]
        }


def commit_staged_eligible_voters(valid_records: List[Dict[str, Any]]) -> Tuple[bool, str, int]:
    """
    Commits validated voter records to the database within an atomic transaction.
    Prevents partial or inconsistent imports.
    """
    if not valid_records:
        return False, "No valid voter records to import.", 0

    try:
        imported_count = 0
        new_objects = []

        for r in valid_records:
            vid = r['voter_id'].strip().upper()
            # Double check database uniqueness before insertion
            if EligibleVoter.query.filter_by(voter_id=vid).first():
                continue

            dob = datetime.strptime(r['dob'], '%Y-%m-%d').date()
            ev = EligibleVoter(
                voter_id=vid,
                full_name=r['full_name'].strip(),
                dob=dob,
                email=r['email'].strip().lower(),
                phone=r['phone'].strip(),
                is_eligible=True,
                is_active=True,
                is_registered=False,
                status='NOT REGISTERED'
            )
            new_objects.append(ev)
            imported_count += 1

        if new_objects:
            db.session.add_all(new_objects)
            db.session.flush()

            record_audit_entry(
                event_type="BATCH_VOTER_ROLL_IMPORTED",
                details=f"CSV import confirmed: Enrolled {imported_count} voters into official electoral roll."
            )
            db.session.commit()
            logger.info(f"Successfully committed {imported_count} pre-approved voters to electoral roll.")

        return True, f"Successfully committed {imported_count} eligible voter(s) into official electoral roll.", imported_count

    except Exception as e:
        db.session.rollback()
        logger.error(f"Transaction failed during voter roll import: {str(e)}")
        return False, f"Database transaction failed: {str(e)}", 0


def import_eligible_voters_csv(file_stream) -> Dict[str, Any]:
    """
    Combined parse, validate, and immediate commit helper.
    Maintains compatibility with test suites and batch CLI operations.
    """
    res = parse_and_validate_voters_csv(file_stream)
    if not res['success']:
        return {
            "success": False,
            "message": res['message'],
            "total_rows": res['total_rows'],
            "imported_count": 0,
            "error_count": res['error_count'],
            "errors": res.get('invalid_records', [])
        }

    imported_count = 0
    if res['valid_records']:
        ok, msg, count = commit_staged_eligible_voters(res['valid_records'])
        if ok:
            imported_count = count

    return {
        "success": True,
        "message": f"CSV Processing Completed: {imported_count} imported, {res['error_count']} row error(s).",
        "total_rows": res['total_rows'],
        "imported_count": imported_count,
        "error_count": res['error_count'],
        "errors": res.get('invalid_records', [])
    }


def toggle_voter_eligibility(
    eligible_id: int,
    activate: bool,
    reason: Optional[str] = None
) -> Tuple[bool, str]:
    """
    Allows admin to activate or deactivate voter eligibility.
    If deactivated: voter cannot register, cannot verify OTP, and cannot vote.
    """
    ev = EligibleVoter.query.get(eligible_id)
    if not ev:
        return False, "Eligible voter record not found."

    old_status = ev.status
    ev.is_active = activate
    ev.is_eligible = activate

    if not activate:
        ev.status = 'DEACTIVATED'
        ev.deactivation_reason = reason or "Deactivated by Election Authority."
        # Update linked Voter account if already registered
        linked_voter = Voter.query.filter_by(voter_id=ev.voter_id).first()
        if linked_voter:
            linked_voter.registration_status = 'DEACTIVATED'
            linked_voter.is_approved = False
            linked_voter.rejection_reason = ev.deactivation_reason
        action_msg = f"Voter {ev.voter_id} eligibility DEACTIVATED."
    else:
        # Reactivate
        ev.deactivation_reason = None
        if ev.is_registered:
            ev.status = 'VERIFIED'
        else:
            ev.status = 'NOT REGISTERED'

        linked_voter = Voter.query.filter_by(voter_id=ev.voter_id).first()
        if linked_voter:
            linked_voter.registration_status = 'VERIFIED' if linked_voter.is_verified else 'PENDING VERIFICATION'
            linked_voter.is_approved = True
            linked_voter.rejection_reason = None
        action_msg = f"Voter {ev.voter_id} eligibility ACTIVATED."

    record_audit_entry(
        event_type="VOTER_ELIGIBILITY_TOGGLED",
        details=f"Electoral roll #{ev.id} ({ev.voter_id}): Active status set to {activate} (Status: {old_status} -> {ev.status})."
    )
    db.session.commit()
    logger.info(action_msg)
    return True, action_msg


def search_and_filter_roster(
    search_query: Optional[str] = None,
    status_filter: Optional[str] = None,
    active_filter: Optional[str] = None
) -> List[EligibleVoter]:
    """
    Searches eligible voters by Voter ID, Name, or Email,
    with filtering by registration status and active state.
    """
    query = EligibleVoter.query

    if search_query:
        clean_q = search_query.strip()
        query = query.filter(
            (EligibleVoter.voter_id.ilike(f"%{clean_q}%")) |
            (EligibleVoter.full_name.ilike(f"%{clean_q}%")) |
            (EligibleVoter.email.ilike(f"%{clean_q}%"))
        )

    if status_filter and status_filter.upper() != 'ALL':
        query = query.filter(EligibleVoter.status == status_filter.upper())

    if active_filter:
        if active_filter.lower() == 'active':
            query = query.filter(EligibleVoter.is_active == True)
        elif active_filter.lower() == 'deactivated':
            query = query.filter(EligibleVoter.is_active == False)

    return query.order_by(EligibleVoter.created_at.desc()).all()


def generate_sample_csv_template() -> str:
    """
    Generates downloadable sample CSV template for admin electoral roll import.
    Uses exact required headers and demonstration records.
    """
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["voter_id", "full_name", "date_of_birth", "email", "phone"])
    writer.writerow(["VOTER1001", "Rahul Kumar", "2003-05-15", "rahul@gmail.com", "9876543210"])
    writer.writerow(["VOTER1002", "Priya Sharma", "2002-08-12", "priya@gmail.com", "9876543211"])
    writer.writerow(["VOTER1003", "Arun Kumar", "2003-02-20", "arun@gmail.com", "9876543212"])
    return output.getvalue()
