(() => {
  const DECIMALS = 2;

  const state = {
    activeTab: "weight-price",
    wpMode: "weight", 
    pctMode: "of-amount", 
  };

  const tabBtns = [...document.querySelectorAll(".tab-btn:not([disabled])")];
  const panels = [...document.querySelectorAll(".panel")];

  const wp = {
    resetBtn: document.getElementById("reset-btn"),
    calculateBtn: document.getElementById("wp-calculate-btn"),
    modeBtns: [...document.querySelectorAll("[data-wp-mode]")],
    resultCard: document.getElementById("wp-result-card"),
    resultLabel: document.getElementById("wp-result-label"),
    resultPrimary: document.getElementById("wp-result-primary"),
    resultSecondary: document.getElementById("wp-result-secondary"),
    resultHint: document.getElementById("wp-result-hint"),
    baseRate: document.getElementById("base-rate"),
    baseQty: document.getElementById("base-qty"),
    baseUnit: document.getElementById("base-unit"),
    targetLabel: document.getElementById("wp-target-label"),
    targetPrefix: document.getElementById("wp-target-prefix"),
    targetInput: document.getElementById("target-input"),
    targetUnit: document.getElementById("target-unit"),
  };

  const pct = {
    calculateBtn: document.getElementById("pct-calculate-btn"),
    modeBtns: [...document.querySelectorAll("[data-pct-mode]")],
    resultCard: document.getElementById("pct-result-card"),
    resultLabel: document.getElementById("pct-result-label"),
    resultPrimary: document.getElementById("pct-result-primary"),
    resultSecondary: document.getElementById("pct-result-secondary"),
    resultHint: document.getElementById("pct-result-hint"),
    label1: document.getElementById("pct-label-1"),
    prefix1: document.getElementById("pct-prefix-1"),
    input1: document.getElementById("pct-field-1"),
    suffix1: document.getElementById("pct-suffix-1"),
    label2: document.getElementById("pct-label-2"),
    prefix2: document.getElementById("pct-prefix-2"),
    input2: document.getElementById("pct-field-2"),
    suffix2: document.getElementById("pct-suffix-2"),
  };

  function setActiveTab(tabId, updateHash = true) {
    const validTab = tabBtns.some((b) => b.dataset.tab === tabId)
      ? tabId
      : "weight-price";
    state.activeTab = validTab;

    tabBtns.forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.dataset.tab === validTab));
    });

    panels.forEach((panel) => {
      panel.classList.toggle("is-hidden", panel.dataset.tab !== validTab);
    });

    if (updateHash) {
      window.location.hash = validTab;
    }
  }

  function formatWeight(grams) {
    if (grams >= 1000) {
      return `${(grams / 1000).toFixed(DECIMALS)} kg`;
    }
    return `${grams.toFixed(DECIMALS)} g`;
  }

  function hideWpResult() {
    wp.resultCard.classList.add("is-hidden");
  }

  function setWpMode(mode) {
    state.wpMode = mode;
    wp.modeBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.wpMode === mode);
    });

    if (mode === "weight") {
      wp.resultLabel.textContent = "YOU GET";
      wp.targetLabel.textContent = "Budget";
      wp.targetPrefix.textContent = "₹";
      wp.targetPrefix.classList.remove("is-hidden");
      wp.targetUnit.classList.add("is-hidden");
    } else {
      wp.resultLabel.textContent = "TOTAL COST";
      wp.targetLabel.textContent = "Weight";
      wp.targetPrefix.classList.add("is-hidden");
      wp.targetUnit.classList.remove("is-hidden");
      wp.targetUnit.value = "1";
    }
    hideWpResult();
  }

  function calculateWp() {
    const rate = parseFloat(wp.baseRate.value);
    const baseQty = parseFloat(wp.baseQty.value);
    const baseUnitMult = parseFloat(wp.baseUnit.value);
    const target = parseFloat(wp.targetInput.value);
    const baseGrams = baseQty * baseUnitMult;

    wp.resultCard.classList.remove("is-hidden");

    if (!(rate > 0) || !(baseGrams > 0) || !(target >= 0) || Number.isNaN(target)) {
      wp.resultPrimary.textContent = "—";
      wp.resultSecondary.textContent = "Enter valid values";
      wp.resultHint.textContent = "";
      return;
    }

    const pricePerGram = rate / baseGrams;

    if (state.wpMode === "weight") {
      const grams = target / pricePerGram;
      const roundedTo5g = Math.round(grams / 5) * 5;
      wp.resultPrimary.textContent = formatWeight(grams);
      wp.resultSecondary.textContent = `${(grams / 1000).toFixed(DECIMALS)} kg`;
      wp.resultHint.textContent =
        Math.abs(grams - roundedTo5g) >= 1 && grams < 1000
          ? `Approx. ${roundedTo5g} g at stall`
          : "Exact match";
    } else {
      const grams = target * parseFloat(wp.targetUnit.value);
      const cost = grams * pricePerGram;
      wp.resultPrimary.textContent = `₹ ${cost.toFixed(DECIMALS)}`;
      wp.resultSecondary.textContent = `₹ ${Math.round(cost)} rounded`;
      wp.resultHint.textContent = `Rate: ₹${(pricePerGram * 1000).toFixed(DECIMALS)} / kg`;
    }
  }

  function hidePctResult() {
    pct.resultCard.classList.add("is-hidden");
  }

  function setPctMode(mode) {
    state.pctMode = mode;
    pct.modeBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.pctMode === mode);
    });

    pct.prefix1.textContent = "₹";
    pct.prefix1.classList.remove("is-hidden");
    pct.suffix1.classList.add("is-hidden");

    if (mode === "of-amount") {
      pct.label1.textContent = "Total Amount";
      pct.label2.textContent = "Percentage";
      pct.prefix2.classList.add("is-hidden");
      pct.suffix2.textContent = "%";
      pct.suffix2.classList.remove("is-hidden");
    } else {
      pct.label1.textContent = "Total Amount";
      pct.label2.textContent = "Part Amount";
      pct.prefix2.textContent = "₹";
      pct.prefix2.classList.remove("is-hidden");
      pct.suffix2.classList.add("is-hidden");
    }
    hidePctResult();
  }

  function calculatePct() {
    const first = parseFloat(pct.input1.value);  // Total Amount in both modes
    const second = parseFloat(pct.input2.value); // Percentage OR Part Amount

    pct.resultCard.classList.remove("is-hidden");

    if (Number.isNaN(first) || Number.isNaN(second) || first < 0 || second < 0) {
      pct.resultPrimary.textContent = "—";
      pct.resultSecondary.textContent = "Enter valid values";
      pct.resultHint.textContent = "";
      return;
    }

    if (state.pctMode === "of-amount") {
      const value = (second / 100) * first;
      pct.resultLabel.textContent = "VALUE";
      pct.resultPrimary.textContent = `₹ ${value.toFixed(DECIMALS)}`;
      pct.resultSecondary.textContent = `${second}% of ₹ ${first.toFixed(DECIMALS)}`;
      pct.resultHint.textContent = "";
    } else {
      if (!(first > 0)) {
        pct.resultPrimary.textContent = "—";
        pct.resultSecondary.textContent = "Total amount must be greater than 0";
        pct.resultHint.textContent = "";
        return;
      }
      const share = (second / first) * 100;
      pct.resultLabel.textContent = "PERCENTAGE";
      pct.resultPrimary.textContent = `${share.toFixed(DECIMALS)}%`;
      pct.resultSecondary.textContent = `₹ ${second.toFixed(DECIMALS)} of ₹ ${first.toFixed(DECIMALS)}`;
      pct.resultHint.textContent = "";
    }
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => setActiveTab(btn.dataset.tab));
  });
  window.addEventListener("hashchange", () => {
    setActiveTab(window.location.hash.replace(/^#/, ""), false);
  });

  wp.modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => setWpMode(btn.dataset.wpMode));
  });
  wp.calculateBtn.addEventListener("click", calculateWp);
  [wp.baseRate, wp.baseQty, wp.baseUnit, wp.targetInput, wp.targetUnit].forEach((el) => {
    el.addEventListener("input", hideWpResult);
    el.addEventListener("change", hideWpResult);
  });

  pct.modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => setPctMode(btn.dataset.pctMode));
  });
  pct.calculateBtn.addEventListener("click", calculatePct);
  [pct.input1, pct.input2].forEach((el) => {
    el.addEventListener("input", hidePctResult);
    el.addEventListener("change", hidePctResult);
  });

  wp.resetBtn.addEventListener("click", () => {
  document.querySelectorAll("input").forEach((input) => {
    input.value = "";
  });

  // Restore required default values and recalculate outputs
  wp.baseQty.value = "1";
  wp.baseUnit.value = "1000";
  setWpMode(state.wpMode);
  setPctMode(state.pctMode);
});

  setActiveTab(window.location.hash.replace(/^#/, ""), false);
})();