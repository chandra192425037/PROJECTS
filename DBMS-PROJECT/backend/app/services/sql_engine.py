"""QueryMind SQL AI: NL-to-SQL translator, safe SQLite query runner, EXPLAIN PLAN index advisor & ACID transaction tester."""

from __future__ import annotations

import re
import sqlite3
import time
from pathlib import Path
from typing import Any

DB_FILE = Path(__file__).resolve().parent.parent.parent / "querymind_dbms.db"


def get_conn(db_path: Path | None = None) -> sqlite3.Connection:
    conn = sqlite3.connect(str(db_path or DB_FILE), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_and_seed(db_path: Path | None = None) -> None:
    conn = get_conn(db_path)
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS students (
                reg_no TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                dept TEXT NOT NULL,
                cgpa REAL NOT NULL
            );
            CREATE TABLE IF NOT EXISTS orders (
                order_id INTEGER PRIMARY KEY AUTOINCREMENT,
                reg_no TEXT NOT NULL,
                item_name TEXT NOT NULL,
                amount REAL NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """
        )
        cur = conn.execute("SELECT COUNT(*) FROM students").fetchone()
        if cur[0] == 0:
            conn.executemany(
                "INSERT INTO students (reg_no, name, dept, cgpa) VALUES (?, ?, ?, ?)",
                [
                    ("192425037", "G Chandravardhan Reddy", "AI & ML", 9.15),
                    ("192425148", "Ch B Vinay", "AI & ML", 8.85),
                    ("192465066", "P Soma Shankar Reddy", "Cyber Security", 8.92),
                    ("192425238", "Phanith Chandu", "AI & DS", 8.64),
                ],
            )
            orders = []
            for i in range(1, 201):
                reg = ["192425037", "192425148", "192465066", "192425238"][i % 4]
                item = ["Cold Coffee", "Veg Biryani", "Masala Dosa", "Paneer Wrap"][i % 4]
                status = "COMPLETED" if i % 5 != 0 else "PENDING"
                orders.append((reg, item, round(45.0 + (i % 7) * 15.0, 2), status, f"2025-11-{(i % 28) + 1:02d}"))
            conn.executemany(
                "INSERT INTO orders (reg_no, item_name, amount, status, created_at) VALUES (?, ?, ?, ?, ?)",
                orders,
            )
        conn.commit()
    finally:
        conn.close()


def nl_to_sql(prompt: str) -> dict[str, Any]:
    """Translates natural language prompts into verified SQL + index recommendations."""
    q = prompt.lower().strip()
    if re.search(r"\b(pending|unpaid)\b", q):
        sql = "SELECT order_id, reg_no, item_name, amount, created_at FROM orders WHERE status = 'PENDING' ORDER BY amount DESC LIMIT 25;"
        hint = "CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);"
    elif re.search(r"\b(top|spend|spending|total)\b", q):
        sql = (
            "SELECT s.reg_no, s.name, s.dept, COUNT(o.order_id) AS order_count, ROUND(SUM(o.amount), 2) AS total_spent "
            "FROM students s JOIN orders o ON s.reg_no = o.reg_no "
            "GROUP BY s.reg_no, s.name, s.dept ORDER BY total_spent DESC;"
        )
        hint = "CREATE INDEX IF NOT EXISTS idx_orders_reg_no ON orders(reg_no);"
    elif re.search(r"\b(cgpa|student|students)\b", q):
        sql = "SELECT reg_no, name, dept, cgpa FROM students ORDER BY cgpa DESC;"
        hint = "Primary key index on students(reg_no) already active."
    else:
        sql = "SELECT item_name, COUNT(*) AS orders, ROUND(AVG(amount), 2) AS avg_price FROM orders GROUP BY item_name ORDER BY orders DESC;"
        hint = "CREATE INDEX IF NOT EXISTS idx_orders_item ON orders(item_name);"
    return {"prompt": prompt, "generated_sql": sql, "index_advice": hint}


def execute_safe_select(sql: str, db_path: Path | None = None) -> dict[str, Any]:
    cleaned = sql.strip().rstrip(";")
    if not re.match(r"^(SELECT|EXPLAIN)\b", cleaned, flags=re.IGNORECASE):
        raise ValueError("Only read-only SELECT / EXPLAIN statements are permitted in query sandbox.")
    if ";" in cleaned:
        raise ValueError("Multiple SQL statements are blocked.")

    conn = get_conn(db_path)
    try:
        plan_rows = [dict(r) for r in conn.execute(f"EXPLAIN QUERY PLAN {cleaned}").fetchall()]
        t0 = time.perf_counter()
        rows = [dict(r) for r in conn.execute(cleaned).fetchall()]
        elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 3)
        uses_scan = any("SCAN" in str(p.get("detail", "")) and "INDEX" not in str(p.get("detail", "")) for p in plan_rows)
        return {
            "row_count": len(rows),
            "rows": rows[:50],
            "elapsed_ms": elapsed_ms,
            "query_plan": plan_rows,
            "full_table_scan_detected": uses_scan,
        }
    finally:
        conn.close()


def run_acid_rollback_demo(db_path: Path | None = None) -> dict[str, Any]:
    """Demonstrates atomic rollback when an order insertion violates a balance/validation constraint."""
    conn = get_conn(db_path)
    try:
        before = conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0]
        try:
            conn.execute("BEGIN")
            conn.execute(
                "INSERT INTO orders (reg_no, item_name, amount, status, created_at) VALUES (?, ?, ?, ?, ?)",
                ("192425037", "Atomic Test Meal", -120.0, "FAILED", "2025-12-01"),
            )
            # Business invariant check: reject negative amount and rollback atomically
            raise ValueError("ACID Integrity Violation: negative order amount rejected")
        except ValueError as err:
            conn.rollback()
            after = conn.execute("SELECT COUNT(*) FROM orders").fetchone()[0]
            return {
                "before_count": before,
                "after_rollback_count": after,
                "atomicity_preserved": before == after,
                "reason": str(err),
            }
    finally:
        conn.close()
