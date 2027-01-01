"use strict";

(function () {
  // Ledger category filter
  var ledgerButtons = document.querySelectorAll("[data-ledger-filter]");
  var ledgerCards = document.querySelectorAll(".ledger-card[data-ledger-tags]");

  ledgerButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-ledger-filter") || "all";
      ledgerButtons.forEach(function (item) {
        item.classList.toggle("is-active", item === btn);
      });
      ledgerCards.forEach(function (card) {
        var tags = (card.getAttribute("data-ledger-tags") || "").split(/\s+/);
        var show = filter === "all" || tags.indexOf(filter) !== -1;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Per-issue interactive watchlist persistence (preserves Issue 01 legacy key)
  var pathKey = window.location.pathname.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  var STORAGE_KEY = pathKey.indexOf("hbo_harry_potter_season_1") !== -1
    ? "mp_ep3_watchlist_v1"
    : "mp_watchlist_" + pathKey;
  var checkboxes = document.querySelectorAll(".js-watch-check");
  var progressCountEl = document.getElementById("watchlist-progress-count");
  var progressFillEl = document.getElementById("watchlist-progress-fill");
  var heroProgressCountEl = document.getElementById("hero-watchlist-count");
  var resetBtn = document.getElementById("watchlist-reset-btn");

  function loadSavedChecks() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveChecks(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage restrictions in private browsing
    }
  }

  function updateProgress() {
    var total = checkboxes.length;
    var checked = 0;
    checkboxes.forEach(function (box) {
      var row = box.closest(".watch-item");
      if (box.checked) {
        checked += 1;
      }
      if (row) {
        row.classList.toggle("is-checked", box.checked);
      }
    });
    var pct = total > 0 ? Math.round((checked / total) * 100) : 0;
    var label = checked + " of " + total + " spotted";
    if (progressCountEl) {
      progressCountEl.textContent = label;
    }
    if (heroProgressCountEl) {
      heroProgressCountEl.textContent = label;
    }
    if (progressFillEl) {
      progressFillEl.style.width = pct + "%";
    }
  }

  if (checkboxes.length > 0) {
    var saved = loadSavedChecks();
    checkboxes.forEach(function (box) {
      var key = box.getAttribute("data-watch-id");
      if (key && saved[key]) {
        box.checked = true;
      }
      box.addEventListener("change", function () {
        var nextState = loadSavedChecks();
        if (key) {
          nextState[key] = box.checked;
        }
        saveChecks(nextState);
        updateProgress();
      });
    });
    updateProgress();
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      checkboxes.forEach(function (box) {
        box.checked = false;
      });
      saveChecks({});
      updateProgress();
    });
  }

  // Print / Save PDF buttons
  document.querySelectorAll(".js-print-dossier").forEach(function (btn) {
    btn.addEventListener("click", function () {
      window.print();
    });
  });

  // Copy bookmark / share link button
  var copyBtn = document.getElementById("copy-dossier-link");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var canonicalUrl = window.location.href.split("#")[0];
      var originalText = copyBtn.textContent;
      function confirmCopied() {
        copyBtn.textContent = "Dossier Link Copied";
        window.setTimeout(function () {
          copyBtn.textContent = originalText;
        }, 2200);
      }

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(canonicalUrl).then(confirmCopied).catch(function () {
          confirmCopied();
        });
      } else {
        confirmCopied();
      }
    });
  }
})();
