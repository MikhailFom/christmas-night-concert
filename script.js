(function () {
  const cfg = window.НАСТРОЙКИ_САЙТА || {};
  const concert = cfg.КОНЦЕРТ || {};
  const cards = Array.isArray(cfg.КАРТОЧКИ_ВЕЧЕРА) ? cfg.КАРТОЧКИ_ВЕЧЕРА : [];
  const organizers = Array.isArray(cfg.ОРГАНИЗАТОРЫ) ? cfg.ОРГАНИЗАТОРЫ : [];
  let ticketCount = 2;

  const ICONS = {
    clef: `<svg viewBox="0 0 64 64"><path d="M35 10c-5 0-9 5-9 11 0 10 14 14 14 25 0 6-5 10-10 10-4 0-7-3-7-6 0-3 2-5 5-5s5 2 5 5M33 8v46c0 4-3 6-6 6"/><circle cx="46" cy="24" r="2"/><circle cx="46" cy="34" r="2"/></svg>`,
    notes: `<svg viewBox="0 0 64 64"><rect x="14" y="14" width="36" height="36" rx="4"/><line x1="26" y1="14" x2="26" y2="50"/><line x1="38" y1="14" x2="38" y2="50"/><rect x="23" y="14" width="6" height="22" fill="rgba(92,195,247,0.22)"/><rect x="35" y="14" width="6" height="22" fill="rgba(92,195,247,0.22)"/></svg>`,
    star: `<svg viewBox="0 0 64 64"><path d="M32 6l4 20 20 4-20 4-4 24-4-24-20-4 20-4z"/><line x1="18" y1="18" x2="24" y2="24"/><line x1="46" y1="18" x2="40" y2="24"/><line x1="18" y1="46" x2="24" y2="40"/><line x1="46" y1="46" x2="40" y2="40"/></svg>`
  };

  function pluralTickets(n) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return "пригласительный билет";
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "пригласительных билета";
    return "пригласительных билетов";
  }

  function buildBookingMessage() {
    const title = concert.название ? `«${concert.название}»` : "«Ночь, изменившая мир»";
    const dt = concert.дата_и_время || "10 января, 17:00";
    return `Здравствуйте! Хочу забронировать ${ticketCount} ${pluralTickets(ticketCount)} на рождественский концерт ${title} (${dt}).`;
  }

  function showToast(text, duration = 3000) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), duration);
  }

  async function copyTextSafe(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) {}
    document.body.removeChild(ta);
    return ok;
  }

  function renderMainContent() {
    const setText = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = v; };
    setText("ageBadge", concert.возраст);
    setText("heroKicker", concert.надзаголовок);
    setText("heroTitle", concert.название);
    setText("heroSubtitle", concert.подзаголовок);
    setText("heroDate", concert.дата_и_время);
    setText("entryNote", concert.условие_входа);

    const addr = [concert.город, concert.адрес].filter(Boolean).join(", ");
    setText("heroAddress", addr);
    const mapUrl = new URL("https://yandex.ru");
    mapUrl.searchParams.set("text", addr || "г. Томск, пер. Добролюбова, 41");
    ["heroAddressLink", "mapBtnBottom"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.href = mapUrl.toString();
    });

    const stack = document.getElementById("eveningStack");
    if (!stack) return;
    stack.innerHTML = "";
    // Сначала ставим акцентную карточку, затем 3 карточки программы
    const ordered = [
      ...cards.filter(c => c.тип === "акцент"),
      ...cards.filter(c => c.тип !== "акцент")
    ];
    ordered.forEach((c) => {
      const card = document.createElement("article");
      if (c.тип === "акцент") {
        card.className = "ev-item accent-item";
        (c.абзацы || []).forEach(txt => {
          const p = document.createElement("p");
          p.className = "ev-accent-text";
          p.textContent = txt;
          card.appendChild(p);
        });
      } else {
        card.className = "ev-item";
        const head = document.createElement("div");
        head.className = "ev-item-head";
        const ico = document.createElement("span");
        ico.className = "ev-mini-icon";
        ico.innerHTML = ICONS[c.иконка] || ICONS.star;
        const badge = document.createElement("span");
        badge.className = "ev-mini-pill";
        badge.textContent = c.плашка || "";
        head.append(ico, badge);

        const p = document.createElement("p");
        p.className = "ev-item-text";
        p.textContent = c.текст || "";
        card.append(head, p);
      }
      stack.appendChild(card);
    });
      } else {
        card.className = "ev-card";
        const iconWrap = document.createElement("div");
        iconWrap.className = "ev-icon-wrap";
        iconWrap.innerHTML = ICONS[c.иконка] || ICONS.star;
        const p = document.createElement("p");
        p.className = "ev-text";
        p.textContent = c.текст || "";
        const pill = document.createElement("span");
        pill.className = "ev-pill";
        pill.textContent = c.плашка || "";
        card.append(iconWrap, p, pill);
      }
      (idx < half ? wingLeft : wingRight).appendChild(card);
    });
  }

  function renderOrganizers() {
    const msg = buildBookingMessage();
    const prev = document.getElementById("bookingMessagePreview");
    const cnt = document.getElementById("ticketCountValue");
    if (prev) prev.textContent = msg;
    if (cnt) cnt.textContent = String(ticketCount);

    const list = document.getElementById("organizersList");
    if (!list) return;
    list.innerHTML = "";
    organizers.forEach((org) => {
      const card = document.createElement("div");
      card.className = "organizer-card";
      const name = document.createElement("p");
      name.className = "organizer-name";
      name.textContent = org.имя || "Организатор";
      const grid = document.createElement("div");
      grid.className = "contact-grid";

      if (org.телеграм) {
        const tg = document.createElement("a");
        tg.className = "contact-btn";
        const u = new URL("https://t.me" + encodeURIComponent(String(org.телеграм).replace(/^@/, "")));
        u.searchParams.set("text", msg);
        tg.href = u.toString();
        tg.target = "_blank";
        tg.rel = "noopener";
        tg.textContent = "Telegram";
        grid.appendChild(tg);
      }

      if (org.макс) {
        const mx = document.createElement("a");
        mx.className = "contact-btn";
        const raw = String(org.макс).trim();
        const url = /^https?:\/\//i.test(raw) ? raw : "https://max.ru" + encodeURIComponent(raw.replace(/^@/, ""));
        mx.href = url;
        mx.target = "_blank";
        mx.rel = "noopener";
        mx.textContent = "MAX (текст скопируется)";
        mx.addEventListener("click", async (e) => {
          e.preventDefault();
          await copyTextSafe(buildBookingMessage());
          showToast("Текст заявки скопирован! Вставьте его в чат MAX", 3500);
          setTimeout(() => window.open(url, "_blank", "noopener"), 450);
        });
        grid.appendChild(mx);
      }

      if (org.телефон) {
        const digits = String(org.телефон).replace(/[^\d+]/g, "");
        const tel = document.createElement("a");
        tel.className = "contact-btn";
        tel.href = "tel:" + digits;
        tel.textContent = "Позвонить";
        const sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "&" : "?";
        const sms = document.createElement("a");
        sms.className = "contact-btn";
        sms.href = `sms:${digits}${sep}body=${encodeURIComponent(msg)}`;
        sms.textContent = "Отправить СМС";
        grid.append(tel, sms);
      }

      card.append(name, grid);
      list.appendChild(card);
    });
  }

  function renderShareButtons() {
    const wrap = document.getElementById("shareButtons");
    if (!wrap) return;
    wrap.innerHTML = "";
    const pageUrl = window.location.href.startsWith("http") ? window.location.href : "";
    const invite = concert.текст_приглашения || "Приглашаем на рождественский концерт «Ночь, изменившая мир» (12+)!";
    const full = pageUrl ? `${invite} ${pageUrl}` : invite;

    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) && navigator.share) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "share-btn";
      b.textContent = "Поделиться афишей";
      b.addEventListener("click", () => navigator.share({ title: "Ночь, изменившая мир", text: invite, url: pageUrl || undefined }).catch(() => {}));
      wrap.appendChild(b);
      return;
    }

    const tg = new URL("https://t.me");
    if (pageUrl) tg.searchParams.set("url", pageUrl);
    tg.searchParams.set("text", invite);

    const vk = new URL("https://vk.com");
    if (pageUrl) vk.searchParams.set("url", pageUrl);
    vk.searchParams.set("title", "Рождественский концерт «Ночь, изменившая мир» (12+)");

    [{ l: "Telegram", h: tg.toString() }, { l: "ВКонтакте", h: vk.toString() }].forEach(i => {
      const a = document.createElement("a");
      a.className = "share-btn";
      a.href = i.h;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = i.l;
      wrap.appendChild(a);
    });

    const mx = document.createElement("button");
    mx.type = "button";
    mx.className = "share-btn";
    mx.textContent = "MAX";
    mx.addEventListener("click", async () => {
      await copyTextSafe(full);
      showToast("Приглашение скопировано — вставьте его в чат MAX", 3500);
      setTimeout(() => window.open("https://max.ru", "_blank", "noopener"), 450);
    });

    const cp = document.createElement("button");
    cp.type = "button";
    cp.className = "share-btn";
    cp.textContent = "Скопировать приглашение";
    cp.addEventListener("click", async () => { await copyTextSafe(full); showToast("Текст приглашения скопирован"); });
    wrap.append(mx, cp);
  }

  function initStars() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || ["slow-2g", "2g", "3g"].includes(conn.effectiveType))) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.getElementById("starsCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let stars = [], meteors = [], nextMeteorAt = performance.now() + 2000;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(75, Math.floor((canvas.width * canvas.height) / 20000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        r: Math.random() * 1.4 + 0.4, phase: Math.random() * Math.PI * 2, speed: Math.random() * 0.015 + 0.005
      }));
    }

    function draw(now) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        s.phase += s.speed;
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(234, 245, 255, ${a.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      if (now >= nextMeteorAt) {
        meteors.push({ x: Math.random() * canvas.width * 0.85 + canvas.width * 0.1, y: Math.random() * canvas.height * 0.35, vx: -(Math.random() * 6 + 7), vy: Math.random() * 3.5 + 3.5, alpha: 1 });
        nextMeteorAt = now + 3500 + Math.random() * 4500;
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx; m.y += m.vy; m.alpha -= 0.016;
        if (m.alpha <= 0) { meteors.splice(i, 1); continue; }
        const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 10, m.y - m.vy * 10);
        g.addColorStop(0, `rgba(240, 251, 255, ${m.alpha.toFixed(2)})`);
        g.addColorStop(0.4, `rgba(92, 195, 247, ${(m.alpha * 0.6).toFixed(2)})`);
        g.addColorStop(1, "rgba(28, 112, 208, 0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 10, m.y - m.vy * 10); ctx.stroke();
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
  }

  function initModal() {
    const modal = document.getElementById("bookingModal");
    ["openBookingBtn", "openBookingBtnBottom"].forEach(id => {
      document.getElementById(id)?.addEventListener("click", () => { renderOrganizers(); modal.hidden = false; });
    });
    document.getElementById("closeModalBtn")?.addEventListener("click", () => { modal.hidden = true; });
    modal?.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal && !modal.hidden) modal.hidden = true; });
    document.getElementById("decTicketsBtn")?.addEventListener("click", () => { if (ticketCount > 1) { ticketCount--; renderOrganizers(); } });
    document.getElementById("incTicketsBtn")?.addEventListener("click", () => { if (ticketCount < 20) { ticketCount++; renderOrganizers(); } });
    document.getElementById("copyMsgBtn")?.addEventListener("click", async () => { await copyTextSafe(buildBookingMessage()); showToast("Текст заявки скопирован"); });
  }

  renderMainContent();
  renderOrganizers();
  renderShareButtons();
  initModal();
  initStars();
})();
