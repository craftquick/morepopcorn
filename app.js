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

  // 5 Hidden Details You Missed This Week email capture (strictly standalone for More Popcorn)
  var dropForm = document.getElementById("sunday-drop-form");
  var dropEmail = document.getElementById("sunday-drop-email");
  var dropStatus = document.getElementById("sunday-drop-status");
  var dropSubmit = document.getElementById("sunday-drop-submit");
  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFormStatus(message, isSuccess) {
    if (!dropStatus) {
      return;
    }
    dropStatus.textContent = message;
    dropStatus.classList.toggle("is-success", Boolean(isSuccess));
    dropStatus.classList.toggle("is-error", !isSuccess);
  }

  if (dropForm && dropEmail && dropSubmit) {
    var configuredEndpoint = (dropForm.getAttribute("data-endpoint") || "").trim();
    if (!configuredEndpoint) {
      dropEmail.disabled = true;
      dropSubmit.disabled = true;
      dropForm.classList.add("is-unconfigured");
    }

    dropForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var endpoint = (dropForm.getAttribute("data-endpoint") || "").trim();
      if (!endpoint) {
        setFormStatus(
          "Live email signup is awaiting dedicated More Popcorn newsletter endpoint activation. Follow @WatchMorePopcorn for weekly drops.",
          false
        );
        return;
      }

      var honeypot = dropForm.querySelector('input[name="website"]');
      if (honeypot && honeypot.value.trim() !== "") {
        setFormStatus("Could not process submission.", false);
        dropForm.reset();
        return;
      }

      var email = dropEmail.value.trim().toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        setFormStatus("Please enter a valid email address to join 5 Hidden Details You Missed This Week.", false);
        dropEmail.focus();
        return;
      }

      dropSubmit.disabled = true;
      dropSubmit.textContent = "Joining...";

      var provider = (dropForm.getAttribute("data-provider") || "json").trim().toLowerCase();
      var requestPromise;

      if (provider === "google-forms") {
        var emailField = (dropForm.getAttribute("data-email-field") || "").trim();
        var sourceField = (dropForm.getAttribute("data-source-field") || "").trim();
        if (!emailField) {
          setFormStatus("Signup form configuration is incomplete. Please try again later.", false);
          dropSubmit.disabled = false;
          dropSubmit.textContent = "Send Me the 5 Details";
          return;
        }
        var params = new URLSearchParams();
        params.append(emailField, email);
        if (sourceField) {
          params.append(sourceField, "morepopcorn.com | five-hidden-details-weekly");
        }
        requestPromise = fetch(endpoint, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
          },
          body: params.toString()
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
            list: "five-hidden-details-weekly",
            source: "morepopcorn.com"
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
          setFormStatus("You're in! Watch for 5 Hidden Details You Missed This Week on Sunday morning.", true);
          dropForm.reset();
        })
        .catch(function () {
          setFormStatus("Could not reach the signup service right now. Please try again shortly.", false);
        })
        .finally(function () {
          dropSubmit.disabled = false;
          dropSubmit.textContent = "Send Me the 5 Details";
        });
    });
  }
})();
