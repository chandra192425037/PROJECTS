"""PromptShield Compiler: Lexer -> Recursive-Descent AST -> Symbol Table -> Taint Analysis -> TAC Optimizer."""

from __future__ import annotations

import re
from typing import Any

TOKEN_SPEC = [
    ("KEYWORD", r"\b(let|taint|sanitize|eval|sink|if)\b"),
    ("NUMBER", r"\b\d+(?:\.\d+)?\b"),
    ("STRING", r'"[^"]*"'),
    ("IDENT", r"\b[A-Za-z_][A-Za-z0-9_]*\b"),
    ("OP", r"(==|!=|<=|>=|[+\-*/=<>])"),
    ("PUNCT", r"[();{}]"),
    ("WS", r"\s+"),
    ("MISMATCH", r"."),
]
TOKEN_RE = re.compile("|".join(f"(?P<{name}>{pat})" for name, pat in TOKEN_SPEC))


def lex_source(code: str) -> list[dict[str, Any]]:
    tokens = []
    for line_no, line in enumerate(code.splitlines(), start=1):
        for m in TOKEN_RE.finditer(line):
            kind = m.lastgroup
            val = m.group()
            if kind == "WS":
                continue
            if kind == "MISMATCH":
                raise SyntaxError(f"Lexical error line {line_no}: unexpected character '{val}'")
            tokens.append({"type": kind, "value": val, "line": line_no})
    return tokens


def compile_and_audit(code: str) -> dict[str, Any]:
    tokens = lex_source(code)
    symbol_table: dict[str, dict[str, Any]] = {}
    ast_nodes: list[dict[str, Any]] = []
    tac: list[str] = []
    diagnostics: list[dict[str, Any]] = []
    temp_idx = 1

    # Parse semicolon-separated statements cleanly
    stmts = [s.strip() for s in code.replace("\n", " ").split(";") if s.strip()]
    for idx, stmt in enumerate(stmts, start=1):
        # Match: let x = expr
        m_let = re.match(r"^let\s+([A-Za-z_]\w*)\s*=\s*(.+)$", stmt)
        if m_let:
            var, expr = m_let.group(1), m_let.group(2).strip()
            tainted = "user_input" in expr or "untrusted" in expr or any(
                symbol_table.get(v, {}).get("tainted", False)
                for v in re.findall(r"\b[A-Za-z_]\w*\b", expr)
            )
            if "sanitize(" in expr:
                tainted = False
            # Constant folding optimization check
            m_const = re.match(r"^(\d+)\s*([+\-*])\s*(\d+)$", expr)
            optimized_expr = expr
            if m_const:
                a, op, b = int(m_const.group(1)), m_const.group(2), int(m_const.group(3))
                folded = a + b if op == "+" else a - b if op == "-" else a * b
                optimized_expr = str(folded)
                tac.append(f"# constant-fold: {expr} -> {folded}")
            tname = f"t{temp_idx}"
            temp_idx += 1
            tac.append(f"{tname} = {optimized_expr}")
            tac.append(f"{var} = {tname}")
            symbol_table[var] = {"type": "string" if '"' in expr else "expr", "tainted": tainted, "line": idx}
            ast_nodes.append({"node": "AssignStmt", "target": var, "expr": expr, "tainted": tainted})
            continue

        # Match: sink(arg) or eval(arg)
        m_sink = re.match(r"^(eval|sink)\(([^)]+)\)$", stmt)
        if m_sink:
            fn, arg = m_sink.group(1), m_sink.group(2).strip()
            arg_vars = re.findall(r"\b[A-Za-z_]\w*\b", arg)
            is_tainted = any(symbol_table.get(v, {}).get("tainted", False) for v in arg_vars) or "user_input" in arg
            ast_nodes.append({"node": "CallSink", "callee": fn, "arg": arg, "tainted_flow": is_tainted})
            tac.append(f"CALL {fn}({arg})")
            if is_tainted:
                diagnostics.append(
                    {
                        "severity": "HIGH",
                        "rule": "TAINT_TO_SINK",
                        "message": f"Tainted data '{arg}' reaches unsafe sink '{fn}()' without sanitize().",
                    }
                )
            continue

        ast_nodes.append({"node": "RawExpr", "expr": stmt})
        tac.append(f"EVAL {stmt}")

    return {
        "token_count": len(tokens),
        "tokens": tokens[:60],
        "symbol_table": symbol_table,
        "ast": ast_nodes,
        "tac": tac,
        "diagnostics": diagnostics,
        "security_passed": len(diagnostics) == 0,
    }
