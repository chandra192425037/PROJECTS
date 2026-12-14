// ExtensionWatch Chrome Plugin Popup Script
const API_BASE = "http://localhost:5000/api";

async function checkBackend() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (res.ok) {
      document.getElementById("backendStatus").textContent = "API ONLINE";
      document.getElementById("backendStatus").style.color = "#10b981";
    }
  } catch (e) {
    document.getElementById("backendStatus").textContent = "OFFLINE";
    document.getElementById("backendStatus").style.color = "#ef4444";
  }
}

function auditInstalledExtensions() {
  if (typeof chrome !== "undefined" && chrome.management) {
    chrome.management.getAll(extensions => {
      const filtered = extensions.filter(e => e.type === "extension" && e.id !== chrome.runtime.id);
      const listEl = document.getElementById("extensionList");
      if (filtered.length > 0) {
        listEl.innerHTML = "";
        let safeCount = 0, suspCount = 0, malCount = 0;

        filtered.forEach(ext => {
          let score = 10;
          let badgeClass = "low";
          const perms = ext.permissions || [];
          
          if (perms.includes("<all_urls>") || perms.includes("webRequestBlocking")) {
            score = 65;
            badgeClass = "high";
            malCount++;
          } else if (perms.includes("cookies") || perms.includes("history") || perms.includes("declarativeNetRequest")) {
            score = 42;
            badgeClass = "mid";
            suspCount++;
          } else {
            safeCount++;
          }

          const item = document.createElement("div");
          item.className = "ext-item";
          item.innerHTML = `
            <div class="ext-info">
              <div class="ext-name">${ext.name}</div>
              <div class="ext-id">${ext.id.substring(0, 20)}...</div>
            </div>
            <span class="score-badge ${badgeClass}">SCORE: ${score}</span>
          `;
          listEl.appendChild(item);
        });

        document.getElementById("statSafe").textContent = safeCount;
        document.getElementById("statSuspicious").textContent = suspCount;
        document.getElementById("statMalicious").textContent = malCount;
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  checkBackend();
  auditInstalledExtensions();
});
