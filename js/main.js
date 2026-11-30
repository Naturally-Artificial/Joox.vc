// ---------------------------------------------------------------------------
// Joox.vc — the page's only script. No analytics, no cookies, no third-party
// requests: it eases the sections in and sends the pitch form.
// ---------------------------------------------------------------------------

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
