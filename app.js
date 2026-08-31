(function () {
  "use strict";

  const ratings = [
    { value: 1, stars: "★", label: "Very poor" },
    { value: 2, stars: "★★", label: "Could be better" },
    { value: 3, stars: "★★★", label: "Okay" },
    { value: 4, stars: "★★★★", label: "Good" },
    { value: 5, stars: "★★★★★", label: "Excellent" }
  ];

  const state = {
    rating: 0,
    positive: new Set(),
    improvement: new Set()
  };

  const elements = {
    demoBanner: document.querySelector("#demoBanner"),
    brandMark: document.querySelector("#brandMark"),
    businessType: document.querySelector("#businessType"),
    businessName: document.querySelector("#businessName"),
    progressWrap: document.querySelector("#progressWrap"),
    progressLabel: document.querySelector("#progressLabel"),
    progressHint: document.querySelector("#progressHint"),
    progressBar: document.querySelector("#progressBar"),
    progressTrack: document.querySelector(".progress-track"),
    errorState: document.querySelector("#errorState"),
    stepRating: document.querySelector("#stepRating"),
    stepDetails: document.querySelector("#stepDetails"),
    stepReview: document.querySelector("#stepReview"),
    ratingChoices: document.querySelector("#ratingChoices"),
    ratingContinue: document.querySelector("#ratingContinue"),
    positiveTopics: document.querySelector("#positiveTopics"),
    improvementTopics: document.querySelector("#improvementTopics"),
    customerNote: document.querySelector("#customerNote"),
    characterCount: document.querySelector("#characterCount"),
    detailError: document.querySelector("#detailError"),
    createDraft: document.querySelector("#createDraft"),
    reviewDraft: document.querySelector("#reviewDraft"),
    draftCharacterCount: document.querySelector("#draftCharacterCount"),
    copyDraft: document.querySelector("#copyDraft"),
    copyStatus: document.querySelector("#copyStatus"),
    googleContinue: document.querySelector("#googleContinue"),
    whatsappFeedback: document.querySelector("#whatsappFeedback"),
    startOver: document.querySelector("#startOver")
  };

  const params = new URLSearchParams(window.location.search);
  const requestedSlug = (params.get("business") || "demo").trim().toLowerCase();
  const businesses = window.REVIEWFLOW_BUSINESSES || {};
  const business = businesses[requestedSlug];

  if (!business) {
    showConfigurationError();
    return;
  }

  const isDemo = requestedSlug === "demo";
  const googleReady = isDirectGoogleReviewUrl(business.googleReviewUrl || "");
  applyBusinessBranding();
  renderRatings();
  renderTopics();
  bindEvents();
  showStep("rating");

  function applyBusinessBranding() {
    const accent = safeColor(business.accent) || "#b94a24";
    document.documentElement.style.setProperty("--accent", accent);
    document.title = `Share your experience · ${business.name}`;
    elements.businessName.textContent = business.name;
    elements.businessType.textContent = business.type || "Local business";
    elements.brandMark.textContent = initials(business.name);
    elements.demoBanner.hidden = !isDemo;

    if (business.whatsappNumber) {
      elements.whatsappFeedback.hidden = false;
    }

    if (!googleReady) {
      document.querySelectorAll(".direct-google").forEach((button) => {
        button.textContent = isDemo
          ? "Google handoff is disabled in demo mode"
          : "Google review link needs configuration";
        button.disabled = true;
      });
      elements.googleContinue.disabled = true;
      elements.googleContinue.textContent = isDemo
        ? "Add a Google review link before publishing"
        : "Google review link needs configuration";
    }
  }

  function renderRatings() {
    const fragment = document.createDocumentFragment();
    ratings.forEach((rating) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "rating-choice";
      button.dataset.rating = String(rating.value);
      button.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-label", `${rating.value} out of 5 — ${rating.label}`);
      button.innerHTML = `
        <span class="rating-stars" aria-hidden="true">${rating.stars}</span>
        <span class="rating-meta">
          <strong>${rating.value}/5</strong>
          <small>${rating.label}</small>
        </span>
        <span class="rating-check" aria-hidden="true">✓</span>
      `;
      button.addEventListener("click", () => chooseRating(rating.value));
      fragment.appendChild(button);
    });
    elements.ratingChoices.appendChild(fragment);
  }

  function renderTopics() {
    const topics = Array.isArray(business.topics) ? business.topics : [];
    elements.positiveTopics.replaceChildren(...topics.map((topic) => topicButton(topic, "positive")));
    elements.improvementTopics.replaceChildren(
      ...topics.map((topic) => topicButton(topic, "improvement"))
    );
  }

  function topicButton(topic, sentiment) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `topic-chip ${sentiment}`;
    button.textContent = topic;
    button.dataset.topic = topic;
    button.dataset.sentiment = sentiment;
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => toggleTopic(topic, sentiment));
    return button;
  }

  function bindEvents() {
    elements.ratingContinue.addEventListener("click", () => showStep("details"));
    elements.createDraft.addEventListener("click", createReviewDraft);
    elements.customerNote.addEventListener("input", () => {
      elements.characterCount.textContent = String(elements.customerNote.value.length);
      elements.detailError.hidden = true;
    });
    elements.reviewDraft.addEventListener("input", updateDraftCount);
    elements.copyDraft.addEventListener("click", copyReview);
    elements.googleContinue.addEventListener("click", continueToGoogle);
    elements.startOver.addEventListener("click", resetFlow);

    document.querySelectorAll(".direct-google").forEach((button) => {
      button.addEventListener("click", openGoogleReview);
    });

    document.querySelectorAll("[data-back]").forEach((button) => {
      button.addEventListener("click", () => showStep(button.dataset.back));
    });
  }

  function chooseRating(value) {
    state.rating = value;
    elements.ratingContinue.disabled = false;
    elements.ratingChoices.querySelectorAll(".rating-choice").forEach((button) => {
      const selected = Number(button.dataset.rating) === value;
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function toggleTopic(topic, sentiment) {
    const selectedSet = sentiment === "positive" ? state.positive : state.improvement;
    const oppositeSet = sentiment === "positive" ? state.improvement : state.positive;

    if (selectedSet.has(topic)) {
      selectedSet.delete(topic);
    } else {
      selectedSet.add(topic);
      oppositeSet.delete(topic);
    }

    syncTopicButtons();
    elements.detailError.hidden = true;
  }

  function syncTopicButtons() {
    document.querySelectorAll(".topic-chip").forEach((button) => {
      const set = button.dataset.sentiment === "positive" ? state.positive : state.improvement;
      const selected = set.has(button.dataset.topic);
      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function createReviewDraft() {
    const note = cleanText(elements.customerNote.value);
    if (!state.positive.size && !state.improvement.size && !note) {
      elements.detailError.hidden = false;
      elements.detailError.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }

    const draft = buildDraft({
      name: business.name,
      rating: state.rating,
      positive: [...state.positive],
      improvement: [...state.improvement],
      note
    });

    elements.reviewDraft.value = draft;
    updateDraftCount();
    elements.copyStatus.textContent = "";
    updateWhatsappLink(draft);
    showStep("review");
  }

  function buildDraft(input) {
    const openings = {
      1: `I was disappointed with my recent experience at ${input.name}.`,
      2: `My recent experience at ${input.name} could have been better.`,
      3: `My recent experience at ${input.name} was mixed.`,
      4: `I had a good experience at ${input.name}.`,
      5: `I had an excellent experience at ${input.name}.`
    };

    const parts = [openings[input.rating] || `I recently visited ${input.name}.`];

    if (input.positive.length) {
      parts.push(`${formatList(input.positive)} ${input.positive.length === 1 ? "was" : "were"} a highlight.`);
    }

    if (input.improvement.length) {
      parts.push(`${formatList(input.improvement)} could be improved.`);
    }

    if (input.note) {
      parts.push(ensureSentence(input.note));
    }

    const closings = {
      1: "I hope the team takes this feedback into consideration.",
      2: "I hope these points improve for future visits.",
      3: "There were some good points, but there is also room to improve.",
      4: "Overall, I appreciated the visit.",
      5: "Overall, I would happily visit again."
    };
    parts.push(closings[input.rating]);

    return parts.filter(Boolean).join(" ");
  }

  function showStep(step) {
    const map = {
      rating: { number: 1, hint: "Your experience", element: elements.stepRating },
      details: { number: 2, hint: "What stood out", element: elements.stepDetails },
      review: { number: 3, hint: "Review your words", element: elements.stepReview }
    };
    const current = map[step] || map.rating;

    Object.values(map).forEach((item) => {
      item.element.hidden = item !== current;
    });

    elements.progressLabel.textContent = `Step ${current.number} of 3`;
    elements.progressHint.textContent = current.hint;
    elements.progressBar.style.width = `${(current.number / 3) * 100}%`;
    elements.progressTrack.setAttribute("aria-valuenow", String(current.number));
    document.querySelector(".review-card").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function copyReview() {
    const copied = await copyText(elements.reviewDraft.value);
    elements.copyStatus.textContent = copied
      ? "Copied — you can paste it on Google."
      : "Select the text and copy it manually.";
    elements.copyStatus.classList.toggle("copy-error", !copied);
  }

  async function continueToGoogle() {
    if (!googleReady) return;
    await copyReview();
    openGoogleReview();
  }

  function openGoogleReview() {
    if (!googleReady) return;
    const opened = window.open(business.googleReviewUrl, "_blank", "noopener,noreferrer");
    if (!opened) {
      window.location.assign(business.googleReviewUrl);
    }
  }

  function updateWhatsappLink(draft) {
    if (!business.whatsappNumber) return;
    const number = String(business.whatsappNumber).replace(/\D/g, "");
    if (!number) return;
    const message = `Private feedback for ${business.name}:\n\n${draft}`;
    elements.whatsappFeedback.href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  function resetFlow() {
    state.rating = 0;
    state.positive.clear();
    state.improvement.clear();
    elements.customerNote.value = "";
    elements.reviewDraft.value = "";
    elements.characterCount.textContent = "0";
    elements.draftCharacterCount.textContent = "0";
    elements.copyStatus.textContent = "";
    elements.detailError.hidden = true;
    elements.ratingContinue.disabled = true;
    elements.ratingChoices.querySelectorAll(".rating-choice").forEach((button) => {
      button.classList.remove("selected");
      button.setAttribute("aria-pressed", "false");
    });
    syncTopicButtons();
    showStep("rating");
  }

  function showConfigurationError() {
    elements.businessName.textContent = "Review link unavailable";
    elements.businessType.textContent = "Configuration needed";
    elements.brandMark.textContent = "!";
    elements.progressWrap.hidden = true;
    elements.stepRating.hidden = true;
    elements.stepDetails.hidden = true;
    elements.stepReview.hidden = true;
    elements.errorState.hidden = false;
  }

  function updateDraftCount() {
    elements.draftCharacterCount.textContent = String(elements.reviewDraft.value.length);
  }

  async function copyText(value) {
    if (!value) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (_) {
      // Fall through to the browser-compatible selection method.
    }

    try {
      elements.reviewDraft.focus();
      elements.reviewDraft.select();
      return document.execCommand("copy");
    } catch (_) {
      return false;
    }
  }

  function isDirectGoogleReviewUrl(value) {
    if (!value) return false;
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase().replace(/^www\./, "");
      const path = url.pathname.toLowerCase();
      if (host === "g.page" && path.includes("/review")) return true;
      if (
        ["search.google.com", "google.com"].includes(host) &&
        path === "/local/writereview" &&
        url.searchParams.has("placeid")
      ) {
        return true;
      }
      return false;
    } catch (_) {
      return false;
    }
  }

  function formatList(items) {
    const normalized = items.map((item) => item.toLowerCase());
    if (normalized.length === 1) return capitalize(normalized[0]);
    if (normalized.length === 2) return capitalize(`${normalized[0]} and ${normalized[1]}`);
    return capitalize(`${normalized.slice(0, -1).join(", ")}, and ${normalized.at(-1)}`);
  }

  function ensureSentence(value) {
    const cleaned = cleanText(value);
    if (!cleaned) return "";
    return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
  }

  function cleanText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function initials(value) {
    return String(value || "RF")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  }

  function safeColor(value) {
    return /^#[0-9a-f]{6}$/i.test(String(value || "")) ? value : "";
  }

  function capitalize(value) {
    return value ? value[0].toUpperCase() + value.slice(1) : value;
  }
})();
