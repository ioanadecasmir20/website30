const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

const state = { mobileOpen: false, toastTimer: null };

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toast.classList.remove("show"), 3800);
}

function toggleMobile() {
  state.mobileOpen = !state.mobileOpen;
  const panel = $("#mobilepanel");
  const btn = $("#burger");
  if (!panel || !btn) return;
  panel.hidden = !state.mobileOpen;
  btn.setAttribute("aria-expanded", String(state.mobileOpen));
}
function closeMobile() {
  if (!state.mobileOpen) return;
  state.mobileOpen = false;
  const panel = $("#mobilepanel");
  const btn = $("#burger");
  panel.hidden = true;
  btn.setAttribute("aria-expanded", "false");
}

function setupMobile() {
  const btn = $("#burger");
  if (!btn) return;
  btn.addEventListener("click", toggleMobile);
  $$("#mobilepanel a").forEach(a => a.addEventListener("click", closeMobile));
}

function setupReveal() {
  const items = $$(".reveal");
  if (!items.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("is-visible"); });
  }, { threshold: 0.15 });
  items.forEach(el => io.observe(el));
}

function setupActiveLinks() {
  const sections = $$("section[id]");
  const links = $$('a[data-link]');
  if (!sections.length || !links.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const id = e.target.getAttribute("id");
      links.forEach(a => {
        const isActive = a.getAttribute("href") === `#${id}`;
        a.style.background = isActive ? "rgba(255,255,255,.08)" : "";
        a.style.color = isActive ? "var(--white)" : "";
      });
    });
  }, { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 });

  sections.forEach(s => io.observe(s));
}

function buildMailto({ name, email, phone, service, message }) {
  const to = "info@redsecuritylondon.co.uk";
  const subject = `Security enquiry — ${service || "General"}${name ? " — " + name : ""}`;
  const lines = [
    "Hello Red Security London,",
    "",
    "I'd like to enquire about security services.",
    "",
    `Name: ${name || "-"}`,
    `Email: ${email || "-"}`,
    `Phone: ${phone || "-"}`,
    `Service: ${service || "-"}`,
    "",
    "Message:",
    message || "-",
    "",
    "Sent from the website enquiry form."
  ];
  const body = lines.join("\n");
  const params = new URLSearchParams({ subject, body });
  return `mailto:${to}?${params.toString()}`;
}

function setupContactForm() {
  const form = $("#enquiryForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = $("#name").value.trim();
    const email = $("#email").value.trim();
    const phone = $("#phone").value.trim();
    const service = $("#service").value;
    const message = $("#message").value.trim();
    const consent = $("#consent").checked;

    if (!name || !email || !message) return showToast("Please fill in your name, email, and message.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast("Please enter a valid email address.");
    if (!consent) return showToast("Please confirm you consent to being contacted.");

    window.location.href = buildMailto({ name, email, phone, service, message });
    showToast("Opening your email app with a prefilled message…");
    form.reset();
  });
}

function setupYear() {
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();
}

setupMobile();
setupReveal();
setupActiveLinks();
setupContactForm();
setupYear();
