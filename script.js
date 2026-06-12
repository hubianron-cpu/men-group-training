const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector("#primary-nav");
const phoneNumber = "053-2260062";
const phoneHref = "tel:0532260062";
const whatsappHref = "https://wa.me/972532260062";
const benefitWhatsappHref = "https://wa.me/972532260062?text=היי%20רון,%20אני%20רוצה%20פרטים%20על%20שבוע%20אימונים%20ב-47%20שקלים";
const trialBookingHref = "https://wa.me/972532260062?text=היי%20רון,%20אני%20רוצה%20לקבוע%20אימון%20ניסיון";

function trackEvent(name, data = {}) {
  window.ronAnalytics = window.ronAnalytics || [];
  window.ronAnalytics.push({ name, data, at: new Date().toISOString() });

  if (typeof window.gtag === "function") {
    window.gtag("event", name, data);
  }
}

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  nav.addEventListener("click", (event) => {
    if (event.target instanceof HTMLAnchorElement) {
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}

const header = document.querySelector(".site-header");
const syncHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 12);
syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

function enhanceFieldLabels() {
  document.querySelectorAll(".lead-form label").forEach((label) => {
    if (label.classList.contains("consent") || label.querySelector(".field-label")) return;
    const control = label.querySelector("input, textarea, select");
    if (!control) return;

    const textNode = Array.from(label.childNodes).find(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()
    );
    if (!textNode) return;

    const span = document.createElement("span");
    span.className = "field-label";
    span.textContent = textNode.textContent.trim();
    textNode.textContent = "";
    label.insertBefore(span, control);
  });
}

function attachPremiumRipple() {
  document.addEventListener("pointerdown", (event) => {
    const target = event.target.closest(".button, .sticky-contact a, .filter-pill, .scroll-next-cue");
    if (!target) return;

    const rect = target.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    target.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  });
}

enhanceFieldLabels();
attachPremiumRipple();

document.querySelectorAll(".scroll-next-cue").forEach((cue) => {
  cue.addEventListener("click", () => {
    const targetId = cue.getAttribute("data-target");
    const target = targetId ? document.getElementById(targetId) : null;
    if (!target) return;

    target.scrollIntoView({ behavior: "smooth", block: "start" });
    trackEvent("scroll_next_cue_click", { target: targetId });
  });
});

// כפתורי קשר קבועים לכל עמוד: שיחה וואטסאפ זמינים בלי לחפש את הטופס.
const stickyContact = document.createElement("div");
stickyContact.className = "sticky-contact";
stickyContact.innerHTML = `
  <a href="${whatsappHref}" data-track="sticky_whatsapp">וואטסאפ</a>
  <a href="${phoneHref}" data-track="sticky_phone">התקשרי עכשיו</a>
`;
document.body.appendChild(stickyContact);

// חלון מבצע שבוע היכרות: מוצג פעם אחת בדפדפן כדי לשמור על חוויה נעימה.
const offerSeenKey = "ronIntroOfferClosedV2";
const offerModal = document.createElement("div");
offerModal.className = "offer-modal";
offerModal.setAttribute("role", "dialog");
offerModal.setAttribute("aria-modal", "true");
offerModal.setAttribute("aria-labelledby", "offer-title");
offerModal.innerHTML = `
  <div class="offer-card">
    <button class="offer-close" type="button" aria-label="סגירת מבצע">×</button>
    <p class="section-kicker">כניסה רגועה לקבוצה</p>
    <h2 id="offer-title">שבוע אימונים ב־47₪</h2>
    <p>בואי להכיר את הקבוצה, את האווירה ואת האימונים לפני שאת מתחייבת.</p>
    <ul class="offer-popup-list">
      <li>אימוני בוקר לנשים בלבד</li>
      <li>ספורטק היהלום, נתניה</li>
      <li>בלי התחייבות ארוכה לפני שאת מכירה את המקום</li>
    </ul>
    <div class="hero-actions">
      <a class="button button-primary" href="${benefitWhatsappHref}" data-track="intro_offer_popup">אני רוצה את ההטבה</a>
      <button class="button button-ghost offer-later" type="button">אולי אחר כך</button>
    </div>
  </div>
`;
document.body.appendChild(offerModal);

const closeOffer = () => {
  offerModal.classList.remove("is-visible");
  localStorage.setItem(offerSeenKey, "true");
  trackEvent("intro_offer_closed");
};

if (!localStorage.getItem(offerSeenKey)) {
  window.setTimeout(() => {
    offerModal.classList.add("is-visible");
    offerModal.querySelector(".offer-close")?.focus();
    trackEvent("intro_offer_view");
  }, 2300);
}

offerModal.querySelector(".offer-close")?.addEventListener("click", closeOffer);
offerModal.querySelector(".offer-later")?.addEventListener("click", closeOffer);
offerModal.addEventListener("click", (event) => {
  if (event.target === offerModal) closeOffer();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && offerModal.classList.contains("is-visible")) closeOffer();
});

document.addEventListener("click", (event) => {
  const tracked = event.target.closest("[data-track]");
  if (tracked) trackEvent(tracked.dataset.track, { href: tracked.getAttribute("href") || "" });
});

// אנימציית חשיפה עדינה בגלילה. אם הדפדפן לא תומך בזה, התוכן נשאר גלוי.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  revealItems.forEach((item) => item.classList.add("reveal-pending"));
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("reveal-pending");
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const workoutDetails = {
  functional: {
    title: "אימון פונקציונאלי",
    text: "אימון תחנות דינמי שמשלב כוח, דופק ותנועה חכמה כדי להרגיש חזקה יותר גם ביום עמוס.",
    duration: "55 דקות",
    flow: "חימום תנועתי, תחנות עבודה, סיום דופק קצר והרפיה.",
    gear: "TRX, קטלבל, מדרגה וגומיות."
  },
  core: {
    title: "פלג גוף תחתון + בטן",
    text: "אימון ממוקד לרגליים, ישבן, יציבה ובטן חזקה, עם עבודה מדויקת שמתאימה לקבוצת נשים.",
    duration: "55 דקות",
    flow: "חימום, תרגילי פלג גוף תחתון, סבבי בטן, יציבה ומתיחות.",
    gear: "משקולות, גומיות, מזרן ומדרגה לפי הצורך."
  }
};

document.querySelectorAll("[data-workout]").forEach((button) => {
  button.addEventListener("click", () => {
    const detail = workoutDetails[button.dataset.workout];
    const target = document.querySelector("#workout-detail");
    if (!detail || !target) return;

    // הפירוט נבנה מחדש כדי לשמור על HTML נקי ועל חוויית בחירה מהירה.
    target.innerHTML = `
      <p class="section-kicker">פירוט אימון</p>
      <h2>${detail.title}</h2>
      <p>${detail.text}</p>
      <dl>
        <div><dt>משך</dt><dd>${detail.duration}</dd></div>
        <div><dt>מהלך</dt><dd>${detail.flow}</dd></div>
        <div><dt>ציוד</dt><dd>${detail.gear}</dd></div>
      </dl>
      <a class="button button-primary" href="${trialBookingHref}">לקביעת אימון ניסיון</a>
    `;
    target.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
});

const scheduleFilters = document.querySelectorAll("[data-filter]");
const classCards = document.querySelectorAll(".class-card");

function applyScheduleFilters() {
  const active = Array.from(scheduleFilters).reduce((values, select) => {
    values[select.dataset.filter] = select.value;
    return values;
  }, {});
  active.location ??= "all";
  active.time ??= "all";

  classCards.forEach((card) => {
    const visible =
      (active.type === "all" || card.dataset.type === active.type) &&
      (active.location === "all" || card.dataset.location === active.location) &&
      (active.time === "all" || card.dataset.time === active.time);
    card.classList.toggle("is-hidden", !visible);
  });
}

scheduleFilters.forEach((select) => select.addEventListener("change", applyScheduleFilters));

document.querySelectorAll("[data-book]").forEach((button) => {
  button.addEventListener("click", () => {
    const field = document.querySelector('input[name="selectedClass"]');
    if (field) {
      field.value = button.dataset.book;
      document.querySelector("#booking-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

const articleButtons = document.querySelectorAll("[data-article-filter]");
const articleCards = document.querySelectorAll(".article-card");

articleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const topic = button.dataset.articleFilter;
    articleButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    articleCards.forEach((card) => {
      card.classList.toggle("is-hidden", topic !== "all" && card.dataset.topic !== topic);
    });
  });
});

function validateForm(form) {
  const status = form.querySelector(".form-status");
  const fields = form.elements;
  const formData = new FormData(form);
  const fullName = String(formData.get("fullName") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const consent = formData.get("consent") === "on";

  if (!status) return true;

  status.classList.remove("is-success", "is-error");

  if (!fullName || fullName.length < 2) {
    status.textContent = "כתבי שם מלא כדי שנדע איך לפנות אלייך.";
    status.classList.add("is-error");
    fields.fullName?.focus();
    return false;
  }

  if (!/^[0-9+\-\s]{9,}$/.test(phone)) {
    status.textContent = "בדקי שהטלפון תקין, כולל קידומת.";
    status.classList.add("is-error");
    fields.phone?.focus();
    return false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    status.textContent = "נראה שהאימייל לא תקין. בדקי שוב רגע.";
    status.classList.add("is-error");
    fields.email?.focus();
    return false;
  }

  if (!consent) {
    status.textContent = "כדי לשלוח פרטים צריך לאשר יצירת קשר.";
    status.classList.add("is-error");
    fields.consent?.focus();
    return false;
  }

  status.textContent = "מעולה, הפרטים נקלטו. רון יחזור אלייך בהקדם.";
  status.classList.add("is-success");
  return true;
}

document.querySelectorAll("[data-smart-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (validateForm(form)) form.reset();
  });
});

document.querySelectorAll("[data-newsletter]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = form.querySelector(".form-status");
    const email = String(new FormData(form).get("email") || "").trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent = "כתבי אימייל תקין ונשלח לך את הטיפים.";
      status.classList.remove("is-success");
      status.classList.add("is-error");
      form.elements.email.focus();
      return;
    }

    status.textContent = "נרשמת. הטיפ הראשון בדרך אלייך.";
    status.classList.remove("is-error");
    status.classList.add("is-success");
    form.reset();
  });
});
