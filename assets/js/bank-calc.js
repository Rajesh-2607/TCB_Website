(function () {
  "use strict";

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
      var srAllowed = opt.getAttribute("data-senior") === "1";

      if (srAllowed) {
        srEl.disabled = false;
        srWrapEl.classList.remove("disabled");
        srNoteEl.textContent = "Senior Citizen (+0.25% p.a. on retail FD)";
      } else {
        srEl.checked = false;
        srEl.disabled = true;
        srWrapEl.classList.add("disabled");
        srNoteEl.textContent =
          type === "bulk"
            ? "Senior citizen bonus not applicable on bulk deposits"
            : "Senior citizen bonus applies to retail Fixed Deposits";
      }

      amountLabelEl.textContent =
        type === "rd" ? "Monthly Instalment (₹)" : "Deposit Amount (₹)";
      tenureLabelEl.textContent = "Tenure (Months)";

      var rate = baseRate + (srAllowed && srEl.checked ? 0.25 : 0);
      var principal = Math.max(0, parseFloat(amountEl.value) || 0);
      var months = Math.max(1, parseInt(tenureEl.value, 10) || 12);
      var years = months / 12;

      var maturity = 0;
      var interest = 0;

      if (type === "fd" || type === "bulk") {
        // Quarterly compounding for term deposits
        maturity = principal * Math.pow(1 + rate / 400, 4 * years);
        interest = maturity - principal;
        maturityTitle.textContent = "Est. Maturity Value";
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
        maturityTitle.textContent = "Est. Maturity (" + formatINR(invested) + " invested)";
      } else {
        // Savings account simple estimate
        interest = principal * (rate / 100) * years;
        maturity = principal + interest;
        maturityTitle.textContent = "Est. Balance After " + months + " mos";
      }

      rateOut.textContent = rate.toFixed(2) + "% p.a.";
      interestOut.textContent = formatINR(interest);
      maturityOut.textContent = formatINR(maturity);
    }

    schemeEl.addEventListener("change", updateDefaultsForScheme);
    amountEl.addEventListener("input", calculate);
    tenureEl.addEventListener("input", calculate);
    srEl.addEventListener("change", calculate);
    calculate();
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
        hintEl.textContent = "Note: Exceeds scheme max of " + formatINR(maxAmt) + (periodNote ? " • " + periodNote : "");
        hintEl.classList.add("warn");
      } else {
        hintEl.textContent =
          (maxAmt > 0 ? "Max: " + formatINR(maxAmt) : "Check branch for limit") +
          (periodNote ? " • " + periodNote : "");
        hintEl.classList.remove("warn");
      }

      rateOut.textContent = (rate % 1 === 0 ? rate.toFixed(0) : rate.toFixed(1)) + "% p.a.";
      emiOut.textContent = formatINR(emi) + "/mo";
      interestOut.textContent = formatINR(totalInt);
    }

    schemeEl.addEventListener("change", updateDefaultsForScheme);
    amountEl.addEventListener("input", calculate);
    tenureEl.addEventListener("input", calculate);
    calculate();
  }

  function init() {
    var hub = document.querySelector("[data-bank-hub]");
    if (!hub) return;
    initTabs(hub);
    initDepositCalc(hub);
    initLoanCalc(hub);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
