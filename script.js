(function () {
  const config = window.GCS || {};
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  function openLightbox(button) {
    if (!lightbox || !lightboxImage || !lightboxCaption) return;
    const img = button.querySelector("img");
    lightboxImage.src = button.getAttribute("data-full") || (img ? img.src : "");
    lightboxImage.alt = img ? img.alt : "";
    lightboxCaption.textContent = button.getAttribute("data-caption") || (img ? img.alt : "");
    if (typeof lightbox.showModal === "function") lightbox.showModal();
  }

  document.querySelectorAll(".photo-open").forEach(function (button) {
    button.addEventListener("click", function () {
      openLightbox(button);
    });
  });

  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener("click", function () {
      lightbox.close();
    });
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) lightbox.close();
    });
  }

  const form = document.getElementById("quote-form");
  const confirmPanel = document.getElementById("quote-confirm");
  const status = document.getElementById("form-status");
  const summary = document.getElementById("confirm-summary");
  const confirmCopy = document.getElementById("confirm-copy");
  const copyBtn = document.getElementById("copy-inquiry");
  const emailLink = document.getElementById("email-inquiry");
  const resetBtn = document.getElementById("reset-inquiry");
  if (!form || !confirmPanel) return;

  const fields = {
    name: document.getElementById("name"),
    email: document.getElementById("email"),
    eventDate: document.getElementById("event-date"),
    venue: document.getElementById("venue"),
    details: document.getElementById("details"),
  };

  function setError(id, message) {
    const node = document.getElementById(id);
    if (!node) return;
    node.hidden = !message;
    node.textContent = message || "";
  }

  function selectedServices() {
    return Array.prototype.map.call(
      form.querySelectorAll('input[name="services"]:checked'),
      function (input) {
        return input.value;
      }
    );
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function validate() {
    let ok = true;
    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const eventDate = fields.eventDate.value;
    const venue = fields.venue.value.trim();
    const details = fields.details.value.trim();
    const services = selectedServices();

    setError("name-error", name ? "" : "Enter your name.");
    if (!name) ok = false;

    if (!email) {
      setError("email-error", "Enter your email address.");
      ok = false;
    } else if (!isEmail(email)) {
      setError("email-error", "Enter a valid email address.");
      ok = false;
    } else {
      setError("email-error", "");
    }

    setError("event-date-error", eventDate ? "" : "Choose the event date.");
    if (!eventDate) ok = false;

    setError("venue-error", venue ? "" : "Enter the venue or location.");
    if (!venue) ok = false;

    setError("services-error", services.length ? "" : "Select at least one service.");
    if (!services.length) ok = false;

    setError("details-error", details ? "" : "Describe the project.");
    if (!details) ok = false;

    return ok;
  }

  function inquiryText() {
    return [
      "Gold Coast Stages project inquiry",
      "Name: " + fields.name.value.trim(),
      "Email: " + fields.email.value.trim(),
      "Event date: " + fields.eventDate.value,
      "Venue / location: " + fields.venue.value.trim(),
      "Services: " + selectedServices().join(", "),
      "Project details: " + fields.details.value.trim(),
    ].join("\n");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    status.textContent = "";

    if (form.companyWebsite && form.companyWebsite.value) {
      return;
    }

    if (!validate()) {
      status.textContent = "Please correct the highlighted fields.";
      const firstInvalid = form.querySelector(".field-error:not([hidden])");
      if (firstInvalid) {
        const field = firstInvalid.previousElementSibling;
        if (field && typeof field.focus === "function") field.focus();
      }
      return;
    }

    const text = inquiryText();
    const businessEmail = config.email || "Goldcoaststages@gmail.com";
    summary.textContent = text;
    form.hidden = true;
    confirmPanel.hidden = false;
    confirmCopy.textContent =
      "Thank you, " +
      fields.name.value.trim() +
      ". Your inquiry is ready to send to Gold Coast Stages at " +
      businessEmail +
      ". We will follow up at " +
      fields.email.value.trim() +
      ".";
    if (emailLink) {
      emailLink.href =
        "mailto:" +
        businessEmail +
        "?subject=" +
        encodeURIComponent("Quote request from " + fields.name.value.trim()) +
        "&body=" +
        encodeURIComponent(text);
    }

    const confirmTitle = document.getElementById("confirm-title");
    if (confirmTitle && typeof confirmTitle.focus === "function") confirmTitle.focus();
    confirmPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const text = summary.textContent || "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            copyBtn.textContent = "Copied";
          },
          function () {
            copyBtn.textContent = "Copy failed";
          }
        );
      } else {
        copyBtn.textContent = "Select the summary to copy";
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      form.reset();
      form.hidden = false;
      confirmPanel.hidden = true;
      if (copyBtn) copyBtn.textContent = "Copy inquiry";
      status.textContent = "";
      fields.name.focus();
    });
  }
})();
