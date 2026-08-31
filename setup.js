(function () {
  "use strict";

  const businesses = window.REVIEWFLOW_BUSINESSES || {};
  let generatedBusiness = null;
  let generatedUrl = "";

  const elements = {
    form: document.querySelector("#businessForm"),
    existing: document.querySelector("#existingBusiness"),
    name: document.querySelector("#setupName"),
    type: document.querySelector("#setupType"),
    slug: document.querySelector("#setupSlug"),
    accent: document.querySelector("#setupAccent"),
    accentText: document.querySelector("#setupAccentText"),
    googleUrl: document.querySelector("#setupGoogleUrl"),
    whatsapp: document.querySelector("#setupWhatsapp"),
    topics: document.querySelector("#setupTopics"),
    baseUrl: document.querySelector("#setupBaseUrl"),
    error: document.querySelector("#setupError"),
    result: document.querySelector("#kitResult"),
    generatedUrl: document.querySelector("#generatedUrl"),
    copyUrl: document.querySelector("#copyUrl"),
    urlCopyStatus: document.querySelector("#urlCopyStatus"),
    openCustomerPage: document.querySelector("#openCustomerPage"),
    downloadConfig: document.querySelector("#downloadConfig"),
    qrCode: document.querySelector("#qrCode"),
    qrFallback: document.querySelector("#qrFallback"),
    downloadQr: document.querySelector("#downloadQr"),
    printTent: document.querySelector("#printTent"),
    printQrCode: document.querySelector("#printQrCode"),
    printBusinessName: document.querySelector("#printBusinessName"),
    resetSetup: document.querySelector("#resetSetup")
  };

  initialize();

  function initialize() {
    populateExistingBusinesses();
    elements.baseUrl.value = defaultBaseUrl();

    elements.name.addEventListener("input", () => {
      if (!elements.slug.dataset.manuallyEdited) {
        elements.slug.value = slugify(elements.name.value);
      }
    });
    elements.slug.addEventListener("input", () => {
      elements.slug.dataset.manuallyEdited = "true";
      elements.slug.value = slugify(elements.slug.value);
    });
    elements.accent.addEventListener("input", () => {
      elements.accentText.value = elements.accent.value;
    });
    elements.accentText.addEventListener("input", () => {
      if (isHexColor(elements.accentText.value)) {
        elements.accent.value = elements.accentText.value;
      }
    });
    elements.existing.addEventListener("change", loadExistingBusiness);
    elements.form.addEventListener("submit", generateKit);
    elements.copyUrl.addEventListener("click", copyGeneratedUrl);
    elements.downloadConfig.addEventListener("click", downloadConfiguration);
    elements.downloadQr.addEventListener("click", downloadQrCode);
    elements.printTent.addEventListener("click", () => window.print());
    elements.resetSetup.addEventListener("click", resetSetup);
  }

  function populateExistingBusinesses() {
    Object.keys(businesses)
      .filter((slug) => slug !== "demo")
      .sort((a, b) => businesses[a].name.localeCompare(businesses[b].name))
      .forEach((slug) => {
        const option = document.createElement("option");
        option.value = slug;
        option.textContent = businesses[slug].name;
        elements.existing.appendChild(option);
      });
  }

  function loadExistingBusiness() {
    const slug = elements.existing.value;
    if (!slug || !businesses[slug]) {
      clearForm();
      return;
    }

    const business = businesses[slug];
    elements.name.value = business.name || "";
    elements.type.value = business.type || "Local business";
    elements.slug.value = slug;
    elements.slug.dataset.manuallyEdited = "true";
    elements.accent.value = isHexColor(business.accent) ? business.accent : "#b94a24";
    elements.accentText.value = elements.accent.value;
    elements.googleUrl.value = business.googleReviewUrl || "";
    elements.whatsapp.value = business.whatsappNumber || "";
    elements.topics.value = Array.isArray(business.topics) ? business.topics.join(", ") : "";
  }

  function generateKit(event) {
    event.preventDefault();
    elements.error.hidden = true;
    elements.urlCopyStatus.textContent = "";

    const name = cleanText(elements.name.value);
    const slug = slugify(elements.slug.value);
    const googleReviewUrl = elements.googleUrl.value.trim();
    const baseUrl = normalizeBaseUrl(elements.baseUrl.value);
    const topics = [...new Set(elements.topics.value.split(",").map(cleanText).filter(Boolean))];
    const whatsappNumber = elements.whatsapp.value.replace(/\D/g, "");
    const accent = elements.accentText.value.trim().toLowerCase();

    const validationError = validateInput({
      name,
      slug,
      googleReviewUrl,
      baseUrl,
      topics,
      whatsappNumber,
      accent
    });

    if (validationError) {
      showError(validationError);
      return;
    }

    generatedBusiness = {
      slug,
      config: {
        name,
        type: elements.type.value,
        accent,
        googleReviewUrl,
        whatsappNumber,
        topics
      }
    };
    generatedUrl = `${baseUrl}?business=${encodeURIComponent(slug)}`;

    elements.generatedUrl.textContent = generatedUrl;
    elements.openCustomerPage.href = generatedUrl;
    elements.printBusinessName.textContent = name;
    renderQrCodes(generatedUrl);
    elements.result.hidden = false;
    elements.result.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderQrCodes(url) {
    elements.qrCode.replaceChildren();
    elements.printQrCode.replaceChildren();
    elements.qrFallback.hidden = true;

    if (typeof window.QRCode !== "function") {
      elements.qrFallback.hidden = false;
      elements.downloadQr.disabled = true;
      return;
    }

    const common = {
      text: url,
      colorDark: "#1f1f1f",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.H
    };

    new window.QRCode(elements.qrCode, { ...common, width: 240, height: 240 });
    new window.QRCode(elements.printQrCode, { ...common, width: 440, height: 440 });
    elements.downloadQr.disabled = false;
  }

  function validateInput(input) {
    if (!input.name) return "Enter the business name.";
    if (!input.slug) return "Enter a unique customer link name.";
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) {
      return "The customer link name can contain lowercase letters, numbers and single hyphens only.";
    }
    if (!isDirectGoogleReviewUrl(input.googleReviewUrl)) {
      return "Use the official direct Google review link: g.page/r/…/review or a local/writereview URL containing a placeid.";
    }
    if (!input.baseUrl) return "Enter your published GitHub Pages base URL.";
    try {
      const url = new URL(input.baseUrl);
      if (url.protocol !== "https:" && url.hostname !== "localhost") {
        return "Use an HTTPS GitHub Pages URL.";
      }
    } catch (_) {
      return "Enter a valid GitHub Pages base URL.";
    }
    if (!input.topics.length) return "Add at least one truthful review topic.";
    if (input.topics.length > 12) return "Keep the topic list to 12 items or fewer.";
    if (input.whatsappNumber && input.whatsappNumber.length < 8) {
      return "The WhatsApp number appears too short. Include the country code.";
    }
    if (!isHexColor(input.accent)) return "Enter a six-digit colour such as #b94a24.";
    return "";
  }

  function isDirectGoogleReviewUrl(value) {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase().replace(/^www\./, "");
      const path = url.pathname.toLowerCase();
      if (host === "g.page" && path.includes("/review")) return true;
      return (
        ["search.google.com", "google.com"].includes(host) &&
        path === "/local/writereview" &&
        url.searchParams.has("placeid")
      );
    } catch (_) {
      return false;
    }
  }

  async function copyGeneratedUrl() {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      elements.urlCopyStatus.textContent = "Copied.";
    } catch (_) {
      elements.urlCopyStatus.textContent = "Select and copy the URL above manually.";
    }
  }

  function downloadConfiguration() {
    if (!generatedBusiness) return;
    const updated = { ...businesses, [generatedBusiness.slug]: generatedBusiness.config };
    const source = `/* Public business configuration for ReviewFlow Static. */\n\nwindow.REVIEWFLOW_BUSINESSES = ${JSON.stringify(updated, null, 2)};\n`;
    downloadBlob("businesses.js", source, "text/javascript;charset=utf-8");
  }

  function downloadQrCode() {
    const sourceCanvas = elements.qrCode.querySelector("canvas");
    const sourceImage = elements.qrCode.querySelector("img");
    if (!sourceCanvas && !sourceImage) return;

    const output = document.createElement("canvas");
    const size = 900;
    const padding = 90;
    output.width = size;
    output.height = size;
    const context = output.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, size, size);
    context.imageSmoothingEnabled = false;

    const imageSource = sourceCanvas || sourceImage;
    context.drawImage(imageSource, padding, padding, size - padding * 2, size - padding * 2);

    const anchor = document.createElement("a");
    anchor.href = output.toDataURL("image/png");
    anchor.download = `${generatedBusiness.slug}-review-qr.png`;
    anchor.click();
  }

  function resetSetup() {
    elements.result.hidden = true;
    generatedBusiness = null;
    generatedUrl = "";
    clearForm();
    elements.existing.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearForm() {
    elements.form.reset();
    elements.type.value = "Café";
    elements.accent.value = "#b94a24";
    elements.accentText.value = "#b94a24";
    elements.topics.value =
      "Food quality, Taste, Service, Cleanliness, Value for money, Ambience, Portion size, Speed";
    elements.baseUrl.value = defaultBaseUrl();
    delete elements.slug.dataset.manuallyEdited;
    elements.error.hidden = true;
  }

  function showError(message) {
    elements.error.textContent = message;
    elements.error.hidden = false;
    elements.error.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function defaultBaseUrl() {
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      return new URL("./", window.location.href).href;
    }
    return "https://YOUR-USERNAME.github.io/reviewflow-static/";
  }

  function normalizeBaseUrl(value) {
    const cleaned = value.trim().split("?")[0].split("#")[0];
    return cleaned ? (cleaned.endsWith("/") ? cleaned : `${cleaned}/`) : "";
  }

  function slugify(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
  }

  function cleanText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function isHexColor(value) {
    return /^#[0-9a-f]{6}$/i.test(String(value || ""));
  }

  function downloadBlob(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
})();
