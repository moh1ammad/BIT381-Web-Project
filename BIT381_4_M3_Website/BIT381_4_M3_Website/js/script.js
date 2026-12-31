/* SkillHub - M3 JavaScript (client-side only, no server, no storage)
   Features: service filter + search (FR2), details page (FR3), cost estimator (FR4),
   booking validation + confirmation (FR5), contact validation (FR6). */
"use strict";

/* ---------- Shared data (synthetic) ---------- */
const MAX_HOURS = 20;

const SERVICES = [
  { id: "tutoring", name: "Java & Web Development Tutoring", category: "Tutoring", rate: 5,
    subtitle: "Peer Programming & HTML/CSS Support",
    provider: "Ahmad K. (4th Year Computer Science, Yarmouk University)",
    description: "Includes step-by-step code walkthroughs, lab debugging assistance, and structured study notes tailored to BIT courses.",
    mode: "On-Campus Library / Online", image: "images/tutoring.png",
    alt: "Java and Web Development Tutoring Session" },
  { id: "design", name: "Event Posters & Club Branding", category: "Graphic Design", rate: 8,
    subtitle: "Posters, Logos & Social Graphics",
    provider: "Sara M. (Design Student, Yarmouk University)",
    description: "High-resolution posters, club logos and social media graphics, delivered as editable files with one free revision.",
    mode: "Online / Design Studio", image: "images/design.png",
    alt: "Graphic Design Posters and Logos" },
  { id: "photography", name: "Campus & Graduation Photography", category: "Photography", rate: 12,
    subtitle: "Outdoor Portraits & Event Sessions",
    provider: "Omar R. (Media Student, Yarmouk University)",
    description: "Outdoor campus portrait and event sessions with lightly edited photos delivered through a shared folder.",
    mode: "On-Campus", image: "images/photography.png",
    alt: "Campus and Graduation Photography" },
  { id: "language", name: "English Conversation & Presentation", category: "Language Practice", rate: 4,
    subtitle: "Fluency Practice for Interviews and Seminars",
    provider: "Lina H. (English Major, Yarmouk University)",
    description: "Speaking practice, pronunciation feedback and rehearsal of seminar presentations and job interviews.",
    mode: "On-Campus Cafeteria / Online", image: "images/language.png",
    alt: "English Language Conversation Practice" },
  { id: "cv", name: "Internship CV & Cover Letter Review", category: "CV Review", rate: 3,
    subtitle: "ATS-Friendly Resume Structuring",
    provider: "Tariq N. (CIS Senior, Yarmouk University)",
    description: "Clean, ATS-friendly resume structuring with written feedback on your CV and cover letter.",
    mode: "Online", image: "images/cv-review.png",
    alt: "Student CV and Resume Review" }
];

/* ---------- Helper functions ---------- */
function getService(id) {
  return SERVICES.find(function (s) { return s.id === id; }) || null;
}

function calculateCost(rate, hours) {
  return rate * hours;
}

function formatJOD(value) {
  return value.toFixed(2) + " JOD";
}

/* Returns an integer 1..MAX_HOURS, or null when the input is not valid. */
function parseHours(raw) {
  const text = String(raw).trim();
  if (!/^\d+$/.test(text)) { return null; }
  const n = Number(text);
  return (n >= 1 && n <= MAX_HOURS) ? n : null;
}

function todayString() {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mm + "-" + dd;
}

/* Shows or clears the error text under a field (element id = fieldId + "-error"). */
function showFieldError(input, message) {
  const err = document.getElementById(input.id + "-error");
  if (err) { err.textContent = message; }
  input.classList.toggle("invalid", message !== "");
  input.setAttribute("aria-invalid", message !== "" ? "true" : "false");
}

/* rules: [{ id: "field-id", check: function (value) { return "" or "error message"; } }]
   Returns true when every field is valid; focuses the first invalid field. */
function validateForm(rules) {
  let firstInvalid = null;
  rules.forEach(function (rule) {
    const input = document.getElementById(rule.id);
    const message = rule.check(input.value.trim());
    showFieldError(input, message);
    if (message && !firstInvalid) { firstInvalid = input; }
  });
  if (firstInvalid) { firstInvalid.focus(); }
  return firstInvalid === null;
}

function clearErrors(rules) {
  rules.forEach(function (rule) {
    showFieldError(document.getElementById(rule.id), "");
  });
}

/* Cost estimate shared by the details page and the booking page. */
function updateEstimate(serviceSelect, hoursInput, outputEl) {
  const service = getService(serviceSelect.value);
  const hours = parseHours(hoursInput.value);
  if (!service) { outputEl.textContent = "Please select a service."; return; }
  if (hours === null) {
    outputEl.textContent = "Enter whole hours between 1 and " + MAX_HOURS + " to see the estimate.";
    return;
  }
  outputEl.textContent = "Estimated Total Cost: " + formatJOD(calculateCost(service.rate, hours)) +
    " (" + hours + " h x " + service.rate + " JOD)";
}

/* ---------- Page: services.html (FR1, FR2) ---------- */
function initServiceFilter() {
  const buttons = document.querySelectorAll(".filter-bar button[data-filter]");
  const cards = document.querySelectorAll("#service-grid .card");
  if (!buttons.length || !cards.length) { return; }

  const search = document.getElementById("service-search");
  const count = document.getElementById("result-count");
  const empty = document.getElementById("no-results");
  let activeCategory = "all";

  function applyFilter() {
    const query = search ? search.value.trim().toLowerCase() : "";
    let visible = 0;
    cards.forEach(function (card) {
      const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
      const matchesText = card.textContent.toLowerCase().indexOf(query) !== -1;
      const show = matchesCategory && matchesText;
      card.hidden = !show;
      if (show) { visible++; }
    });
    count.textContent = "Showing " + visible + " of " + cards.length + " services";
    empty.hidden = visible !== 0;
  }

  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeCategory = btn.dataset.filter;
      buttons.forEach(function (b) {
        const on = b === btn;
        b.classList.toggle("active-filter", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyFilter();
    });
  });
  if (search) { search.addEventListener("input", applyFilter); }
  applyFilter();
}

/* ---------- Page: service-details.html (FR3, FR4) ---------- */
function initDetailsPage() {
  const form = document.getElementById("estimator-form");
  if (!form) { return; }

  const params = new URLSearchParams(window.location.search);
  const service = getService(params.get("id")) || SERVICES[0];

  document.title = "SkillHub | " + service.name;
  document.getElementById("detail-title").textContent = "Service Details: " + service.name + " (FR3)";
  const img = document.getElementById("detail-image");
  img.src = service.image;
  img.alt = service.alt;
  document.getElementById("detail-badge").textContent = "Category: " + service.category;
  document.getElementById("detail-subtitle").textContent = service.subtitle;
  document.getElementById("detail-provider").textContent = service.provider;
  document.getElementById("detail-description").textContent = service.description;
  document.getElementById("detail-option").textContent = service.name;
  document.getElementById("detail-rate").textContent = service.rate + " JOD / hour";
  document.getElementById("detail-mode").textContent = service.mode;

  const select = document.getElementById("est-service");
  const hours = document.getElementById("est-hours");
  const output = document.getElementById("est-result");
  select.value = service.id;

  function refresh() { updateEstimate(select, hours, output); }
  select.addEventListener("change", refresh);
  hours.addEventListener("input", refresh);
  refresh();

  form.addEventListener("submit", function (e) {
    if (parseHours(hours.value) === null) {
      e.preventDefault();
      showFieldError(hours, "Enter whole hours between 1 and " + MAX_HOURS + ".");
      hours.focus();
    } else {
      showFieldError(hours, "");
    }
  });
}

/* ---------- Page: booking.html (FR4, FR5) ---------- */
function initBookingForm() {
  const form = document.getElementById("booking-form");
  if (!form) { return; }

  const select = document.getElementById("selected-service");
  const hours = document.getElementById("booking-hours");
  const date = document.getElementById("preferred-date");
  const output = document.getElementById("booking-cost");
  const confirmBox = document.getElementById("booking-confirmation");
  let bookingCounter = 0;

  date.min = todayString();

  /* Pre-fill from the estimator (booking.html?service=tutoring&hours=3) */
  const params = new URLSearchParams(window.location.search);
  if (getService(params.get("service"))) { select.value = params.get("service"); }
  if (parseHours(params.get("hours") || "") !== null) { hours.value = params.get("hours"); }

  function refresh() { updateEstimate(select, hours, output); }
  select.addEventListener("change", refresh);
  hours.addEventListener("input", refresh);
  refresh();

  const rules = [
    { id: "student-name", check: function (v) {
        if (v === "") { return "Please enter your full name."; }
        return /^[\p{L}\s.'-]{3,}$/u.test(v) ? "" : "Name must be at least 3 letters and contain no digits.";
    } },
    { id: "university-id", check: function (v) {
        if (v === "") { return "Please enter your university ID."; }
        return /^\d{10}$/.test(v) ? "" : "University ID must be exactly 10 digits.";
    } },
    { id: "booking-hours", check: function (v) {
        return parseHours(v) !== null ? "" : "Hours must be a whole number between 1 and " + MAX_HOURS + ".";
    } },
    { id: "preferred-date", check: function (v) {
        if (v === "") { return "Please choose a preferred date."; }
        return v >= todayString() ? "" : "The date cannot be in the past.";
    } }
  ];

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    confirmBox.hidden = true;
    if (!validateForm(rules)) { return; }

    const service = getService(select.value);
    const h = parseHours(hours.value);
    bookingCounter++;
    const ref = "SH-" + date.value.replace(/-/g, "") + "-" + String(bookingCounter).padStart(3, "0");

    /* textContent only: user input is never inserted as HTML */
    confirmBox.textContent = "";
    const title = document.createElement("strong");
    title.textContent = "Booking request received (simulation - no data was sent).";
    const details = document.createElement("p");
    details.textContent = document.getElementById("student-name").value.trim() + " requested " +
      service.name + " for " + h + " hour(s) on " + date.value + ". Estimated cost: " +
      formatJOD(calculateCost(service.rate, h)) + ". Reference: " + ref + ".";
    confirmBox.appendChild(title);
    confirmBox.appendChild(details);
    confirmBox.hidden = false;
    confirmBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

    form.reset();
    clearErrors(rules);
    refresh();
  });

  form.addEventListener("reset", function () {
    /* run after the browser restores default values */
    setTimeout(function () { clearErrors(rules); refresh(); }, 0);
  });
}

/* ---------- Page: contact.html (FR6) ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) { return; }
  const confirmBox = document.getElementById("contact-confirmation");

  const rules = [
    { id: "contact-name", check: function (v) {
        if (v === "") { return "Please enter your name."; }
        return /^[\p{L}\s.'-]{3,}$/u.test(v) ? "" : "Name must be at least 3 letters and contain no digits.";
    } },
    { id: "contact-email", check: function (v) {
        if (v === "") { return "Please enter your university email."; }
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email such as example@ses.yu.edu.jo.";
    } },
    { id: "contact-subject", check: function (v) {
        return v.length >= 3 ? "" : "Subject must be at least 3 characters.";
    } },
    { id: "contact-message", check: function (v) {
        return v.length >= 10 ? "" : "Message must be at least 10 characters (" + v.length + " entered).";
    } }
  ];

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    confirmBox.hidden = true;
    if (!validateForm(rules)) { return; }
    confirmBox.textContent = "Thank you, " + document.getElementById("contact-name").value.trim() +
      ". Your message was received (simulation - no data was sent).";
    confirmBox.hidden = false;
    form.reset();
    clearErrors(rules);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  initServiceFilter();
  initDetailsPage();
  initBookingForm();
  initContactForm();
});
