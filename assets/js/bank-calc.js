(function () {
  "use strict";

  /* ---------------------------------------------------------------------
     The calculators rebuild their labels, units and hints on every keystroke.
     Rather than have the language switcher chase those rewrites, the strings
     are looked up here, so output is produced in the current language.
     --------------------------------------------------------------------- */
  var STR = {
    en: {
      instalment: "Monthly Instalment (\u20b9)",
      depositAmount: "Deposit Amount (\u20b9)",
      tenure: "Tenure (Months)",
      maturityValue: "Est. Maturity Value",
      maturityInvested: function (amt) { return "Est. Maturity (" + amt + " invested)"; },
      balanceAfter: function (m) { return "Est. Balance After " + m + " mos"; },
      perAnnum: "% p.a.",
      perMonth: "/mo",
      max: function (amt) { return "Max: " + amt; },
      checkBranch: "Check branch for limit",
      exceeds: function (amt) { return "Note: Exceeds scheme max of " + amt; }
    },
    ta: {
      instalment: "\u0bae\u0bbe\u0ba4\u0ba4\u0bcd \u0ba4\u0bb5\u0ba3\u0bc8 (\u20b9)",
      depositAmount: "\u0bb5\u0bc8\u0baa\u0bcd\u0baa\u0bc1\u0ba4\u0bcd \u0ba4\u0bca\u0b95\u0bc8 (\u20b9)",
      tenure: "\u0b95\u0bbe\u0bb2\u0bae\u0bcd (\u0bae\u0bbe\u0ba4\u0b99\u0bcd\u0b95\u0bb3\u0bcd)",
      maturityValue: "\u0bae\u0ba4\u0bbf\u0baa\u0bcd\u0baa\u0bbf\u0b9f\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f \u0bae\u0bc1\u0ba4\u0bbf\u0bb0\u0bcd\u0bb5\u0bc1\u0ba4\u0bcd \u0ba4\u0bca\u0b95\u0bc8",
      maturityInvested: function (amt) {
        return "\u0bae\u0ba4\u0bbf\u0baa\u0bcd\u0baa\u0bbf\u0b9f\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f \u0bae\u0bc1\u0ba4\u0bbf\u0bb0\u0bcd\u0bb5\u0bc1 (" + amt + " \u0bae\u0bc1\u0ba4\u0bb2\u0bc0\u0b9f\u0bc1)";
      },
      balanceAfter: function (m) {
        return m + " \u0bae\u0bbe\u0ba4\u0b99\u0bcd\u0b95\u0bb3\u0bc1\u0b95\u0bcd\u0b95\u0bc1\u0baa\u0bcd \u0baa\u0bbf\u0bb1\u0b95\u0bc1 \u0bae\u0ba4\u0bbf\u0baa\u0bcd\u0baa\u0bbf\u0b9f\u0baa\u0bcd\u0baa\u0b9f\u0bcd\u0b9f \u0b87\u0bb0\u0bc1\u0baa\u0bcd\u0baa\u0bc1";
      },
      perAnnum: "% \u0b86\u0ba3\u0bcd\u0b9f\u0bc1\u0b95\u0bcd\u0b95\u0bc1",
      perMonth: "/\u0bae\u0bbe\u0ba4\u0bae\u0bcd",
      max: function (amt) { return "\u0b85\u0ba4\u0bbf\u0b95\u0baa\u0b9f\u0bcd\u0b9a\u0bae\u0bcd: " + amt; },
      checkBranch: "\u0bb5\u0bb0\u0bae\u0bcd\u0baa\u0bc1\u0b95\u0bcd\u0b95\u0bc1 \u0b95\u0bbf\u0bb3\u0bc8\u0baf\u0bc8\u0ba4\u0bcd \u0ba4\u0bca\u0b9f\u0bb0\u0bcd\u0baa\u0bc1 \u0b95\u0bca\u0bb3\u0bcd\u0bb3\u0bb5\u0bc1\u0bae\u0bcd",
      exceeds: function (amt) {
        return "\u0b95\u0bc1\u0bb1\u0bbf\u0baa\u0bcd\u0baa\u0bc1: \u0ba4\u0bbf\u0b9f\u0bcd\u0b9f \u0b85\u0ba4\u0bbf\u0b95\u0baa\u0b9f\u0bcd\u0b9a\u0bae\u0bcd " + amt + " \u0b90 \u0bae\u0bc0\u0bb1\u0bc1\u0b95\u0bbf\u0bb1\u0ba4\u0bc1";
      }
    }
  };

  function T() {
    return STR[document.documentElement.getAttribute("lang") === "ta" ? "ta" : "en"];
  }

  /* The repayment-period note comes from each option's data-period attribute,
     e.g. "6-12 mos" or "Till FD maturity". Translate the shapes that occur
     rather than duplicating every value into the markup. */
  var PERIOD_TA = {
    "Secured > \u20b91L": "\u20b91L \u0bae\u0bc7\u0bb2\u0bcd \u0baa\u0bbf\u0ba3\u0bc8\u0baf\u0ba4\u0bcd\u0ba4\u0bc1\u0b9f\u0ba9\u0bcd",
    "Till FD maturity": "\u0ba8\u0bbf\u0bb2\u0bc8 \u0bb5\u0bc8\u0baa\u0bcd\u0baa\u0bc1 \u0bae\u0bc1\u0ba4\u0bbf\u0bb0\u0bcd\u0bb5\u0bc1 \u0bb5\u0bb0\u0bc8",
    "Renewal every 1 year": "\u0b92\u0bb5\u0bcd\u0bb5\u0bca\u0bb0\u0bc1 \u0b86\u0ba3\u0bcd\u0b9f\u0bc1\u0bae\u0bcd \u0baa\u0bc1\u0ba4\u0bc1\u0baa\u0bcd\u0baa\u0bbf\u0ba4\u0bcd\u0ba4\u0bb2\u0bcd"
  };

  function period(note) {
    if (!note) return "";
    if (document.documentElement.getAttribute("lang") !== "ta") return note;
    if (PERIOD_TA[note]) return PERIOD_TA[note];
    /* "60 mos" and "12-36 mos" -> "60 maatangal" / "12-36 maatangal" */
    var m = note.match(/^(\d+(?:\s*[\u2013\u2014-]\s*\d+)?)\s*mos\.?$/);
    if (m) return m[1] + " \u0bae\u0bbe\u0ba4\u0b99\u0bcd\u0b95\u0bb3\u0bcd";
    return note;
  }

  function formatINR(num) {
    if (!isFinite(num) || num < 0) return "₹0";
    return "₹" + Math.round(num).toLocaleString("en-IN");
  }

  function initTabs(root) {
    var btns = root.querySelectorAll("[data-calc-tab]");
    var panes = root.querySelectorAll("[data-calc-pane]");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-calc-tab");
        btns.forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        panes.forEach(function (p) {
          p.classList.toggle("active", p.getAttribute("data-calc-pane") === target);
        });
      });
    });
  }

  function initDepositCalc(root) {
    var schemeEl = root.querySelector("#dep-scheme");
    var amountEl = root.querySelector("#dep-amount");
    var tenureEl = root.querySelector("#dep-tenure");
    var tenureLabelEl = root.querySelector("#dep-tenure-label");
    var amountLabelEl = root.querySelector("#dep-amount-label");
    var srWrapEl = root.querySelector("#dep-sr-wrap");
    var srEl = root.querySelector("#dep-senior");
    var srNoteEl = root.querySelector("#dep-sr-note");
    var rateOut = root.querySelector("#dep-rate-out");
    var interestOut = root.querySelector("#dep-interest-out");
    var maturityOut = root.querySelector("#dep-maturity-out");
    var maturityTitle = root.querySelector("#dep-maturity-title");

    if (!schemeEl) return;

    function updateDefaultsForScheme() {
      var opt = schemeEl.options[schemeEl.selectedIndex];
      var type = opt.getAttribute("data-type");
      var defTenure = parseInt(opt.getAttribute("data-default-months"), 10) || 12;
      tenureEl.value = defTenure;

      if (type === "bulk" && (parseFloat(amountEl.value) || 0) < 300001) {
        amountEl.value = 350000;
      } else if (type === "rd" && (parseFloat(amountEl.value) || 0) > 25000) {
        amountEl.value = 5000;
      } else if ((type === "fd" || type === "sb") && (parseFloat(amountEl.value) || 0) < 10000) {
        amountEl.value = 100000;
      }
      calculate();
    }

    function calculate() {
      var opt = schemeEl.options[schemeEl.selectedIndex];
      var baseRate = parseFloat(opt.getAttribute("data-rate")) || 0;
      var type = opt.getAttribute("data-type");
      
      // No senior-citizen differential is published, so the control is absent
      // from the markup. Guard against it so the calculator still runs.
      if (srEl) {
        srEl.checked = false;
        srEl.disabled = true;
        if (srWrapEl) srWrapEl.classList.add("disabled");
        if (srNoteEl) srNoteEl.textContent = "";
      }

      amountLabelEl.textContent =
        type === "rd" ? T().instalment : T().depositAmount;
      tenureLabelEl.textContent = T().tenure;

      var rate = baseRate;
      var principal = Math.max(0, parseFloat(amountEl.value) || 0);
      var months = Math.max(1, parseInt(tenureEl.value, 10) || 12);
      var years = months / 12;

      var maturity = 0;
      var interest = 0;

      if (type === "fd" || type === "bulk") {
        // Quarterly compounding for term deposits
        maturity = principal * Math.pow(1 + rate / 400, 4 * years);
        interest = maturity - principal;
        maturityTitle.textContent = T().maturityValue;
      } else if (type === "rd") {
        // Standard quarterly-compounded RD approximation using monthly instalments
        var r = rate / 100;
        var total = 0;
        for (var i = 1; i <= months; i++) {
          var remYears = (months - i + 1) / 12;
          total += principal * Math.pow(1 + r / 4, 4 * remYears);
        }
        var invested = principal * months;
        maturity = total;
        interest = total - invested;
        maturityTitle.textContent = T().maturityInvested(formatINR(invested));
      } else {
        // Savings account simple estimate
        interest = principal * (rate / 100) * years;
        maturity = principal + interest;
        maturityTitle.textContent = T().balanceAfter(months);
      }

      rateOut.textContent = rate.toFixed(2) + T().perAnnum;
      interestOut.textContent = formatINR(interest);
      maturityOut.textContent = formatINR(maturity);
    }

    schemeEl.addEventListener("change", updateDefaultsForScheme);
    amountEl.addEventListener("input", calculate);
    tenureEl.addEventListener("input", calculate);
    if (srEl) srEl.addEventListener("change", calculate);
    calculate();
    return calculate;
  }

  function initLoanCalc(root) {
    var schemeEl = root.querySelector("#loan-scheme");
    var amountEl = root.querySelector("#loan-amount");
    var tenureEl = root.querySelector("#loan-tenure");
    var hintEl = root.querySelector("#loan-limit-hint");
    var emiOut = root.querySelector("#loan-emi-out");
    var rateOut = root.querySelector("#loan-rate-out");
    var interestOut = root.querySelector("#loan-interest-out");

    if (!schemeEl) return;

    function updateDefaultsForScheme() {
      var opt = schemeEl.options[schemeEl.selectedIndex];
      var defAmt = parseInt(opt.getAttribute("data-default-amt"), 10) || 100000;
      var defTenure = parseInt(opt.getAttribute("data-default-months"), 10) || 12;
      amountEl.value = defAmt;
      tenureEl.value = defTenure;
      calculate();
    }

    function calculate() {
      var opt = schemeEl.options[schemeEl.selectedIndex];
      var rate = parseFloat(opt.getAttribute("data-rate")) || 0;
      var maxAmt = parseInt(opt.getAttribute("data-max"), 10) || 0;
      var periodNote = opt.getAttribute("data-period") || "";

      var P = Math.max(0, parseFloat(amountEl.value) || 0);
      var N = Math.max(1, parseInt(tenureEl.value, 10) || 12);
      var r = rate / 1200;

      var emi = 0;
      if (r === 0) {
        emi = P / N;
      } else {
        var factor = Math.pow(1 + r, N);
        emi = (P * r * factor) / (factor - 1);
      }
      var totalPay = emi * N;
      var totalInt = Math.max(0, totalPay - P);

      if (maxAmt > 0 && P > maxAmt) {
        hintEl.textContent = T().exceeds(formatINR(maxAmt)) + (periodNote ? " \u2022 " + period(periodNote) : "");
        hintEl.classList.add("warn");
      } else {
        hintEl.textContent =
          (maxAmt > 0 ? T().max(formatINR(maxAmt)) : T().checkBranch) +
          (periodNote ? " \u2022 " + period(periodNote) : "");
        hintEl.classList.remove("warn");
      }

      rateOut.textContent = (rate % 1 === 0 ? rate.toFixed(0) : rate.toFixed(1)) + T().perAnnum;
      emiOut.textContent = formatINR(emi) + T().perMonth;
      interestOut.textContent = formatINR(totalInt);
    }

    schemeEl.addEventListener("change", updateDefaultsForScheme);
    amountEl.addEventListener("input", calculate);
    tenureEl.addEventListener("input", calculate);
    calculate();
    return calculate;
  }

  function init() {
    var hub = document.querySelector("[data-bank-hub]");
    if (!hub) return;
    initTabs(hub);
    var redraw = [];
    redraw.push(initDepositCalc(hub));
    redraw.push(initLoanCalc(hub));

    /* Re-run both calculators when the language switches, so their labels,
       units and hints are rebuilt in the new language. The figures are
       recomputed from the same inputs, so the numbers do not change. */
    document.addEventListener("tcb:langchange", function () {
      for (var i = 0; i < redraw.length; i++) {
        if (typeof redraw[i] === "function") redraw[i]();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
