(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Year
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Mobile nav
  const nav = $("#site-nav");
  const toggle = $(".nav-toggle");

  const setNavOpen = (open) => {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = !nav.classList.contains("is-open");
      setNavOpen(open);
    });

    // Close on link click
    $$("a[href^='#']", nav).forEach((a) => {
      a.addEventListener("click", () => setNavOpen(false));
    });

    // Close on Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setNavOpen(false);
    });

    // Close on outside click
    document.addEventListener("click", (e) => {
      if (!nav.classList.contains("is-open")) return;
      const t = e.target;
      if (t instanceof Node && !nav.contains(t) && t !== toggle && !toggle.contains(t)) {
        setNavOpen(false);
      }
    });
  }

  // Smooth scroll with header offset
  const header = $(".site-header");
  const headerOffset = () => (header ? header.getBoundingClientRect().height + 10 : 0);

  $$("a[href^='#']").forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href.length < 2) return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;

      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset();
      window.scrollTo({ top, behavior: "smooth" });
    });
  });

  // Placeholder links warning
  $$('[data-placeholder-link]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      alert('Здесь нужно вставить реальную ссылку на мессенджер.');
    });
  });

  // Testimonials: simple pager (shows one card on small screens)
  const tRoot = $('[data-testimonial]');
  if (tRoot) {
    const cards = $$('.testimonial-card', tRoot);
    const prev = $('[data-t-prev]', tRoot);
    const next = $('[data-t-next]', tRoot);

    let idx = 0;

    const isNarrow = () => window.matchMedia('(max-width: 720px)').matches;

    const render = () => {
      if (!cards.length) return;
      if (!isNarrow()) {
        cards.forEach((c) => (c.style.display = 'block'));
        return;
      }
      cards.forEach((c, i) => (c.style.display = i === idx ? 'block' : 'none'));
    };

    const step = (dir) => {
      idx = (idx + dir + cards.length) % cards.length;
      render();
    };

    prev?.addEventListener('click', () => step(-1));
    next?.addEventListener('click', () => step(1));
    window.addEventListener('resize', render);
    render();
  }

  // Contact form: gentle client-side validation + demo submit
  const form = $("#contactForm");
  if (form) {
    const status = $(".form-status", form);

    const setHint = (name, text = "") => {
      const hint = form.querySelector(`[data-hint-for='${name}']`);
      if (hint) hint.textContent = text;
    };

    const validate = () => {
      let ok = true;

      const name = form.elements.namedItem("name");
      const contact = form.elements.namedItem("contact");
      const message = form.elements.namedItem("message");
      const consent = form.elements.namedItem("consent");

      const getValue = (el) => (el && 'value' in el ? String(el.value).trim() : "");

      const nameVal = getValue(name);
      const contactVal = getValue(contact);
      const messageVal = getValue(message);
      const consentVal = consent && 'checked' in consent ? Boolean(consent.checked) : false;

      setHint("name");
      setHint("contact");
      setHint("message");

      if (nameVal.length < 2) {
        setHint("name", "Введите имя (минимум 2 символа).");
        ok = false;
      }
      if (contactVal.length < 4) {
        setHint("contact", "Укажите телефон или мессенджер, чтобы мы могли ответить.");
        ok = false;
      }
      if (messageVal.length < 12) {
        setHint("message", "Опишите ситуацию чуть подробнее (минимум 12 символов).");
        ok = false;
      }
      if (!consentVal) {
        status.textContent = "Пожалуйста, отметьте согласие на обработку данных для обратной связи.";
        ok = false;
      } else {
        status.textContent = "";
      }

      return ok;
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate()) return;

      // Демонстрационная отправка. Подключите ваш backend/почтовую форму при необходимости.
      const payload = {
        name: String(form.name.value || "").trim(),
        contact: String(form.contact.value || "").trim(),
        message: String(form.message.value || "").trim(),
        time: new Date().toISOString(),
      };

      // eslint-disable-next-line no-console
      console.log("Contact form payload:", payload);

      status.textContent = "Спасибо! Мы получили вашу заявку. Мы свяжемся с вами в ближайшее время.";
      form.reset();
    });
  }
})();
