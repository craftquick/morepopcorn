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

  // Caught This Week breakout wall filter
  var breakoutButtons = document.querySelectorAll("[data-breakout-filter]");
  var breakoutCards = document.querySelectorAll(".breakout-card[data-breakout-group]");

  breakoutButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var group = btn.getAttribute("data-breakout-filter");
      breakoutButtons.forEach(function (item) {
        item.classList.toggle("is-active", item === btn);
      });
      breakoutCards.forEach(function (card) {
        var cardGroup = card.getAttribute("data-breakout-group");
        var show = group === "all" || cardGroup === group;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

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

  // The Sunday Night Dossier email capture (strictly standalone for More Popcorn)
  // Supports live Google Forms collector out-of-the-box plus 1-line Formspree / JSON ESP hooks.
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var JOINED_KEY = "mp_sunday_dossier_joined_v1";

  function setStatus(statusEl, message, state) {
    if (!statusEl) {
      return;
    }
    statusEl.textContent = message;
    statusEl.classList.toggle("is-success", state === "success");
    statusEl.classList.toggle("is-error", state === "error");
    statusEl.classList.toggle("is-pending", state === "pending");
  }

  function revealUnlock(form) {
    var unlockEl = form.querySelector(".js-dossier-unlock");
    if (unlockEl) {
      unlockEl.hidden = false;
    }
  }

  function markJoinedLocally() {
    try {
      window.localStorage.setItem(JOINED_KEY, "true");
    } catch (e) {
      // Ignore storage restrictions in private browsing
    }
  }

  function isJoinedLocally() {
    try {
      return window.localStorage.getItem(JOINED_KEY) === "true";
    } catch (e) {
      return false;
    }
  }

  var dossierForms = document.querySelectorAll(".js-dossier-form");
  var alreadyJoined = isJoinedLocally();

  dossierForms.forEach(function (form) {
    var emailInput = form.querySelector('input[type="email"]');
    var submitBtn = form.querySelector(".js-dossier-submit");
    var statusEl = form.querySelector(".js-dossier-status");
    var defaultCta = form.getAttribute("data-default-cta") || (submitBtn ? submitBtn.textContent.trim() : "Join Dossier");
    var configuredEndpoint = (form.getAttribute("data-endpoint") || "").trim();

    if (alreadyJoined) {
      revealUnlock(form);
    }

    if (!configuredEndpoint) {
      if (emailInput) {
        emailInput.disabled = true;
      }
      if (submitBtn) {
        submitBtn.disabled = true;
      }
      form.classList.add("is-unconfigured");
      revealUnlock(form);
      setStatus(
        statusEl,
        "Email signup is awaiting provider endpoint configuration. You can open and print Issue 01 free below.",
        "pending"
      );
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!emailInput || !submitBtn) {
        return;
      }

      var endpoint = (form.getAttribute("data-endpoint") || "").trim();
      if (!endpoint) {
        revealUnlock(form);
        setStatus(
          statusEl,
          "Email signup is currently unconfigured. Open the free Issue 01 Field Guide directly below.",
          "pending"
        );
        return;
      }

      var honeypot = form.querySelector('input[name="website"]');
      if (honeypot && honeypot.value.trim() !== "") {
        setStatus(statusEl, "Could not process submission.", "error");
        form.reset();
        return;
      }

      var email = emailInput.value.trim().toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        setStatus(statusEl, "Please enter a valid email address to join The Sunday Night Dossier.", "error");
        emailInput.focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Joining...";

      var provider = (form.getAttribute("data-provider") || "json").trim().toLowerCase();
      var sourceTag = (form.getAttribute("data-source-value") || "morepopcorn.com | sunday-night-dossier").trim();
      var requestPromise;

      if (provider === "google-forms") {
        var emailField = (form.getAttribute("data-email-field") || "").trim();
        var sourceField = (form.getAttribute("data-source-field") || "").trim();
        if (!emailField) {
          setStatus(statusEl, "Signup form configuration is incomplete. Open the Field Guide directly below.", "error");
          revealUnlock(form);
          submitBtn.disabled = false;
          submitBtn.textContent = defaultCta;
          return;
        }
        var params = new URLSearchParams();
        params.append(emailField, email);
        if (sourceField) {
          params.append(sourceField, sourceTag);
        }
        requestPromise = fetch(endpoint, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
          },
          body: params.toString()
        });
      } else if (provider === "formspree") {
        requestPromise = fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            email: email,
            source: sourceTag,
            list: "sunday-night-dossier"
          })
        }).then(function (res) {
          if (!res.ok) {
            throw new Error("HTTP " + res.status);
          }
          return res;
        });
      } else {
        requestPromise = fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            email: email,
            list: "sunday-night-dossier",
            source: sourceTag
          })
        }).then(function (res) {
          if (!res.ok) {
            throw new Error("HTTP " + res.status);
          }
          return res;
        });
      }

      requestPromise
        .then(function () {
          markJoinedLocally();
          revealUnlock(form);
          var hasUnlock = Boolean(form.querySelector(".js-dossier-unlock"));
          var confirmMsg = hasUnlock
            ? "You're on The Sunday Night Dossier list! Open and print your Episodes 1 & 2 Field Guide below, and watch for Episode 3's dispatch after Sunday night."
            : "You're on The Sunday Night Dossier list! Bookmark this page for Sunday night and watch for Issue 02 after Episode 3 airs.";
          setStatus(statusEl, confirmMsg, "success");
          form.reset();
        })
        .catch(function () {
          revealUnlock(form);
          setStatus(
            statusEl,
            "Could not reach the signup service right now. You can still open Issue 01 below and try again shortly.",
            "error"
          );
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = defaultCta;
        });
    });
  });
})();
