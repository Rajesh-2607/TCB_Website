(function () {
  "use strict";

  function initLoanFilters() {
    var containers = document.querySelectorAll("[data-loan-filter-scope]");
    containers.forEach(function (scope) {
      var buttons = scope.querySelectorAll(".loan-filter-btn");
      var rows = scope.querySelectorAll("tbody tr[data-category]");
      var emptyRow = scope.querySelector(".loan-empty-row");

      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var filter = btn.getAttribute("data-filter");

          buttons.forEach(function (b) {
            b.classList.remove("active");
            b.setAttribute("aria-pressed", "false");
          });
          btn.classList.add("active");
          btn.setAttribute("aria-pressed", "true");

          var visibleCount = 0;
          rows.forEach(function (row) {
            var cats = (row.getAttribute("data-category") || "").split(/\s+/);
            var show = filter === "all" || cats.indexOf(filter) !== -1;
            row.style.display = show ? "" : "none";
            if (show) {
              visibleCount += 1;
            }
          });

          if (emptyRow) {
            emptyRow.style.display = visibleCount === 0 ? "" : "none";
          }
        });
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLoanFilters);
  } else {
    initLoanFilters();
  }
})();
