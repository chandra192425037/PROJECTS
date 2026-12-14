# Cryptographic Performance & Security Verification Report

**Project Title:** Secure Online Voting System Using Cryptography  
**Domain:** Cryptography and Network Security (CNS Capstone)  
**Evaluation Date:** 2026-11-19 08:24:32 UTC  
**Cryptographic Environment:** PyCryptodome 2048-Bit RSA, OAEP (SHA-256), PSS (SHA-256), SHA-256 Hash Chain  

---

## 1. Executive Summary

This performance benchmark measures the execution latency, algorithmic throughput, cryptographic tamper resistance, counting accuracy, and scalability of the five core modules.

| Cryptographic Operation | Algorithm & Padding | Average Latency | Algorithmic Throughput |
| :--- | :--- | :--- | :--- |
| **Ballot Encryption** | RSA-2048 OAEP (SHA-256) | `1.983 ms` | `504.2 ops/sec` |
| **Ballot Decryption** | RSA-2048 OAEP (SHA-256) | `62.408 ms` | `16.0 ops/sec` |
| **Digital Signing** | RSA-2048 PSS (SHA-256) | `62.886 ms` | `15.9 ops/sec` |
| **Signature Verification** | RSA-2048 PSS (SHA-256) | `1.715 ms` | `582.9 ops/sec` |

---

## 2. Integrity and Tamper Detection Tests

- **Ballot Counting Accuracy:** `100%` (50 test ballots counted with zero variance across all candidates).
- **Modified Ciphertext Detection:** `PASSED (Rejected instantly by RSA-PSS verification)`.
- **Forged Digital Signature Detection:** `PASSED (Rejected untrusted attacker key)`.
- **Duplicate Voting Prevention:** Enforced atomically via `VotingToken.is_used` and database-level `UniqueConstraint('voter_id', 'election_id')`.

---

## 3. SHA-256 Hash Chain Verification Scalability

| Ledger Block Count | Total Verification Latency | Verification Latency per Block | Chain Status |
| :--- | :--- | :--- | :--- |
| **50 blocks** | `0.48 ms` | `9.56 µs/block` | `100% UNTAMPERED` |
| **100 blocks** | `0.70 ms` | `6.96 µs/block` | `100% UNTAMPERED` |
| **250 blocks** | `3.74 ms` | `14.95 µs/block` | `100% UNTAMPERED` |
| **500 blocks** | `5.51 ms` | `11.01 µs/block` | `100% UNTAMPERED` |

---

## 4. End-to-End Pipeline Scaling Analysis

Full pipeline execution comprises: Payload Serialization -> RSA-OAEP Encryption -> SHA-256 Digesting -> RSA-PSS Signing -> Signature Verification -> RSA-OAEP Decryption -> Tally Aggregation.

| Simulated Voters | Total Pipeline Time | Latency per Voter |
| :--- | :--- | :--- |
| **10 Voters** | `1345.55 ms` | `134.55 ms` |
| **25 Voters** | `3274.88 ms` | `131.00 ms` |
| **50 Voters** | `6739.22 ms` | `134.78 ms` |
| **100 Voters** | `14150.82 ms` | `141.51 ms` |

---

## 5. Security & Academic Attestation

1. **IND-CCA2 Security:** RSA-OAEP with SHA-256 and cryptographic nonces guarantees ciphertext indistinguishability under adaptive chosen ciphertext attacks.
2. **EUF-CMA Signature Security:** RSA-PSS prevents signature malleability and existential forgery under chosen message attacks.
3. **Collision Resistance:** SHA-256 ensures computationally infeasible second pre-image or collision attacks on the audit chain.
4. **Academic Prototype Disclaimer:** As documented in the architecture specification, this prototype provides individual verifiable receipt inclusion without disclosing candidate selection; however, the basic protocol does not provide end-to-end coercion resistance or receipt-freeness.
