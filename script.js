document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("mortgage-form");
  const amountEl = document.getElementById("mortgage-amount");
  const termEl = document.getElementById("mortgage-term");
  const rateEl = document.getElementById("interest-rate");
  const resultsEmpty = document.getElementById("results-empty");
  const resultsCard = document.getElementById("results-card");
  const monthlyEl = document.getElementById("monthly");
  const totalEl = document.getElementById("total");

  const amountError = document.getElementById("amount-error");
  const termError = document.getElementById("term-error");
  const rateError = document.getElementById("rate-error");

  function clearErrors() {
    amountError.textContent = "";
    termError.textContent = "";
    rateError.textContent = "";
  }

  function showResults(monthly, total) {
    monthlyEl.textContent = monthly;
    totalEl.textContent = total;
    resultsEmpty.hidden = true;
    resultsCard.hidden = false;
  }

  function hideResults() {
    resultsEmpty.hidden = false;
    resultsCard.hidden = true;
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP",
      maximumFractionDigits: 2,
    }).format(value);
  }

  function validate(values) {
    clearErrors();
    let valid = true;
    if (isNaN(values.amount) || !(values.amount > 0)) {
      amountError.textContent = "Enter a mortgage amount greater than 0.";
      valid = false;
    }
    if (isNaN(values.term) || !(values.term >= 1 && values.term <= 50)) {
      termError.textContent = "Enter a term between 1 and 50 years.";
      valid = false;
    }
    if (isNaN(values.rate) || !(values.rate >= 0 && values.rate <= 100)) {
      rateError.textContent = "Enter a valid annual interest rate (0–100).";
      valid = false;
    }
    return valid;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = parseFloat(amountEl.value);
    const term = parseInt(termEl.value, 10);
    const rate = parseFloat(rateEl.value);
    const type = form.querySelector(
      'input[name="mortgage-type"]:checked',
    ).value;

    const values = { amount, term, rate, type };
    if (!validate(values)) {
      hideResults();
      return;
    }

    const monthlyRate = rate / 100 / 12;
    const months = term * 12;
    let monthlyPayment = 0;
    let totalRepay = 0;

    if (type === "repayment") {
      if (monthlyRate === 0) {
        monthlyPayment = amount / months;
      } else {
        const factor = Math.pow(1 + monthlyRate, months);
        monthlyPayment = (amount * monthlyRate * factor) / (factor - 1);
      }
      totalRepay = monthlyPayment * months;
    } else {
      // interest-only
      monthlyPayment = amount * monthlyRate;
      totalRepay = monthlyPayment * months + amount; // include principal
    }

    showResults(formatCurrency(monthlyPayment), formatCurrency(totalRepay));

    // improve accessibility: move keyboard focus to results for screen-reader users
    if (resultsCard) {
      resultsCard.tabIndex = -1;
      resultsCard.focus();
    }
  });

  form.addEventListener("reset", () => {
    setTimeout(() => {
      // wait for native reset to clear values
      clearErrors();
      hideResults();
    }, 0);
  });

  // Initialize
  hideResults();
});
