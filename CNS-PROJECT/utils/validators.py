"""
Input validation utilities for voter registration, election management, and voting.
"""

import re
from datetime import datetime, date
from typing import Tuple, Optional

# Regular expressions for validation
VOTER_ID_REGEX = re.compile(r'^[A-Z0-9_-]{5,20}$')
EMAIL_REGEX = re.compile(r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$')
PHONE_REGEX = re.compile(r'^\+?[0-9]{10,15}$')

def validate_voter_id(voter_id: str) -> Tuple[bool, Optional[str]]:
    if not voter_id:
        return False, "Voter ID is required."
    cleaned = voter_id.strip().upper()
    if not VOTER_ID_REGEX.match(cleaned):
        return False, "Voter ID must be 5-20 alphanumeric characters."
    return True, None

def validate_email(email: str) -> Tuple[bool, Optional[str]]:
    if not email:
        return False, "Email address is required."
    cleaned = email.strip()
    if not EMAIL_REGEX.match(cleaned):
        return False, "Invalid email address format."
    return True, None

def validate_phone(phone: str) -> Tuple[bool, Optional[str]]:
    if not phone:
        return False, "Phone number is required."
    cleaned = phone.strip()
    if not PHONE_REGEX.match(cleaned):
        return False, "Phone number must contain 10-15 digits."
    return True, None

def validate_password_strength(password: str) -> Tuple[bool, Optional[str]]:
    if not password or len(password) < 8:
        return False, "Password must be at least 8 characters long."
    if not re.search(r'[A-Z]', password):
        return False, "Password must include at least one uppercase letter."
    if not re.search(r'[a-z]', password):
        return False, "Password must include at least one lowercase letter."
    if not re.search(r'[0-9]', password):
        return False, "Password must include at least one number."
    if not re.search(r'[@$!%*?&#^()_\-+=\[\]{}|\\:;\'",.<>\/?]', password):
        return False, "Password must include at least one special character."
    return True, None

def validate_dob_age(dob_val: str or date, min_age: int = 18) -> Tuple[bool, Optional[str]]:
    if not dob_val:
        return False, "Date of birth is required."
    if isinstance(dob_val, str):
        try:
            birth_date = datetime.strptime(dob_val.strip(), '%Y-%m-%d').date()
        except ValueError:
            return False, "Date of birth must be in YYYY-MM-DD format."
    else:
        birth_date = dob_val
        
    today = date.today()
    age = today.year - birth_date.year - ((today.month, today.day) < (birth_date.month, birth_date.day))
    if age < min_age:
        return False, f"Voter must be at least {min_age} years old to register."
    if age > 120:
        return False, "Invalid date of birth."
    return True, None
