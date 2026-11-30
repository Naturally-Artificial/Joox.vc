// ---------------------------------------------------------------------------
// Joox.vc — the site's only script, on every page. It asks about analytics
// cookies, eases the sections in and sends the pitch form.
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Cookie consent. Analytics loads only after the visitor accepts — nothing is
// requested from Google before that, and declining leaves the site with no
// cookies at all. The choice itself lives in localStorage rather than a cookie,
// so storing it doesn't require the very consent it records.
// (The same mechanism as on naturallyartificial.com.)
// ---------------------------------------------------------------------------

// The Google tag issued for joox.vc. It carries the Google Analytics counter
// (G-22TX2YL723), which is configured in Google's interface, not here. While
// this is empty the banner still works and nothing is ever loaded.
const ANALYTICS_ID = "GTM-5PR2ZHL6";

const CONSENT_KEY = "joox-cookie-consent";

const readConsent = () => {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null; // private mode, or storage blocked
  }
};

const saveConsent = (value) => {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* nothing we can do — the visitor simply gets asked again */
  }
};

function loadAnalytics() {
  if (!ANALYTICS_ID || window.__analyticsLoaded) return;
  window.__analyticsLoaded = true;

  // Google's own snippet for this tag, minus the <script> wrappers.
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  // The banner asks about counting visits and nothing else, so that is all
  // the tag is told it may do: the advertising signals stay off whatever is
  // switched on later in the Analytics settings.
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  gtag("js", new Date());

  const tag = document.createElement("script");
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtm.js?id=${ANALYTICS_ID}`;
  document.head.appendChild(tag);
}

function showConsentBanner() {
  if (document.querySelector(".consent")) return;

  const bar = document.createElement("div");
  bar.className = "consent";
  bar.setAttribute("role", "dialog");
  bar.setAttribute("aria-label", "Cookies");
  bar.innerHTML = `
    <p class="consent__text">We'd like to count visits to this site. That is all the analytics cookies are used for here — nothing personal, nothing sold. <a href="/privacy">How we handle data</a></p>
    <div class="consent__actions">
      <button class="btn btn--ghost btn--sm" type="button" data-consent="denied">Decline</button>
      <button class="btn btn--primary btn--sm" type="button" data-consent="granted">Accept</button>
    </div>`;

  bar.querySelectorAll("[data-consent]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const choice = btn.dataset.consent;
      saveConsent(choice);
      bar.remove();
      if (choice === "granted") loadAnalytics();
    });
  });

  document.body.appendChild(bar);
}

const consent = readConsent();
if (consent === "granted") {
  loadAnalytics();
} else if (consent !== "denied") {
  showConsentBanner();
}

// lets the privacy page offer a way to change the answer
const consentReset = document.getElementById("consent-reset");
if (consentReset) {
  consentReset.addEventListener("click", () => {
    try {
      localStorage.removeItem(CONSENT_KEY);
    } catch { /* ignore */ }
    showConsentBanner();
  });
}

// Sections ease in as they are scrolled to. If the browser cannot observe
// that, everything is simply shown — the content matters more than the effect.
const revealables = document.querySelectorAll("[data-reveal]");
if (revealables.length) {
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("is-in"));
  }
}

// ---------------------------------------------------------------------------
// Pitch form: validate here, then hand the values to Netlify Forms.
// Netlify accepts a POST to the site root as long as the body carries the
// form-name field; submitting over fetch keeps the visitor on the page so we
// can show our own success state instead of Netlify's.
// (The same code as the contact form on naturallyartificial.com.)
// ---------------------------------------------------------------------------

document.querySelectorAll(".contact-form form").forEach((form) => {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const generalError = form.querySelector(".contact-form__error--general");
    const success = form.querySelector(".contact-form__success");
    let valid = true;
    let missing = false;

    form
      .querySelectorAll("input[required], textarea[required]")
      .forEach((field) => {
        const isEmail = field.type === "email";
        const filled = field.value.trim().length > 0;
        const emailOk = !isEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        const fieldOk = filled && emailOk;
        field.classList.toggle("invalid", !fieldOk);
        field.setAttribute("aria-invalid", String(!fieldOk));
        if (isEmail) {
          const emailError = field.parentElement.querySelector(".contact-form__error");
          if (emailError) emailError.classList.toggle("visible", filled && !emailOk);
        }
        if (!filled) missing = true;
        if (!fieldOk) valid = false;
      });

    // Netlify caps the whole form request at 8 MB, so the file is held to 7 —
    // the remaining megabyte is for the other fields. Caught here rather than
    // at the server, where the visitor would only see a failure.
    const MAX_FILE = 7 * 1024 * 1024;
    const fileField = form.querySelector('input[type="file"]');
    const fileError = form.querySelector(".contact-form__error--file");
    const tooBig = !!(fileField && fileField.files[0] && fileField.files[0].size > MAX_FILE);
    if (fileField) fileField.classList.toggle("invalid", tooBig);
    if (fileError) fileError.classList.toggle("visible", tooBig);
    if (tooBig) valid = false;

    // the general line is for empty required fields; a bad address or an
    // oversized file already has its own message beside the field
    if (generalError) {
      generalError.textContent = "Please fill in the required fields";
      generalError.classList.toggle("visible", missing);
    }
    if (!valid) return;

    // Netlify only handles forms on a deployed site, so opening the files
    // locally skips the request and just shows the success state.
    const isLocal = ["localhost", "127.0.0.1", ""].includes(location.hostname);
    if (!isLocal) {
      try {
        // Sent as multipart, not url-encoded: an attachment cannot survive
        // url-encoding. The Content-Type is deliberately left unset so the
        // browser can add the boundary it generates.
        const res = await fetch("/", { method: "POST", body: new FormData(form) });
        if (!res.ok) throw new Error("send failed");
      } catch {
        if (generalError) {
          generalError.textContent = "Something went wrong — please try again";
          generalError.classList.add("visible");
        }
        return;
      }
    }

    form.reset();
    if (success) success.classList.add("visible");
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
  });
});
