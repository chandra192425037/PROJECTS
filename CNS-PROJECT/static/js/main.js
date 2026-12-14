/**
 * Secure Online Voting System - Main Frontend Client Logic
 */

document.addEventListener('DOMContentLoaded', function () {
    // 1. Initialize Bootstrap Tooltips
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // 2. Candidate Selection Card Handler (Ballot Screen)
    const candidateCards = document.querySelectorAll('.candidate-card');
    candidateCards.forEach(function (card) {
        card.addEventListener('click', function () {
            // Uncheck other radios and remove 'selected' class
            candidateCards.forEach(c => c.classList.remove('selected'));
            const radio = this.querySelector('input[type="radio"]');
            if (radio) {
                radio.checked = true;
                this.classList.add('selected');
            }
        });
    });

    // 3. One-Click Copy to Clipboard for Cryptographic Hashes & Keys
    document.querySelectorAll('.copy-trigger').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('data-copy-target');
            const targetEl = document.getElementById(targetId);
            let textToCopy = '';
            
            if (targetEl) {
                textToCopy = targetEl.value || targetEl.innerText || targetEl.textContent;
            } else {
                textToCopy = this.getAttribute('data-copy-text') || '';
            }

            if (textToCopy) {
                navigator.clipboard.writeText(textToCopy.trim()).then(() => {
                    const originalText = this.innerHTML;
                    this.innerHTML = '<i class="bi bi-check2"></i> Copied!';
                    this.classList.add('btn-success');
                    setTimeout(() => {
                        this.innerHTML = originalText;
                        this.classList.remove('btn-success');
                    }, 2000);
                }).catch(err => {
                    console.error('Copy failed: ', err);
                });
            }
        });
    });

    // 4. Live AJAX Signature Verification for Admin Ballot Inspector
    document.querySelectorAll('.btn-verify-sig').forEach(function (btn) {
        btn.addEventListener('click', function () {
            const ballotId = this.getAttribute('data-ballot-id');
            const resultContainer = document.getElementById(`sig-result-${ballotId}`);
            
            this.disabled = true;
            this.innerHTML = '<span class="spinner-border spinner-border-sm" role="status"></span> Verifying...';

            fetch(`/admin/verify-signature/${ballotId}`)
                .then(response => response.json())
                .then(data => {
                    this.disabled = false;
                    this.innerHTML = '<i class="bi bi-shield-check"></i> Verified';
                    if (data.valid) {
                        this.className = 'btn btn-sm btn-outline-success';
                        if (resultContainer) {
                            resultContainer.innerHTML = `<span class="badge bg-success-subtle text-success border border-success"><i class="bi bi-check-circle"></i> RSA-PSS Valid (${data.voter_key_fingerprint.substring(0, 10)}...)</span>`;
                        }
                    } else {
                        this.className = 'btn btn-sm btn-outline-danger';
                        if (resultContainer) {
                            resultContainer.innerHTML = `<span class="badge bg-danger-subtle text-danger border border-danger"><i class="bi bi-x-circle"></i> Signature Invalid</span>`;
                        }
                    }
                })
                .catch(err => {
                    this.disabled = false;
                    this.innerHTML = '<i class="bi bi-exclamation-triangle"></i> Error';
                    console.error('Signature verification call failed:', err);
                });
        });
    });

    // 5. Password Visibility Toggle
    document.querySelectorAll('.password-toggle').forEach(function (btn) {
        btn.addEventListener('click', function () {
            const input = document.getElementById(this.getAttribute('data-target'));
            if (input) {
                const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
                input.setAttribute('type', type);
                this.innerHTML = type === 'password' ? '<i class="bi bi-eye"></i>' : '<i class="bi bi-eye-slash"></i>';
            }
        });
    });
});
