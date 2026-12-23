"use strict";

(function () {
  var YEAR_EL = document.getElementById("current-year");
  if (YEAR_EL) {
    YEAR_EL.textContent = String(new Date().getFullYear());
  }

  // Mobile navigation drawer
  var navToggle = document.getElementById("nav-toggle");
  var primaryNav = document.getElementById("primary-nav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      primaryNav.classList.toggle("is-open", !expanded);
    });

    primaryNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navToggle.setAttribute("aria-expanded", "false");
        primaryNav.classList.remove("is-open");
      });
    });
  }

  // HBO Harry Potter Season 1 episode filter
  var epButtons = document.querySelectorAll("[data-ep-filter]");
  var epCards = document.querySelectorAll(".episode-card[data-ep-group]");

  epButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-ep-filter");
      epButtons.forEach(function (item) {
        item.classList.toggle("is-active", item === btn);
      });
      epCards.forEach(function (card) {
        var group = card.getAttribute("data-ep-group");
        var show = filter === "all" || group === filter;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Top Moneyball Breakdowns franchise filter
  var franchiseButtons = document.querySelectorAll("[data-franchise-filter]");
  var breakdownCards = document.querySelectorAll(".breakdown-card[data-franchise]");

  franchiseButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var franchise = btn.getAttribute("data-franchise-filter");
      franchiseButtons.forEach(function (item) {
        item.classList.toggle("is-active", item === btn);
      });
      breakdownCards.forEach(function (card) {
        var cardFranchise = card.getAttribute("data-franchise");
        var show = franchise === "all" || cardFranchise === franchise;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Proof Notes dialog modal
  var dialog = document.getElementById("proof-dialog");
  var dialogCode = document.getElementById("dialog-code");
  var dialogTitle = document.getElementById("dialog-title");
  var dialogSummary = document.getElementById("dialog-summary");
  var dialogPrimary = document.getElementById("dialog-primary-link");
  var dialogSecondary = document.getElementById("dialog-secondary-link");
  var dialogClose = document.getElementById("dialog-close");

  document.querySelectorAll(".js-open-proof").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      if (!dialog) {
        return;
      }
      var code = trigger.getAttribute("data-code") || "";
      var franchise = trigger.getAttribute("data-franchise") || "";
      var title = trigger.getAttribute("data-title") || "";
      var summary = trigger.getAttribute("data-summary") || "";
      var primaryUrl = trigger.getAttribute("data-primary-url") || "https://www.youtube.com/@WatchMorePopcorn";
      var primaryLabel = trigger.getAttribute("data-primary-label") || "Watch Short";
      var secondaryUrl = trigger.getAttribute("data-secondary-url") || "";
      var secondaryLabel = trigger.getAttribute("data-secondary-label") || "Open Alternate";

      if (dialogCode) {
        dialogCode.textContent = franchise ? code + " | " + franchise : code;
      }
      if (dialogTitle) {
        dialogTitle.textContent = title;
      }
      if (dialogSummary) {
        dialogSummary.textContent = summary;
      }
      if (dialogPrimary) {
        dialogPrimary.href = primaryUrl;
        dialogPrimary.textContent = primaryLabel;
      }
      if (dialogSecondary) {
        if (secondaryUrl) {
          dialogSecondary.href = secondaryUrl;
          dialogSecondary.textContent = secondaryLabel;
          dialogSecondary.hidden = false;
        } else {
          dialogSecondary.hidden = true;
        }
      }

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "open");
      }
    });
  });

  if (dialogClose && dialog) {
    dialogClose.addEventListener("click", function () {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog && typeof dialog.close === "function") {
        dialog.close();
      }
    });
  }

  // The Sunday Popcorn Drop email capture (strictly standalone for More Popcorn)
  var dropForm = document.getElementById("sunday-drop-form");
  var dropEmail = document.getElementById("sunday-drop-email");
  var dropStatus = document.getElementById("sunday-drop-status");
  var dropSubmit = document.getElementById("sunday-drop-submit");
  var STORAGE_KEY = "morepopcorn_sunday_drop_subscribers";
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFormStatus(message, isSuccess) {
    if (!dropStatus) {
      return;
    }
    dropStatus.textContent = message;
    dropStatus.classList.toggle("is-success", Boolean(isSuccess));
    dropStatus.classList.toggle("is-error", !isSuccess);
  }

  function saveLocalSubscription(email) {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) {
        list = [];
      }
      if (list.indexOf(email) === -1) {
        list.push(email);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        return false;
      }
      return true;
    } catch (err) {
      return false;
    }
  }

  if (dropForm && dropEmail && dropSubmit) {
    dropForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var honeypot = dropForm.querySelector('input[name="website"]');
      if (honeypot && honeypot.value.trim() !== "") {
        setFormStatus("Subscription recorded. Watch your inbox on Sunday morning.", true);
        dropForm.reset();
        return;
      }

      var email = dropEmail.value.trim().toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        setFormStatus("Please enter a valid email address to join The Sunday Popcorn Drop.", false);
        dropEmail.focus();
        return;
      }

      var endpoint = (dropForm.getAttribute("data-endpoint") || "").trim();
      dropSubmit.disabled = true;
      dropSubmit.textContent = "Joining...";

      if (!endpoint) {
        var alreadySaved = saveLocalSubscription(email);
        if (alreadySaved) {
          setFormStatus(email + " is already confirmed for The Sunday Popcorn Drop.", true);
        } else {
          setFormStatus("Confirmed! " + email + " is queued for The Sunday Popcorn Drop.", true);
        }
        dropForm.reset();
        dropSubmit.disabled = false;
        dropSubmit.textContent = "Join the Sunday Drop";
        return;
      }

      fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          email: email,
          list: "sunday-popcorn-drop",
          source: "morepopcorn.com"
        })
      })
        .then(function (res) {
          if (!res.ok) {
            throw new Error("HTTP " + res.status);
          }
          setFormStatus("Confirmed! Watch for The Sunday Popcorn Drop on Sunday morning.", true);
          dropForm.reset();
        })
        .catch(function () {
          setFormStatus("Could not reach the signup service right now. Please try again shortly.", false);
        })
        .finally(function () {
          dropSubmit.disabled = false;
          dropSubmit.textContent = "Join the Sunday Drop";
        });
    });
  }
})();
