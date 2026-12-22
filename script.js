(function () {
  const cfg = window.НАСТРОЙКИ_САЙТА || {};
  const concert = cfg.КОНЦЕРТ || {};
  const about = cfg.О_КОНЦЕРТЕ || {};
  const program = Array.isArray(cfg.ПРОГРАММА) ? cfg.ПРОГРАММА : [];
  const organizers = Array.isArray(cfg.ОРГАНИЗАТОРЫ) ? cfg.ОРГАНИЗАТОРЫ : [];

  let ticketCount = 2;

  function pluralTickets(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return "пригласительный билет";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "пригласительных билета";
    return "пригласительных билетов";
  }

  function buildBookingMessage() {
    const title = concert.название ? `«${concert.название}»` : "«Ночь, изменившая мир»";
    const dt = concert.дата_и_время || "10 января, 17:00";
    return `Здравствуйте! Хочу забронировать ${ticketCount} ${pluralTickets(ticketCount)} на рождественский концерт ${title} (${dt}).`;
  }

  function showToast(text, duration = 3000) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove("show"), duration);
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

  function buildYandexMapUrl(query) {
    const url = new URL("https://yandex.ru");
    url.searchParams.set("text", query);
    return url.toString();
  }

  function buildTelegramUrl(username, text) {
    const clean = String(username || "").replace(/^@/, "").trim();
    const url = new URL("https://t.me" + encodeURIComponent(clean));
    url.searchParams.set("text", text);
    return url.toString();
  }

  function buildMaxUrl(handle) {
    const raw = String(handle || "").trim();
    if (/^https?:\/\//i.test(raw)) return raw;
    const clean = raw.replace(/^@/, "");
    const url = new URL("https://max.ru" + encodeURIComponent(clean));
    return url.toString();
  }

  function buildSmsUrl(phone, text) {
    const digits = String(phone || "").replace(/[^\d+]/g, "");
    const sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "&" : "?";
    return `sms:${digits}${sep}body=${encodeURIComponent(text)}`;
  }

  function buildTelUrl(phone) {
    return "tel:" + String(phone || "").replace(/[^\d+]/g, "");
  }

  function renderMainContent() {
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.textContent = val;
    };

    setText("ageBadge", concert.возраст);
    setText("heroKicker", concert.надзаголовок);
    setText("heroTitle", concert.название);
    setText("heroSubtitle", concert.подзаголовок);
    setText("heroDate", concert.дата_и_время);
    setText("entryNote", concert.условие_входа);

    const fullAddress = [concert.город, concert.адрес].filter(Boolean).join(", ");
    setText("heroAddress", fullAddress);

    const mapUrl = buildYandexMapUrl(fullAddress || "г. Томск, пер. Добролюбова, 41");
    const addrLink = document.getElementById("heroAddressLink");
    const mapBtnBottom = document.getElementById("mapBtnBottom");
    if (addrLink) addrLink.href = mapUrl;
    if (mapBtnBottom) mapBtnBottom.href = mapUrl;

    setText("aboutHeading", about.заголовок);
    const aboutBody = document.getElementById("aboutBody");
    if (aboutBody && Array.isArray(about.абзацы)) {
      aboutBody.innerHTML = "";
      about.абзацы.forEach((pText) => {
        const p = document.createElement("p");
        p.textContent = pText;
        aboutBody.appendChild(p);
      });
    }

    const programGrid = document.getElementById("programGrid");
    if (programGrid) {
      programGrid.innerHTML = "";
      program.forEach((item, idx) => {
        const card = document.createElement("article");
        card.className = "program-item";
        card.innerHTML = `<span class="program-num">0${idx + 1}</span><h3></h3><p></p>`;
        card.querySelector("h3").textContent = item.заголовок || "";
        card.querySelector("p").textContent = item.описание || "";
        programGrid.appendChild(card);
      });
    }
  }

  function renderOrganizers() {
    const msg = buildBookingMessage();
    const preview = document.getElementById("bookingMessagePreview");
    const countEl = document.getElementById("ticketCountValue");
    if (preview) preview.textContent = msg;
    if (countEl) countEl.textContent = String(ticketCount);

    const list = document.getElementById("organizersList");
    if (!list) return;
    list.innerHTML = "";

    organizers.forEach((org) => {
      const card = document.createElement("div");
      card.className = "organizer-card";

      const title = document.createElement("p");
      title.className = "organizer-name";
      title.textContent = org.имя || "Организатор";
      card.appendChild(title);

      const grid = document.createElement("div");
      grid.className = "contact-grid";

      if (org.телеграм) {
        const a = document.createElement("a");
        a.className = "contact-btn tg";
        a.href = buildTelegramUrl(org.телеграм, msg);
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "Telegram";
        grid.appendChild(a);
      }

      if (org.макс) {
        const btn = document.createElement("a");
        btn.className = "contact-btn max";
        btn.href = buildMaxUrl(org.макс);
        btn.target = "_blank";
        btn.rel = "noopener";
        btn.textContent = "MAX (текст скопируется)";
        btn.addEventListener("click", async (e) => {
          e.preventDefault();
          await copyTextSafe(buildBookingMessage());
          showToast("Текст заявки скопирован! Вставьте его в чат MAX", 3500);
          setTimeout(() => window.open(buildMaxUrl(org.макс), "_blank", "noopener"), 450);
        });
        grid.appendChild(btn);
      }

      if (org.телефон) {
        const tel = document.createElement("a");
        tel.className = "contact-btn";
        tel.href = buildTelUrl(org.телефон);
        tel.textContent = "Позвонить";
        grid.appendChild(tel);

        const sms = document.createElement("a");
        sms.className = "contact-btn";
        sms.href = buildSmsUrl(org.телефон, msg);
        sms.textContent = "Отправить СМС";
        grid.appendChild(sms);
      }

      card.appendChild(grid);
      list.appendChild(card);
    });
  }

  function renderShareButtons() {
    const wrap = document.getElementById("shareButtons");
    if (!wrap) return;
    wrap.innerHTML = "";

    const pageUrl = window.location.href.startsWith("http") ? window.location.href : "";
    const inviteText = concert.текст_приглашения || "Приглашаем на рождественский концерт «Ночь, изменившая мир» (12+)!";
    const fullShare = pageUrl ? `${inviteText} ${pageUrl}` : inviteText;

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile && navigator.share) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "share-btn";
      btn.textContent = "Поделиться афишей";
      btn.addEventListener("click", () => {
        navigator.share({ title: "Ночь, изменившая мир", text: inviteText, url: pageUrl || undefined }).catch(() => {});
      });
      wrap.appendChild(btn);
      return;
    }

    const tgUrl = new URL("https://t.me");
    if (pageUrl) tgUrl.searchParams.set("url", pageUrl);
    tgUrl.searchParams.set("text", inviteText);

    const vkUrl = new URL("https://vk.com");
    if (pageUrl) vkUrl.searchParams.set("url", pageUrl);
    vkUrl.searchParams.set("title", "Рождественский концерт «Ночь, изменившая мир» (12+)");

    [
      { label: "Telegram", href: tgUrl.toString() },
      { label: "ВКонтакте", href: vkUrl.toString() }
    ].forEach((item) => {
      const a = document.createElement("a");
      a.className = "share-btn";
      a.href = item.href;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = item.label;
      wrap.appendChild(a);
    });

    const maxShare = document.createElement("button");
    maxShare.type = "button";
    maxShare.className = "share-btn";
    maxShare.textContent = "MAX";
    maxShare.addEventListener("click", async () => {
      await copyTextSafe(fullShare);
      showToast("Приглашение скопировано — вставьте его в чат MAX", 3500);
      setTimeout(() => window.open("https://max.ru", "_blank", "noopener"), 450);
    });
    wrap.appendChild(maxShare);

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "share-btn";
    copyBtn.textContent = "Скопировать приглашение";
    copyBtn.addEventListener("click", async () => {
      await copyTextSafe(fullShare);
      showToast("Текст приглашения скопирован");
    });
    wrap.appendChild(copyBtn);
  }

  function initStars() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || ["slow-2g", "2g", "3g"].includes(conn.effectiveType))) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.getElementById("starsCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let stars = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(70, Math.floor((canvas.width * canvas.height) / 22000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.4 + 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.005
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        s.phase += s.speed;
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(234, 245, 255, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
  }

  function initModal() {
    const modal = document.getElementById("bookingModal");
    const openBtns = [document.getElementById("openBookingBtn"), document.getElementById("openBookingBtnBottom")];
    const closeBtn = document.getElementById("closeModalBtn");
    const decBtn = document.getElementById("decTicketsBtn");
    const incBtn = document.getElementById("incTicketsBtn");
    const copyMsgBtn = document.getElementById("copyMsgBtn");

    openBtns.forEach((btn) => {
      if (btn) btn.addEventListener("click", () => { renderOrganizers(); modal.hidden = false; });
    });

    if (closeBtn) closeBtn.addEventListener("click", () => { modal.hidden = true; });
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal && !modal.hidden) modal.hidden = true; });

    if (decBtn) decBtn.addEventListener("click", () => { if (ticketCount > 1) { ticketCount--; renderOrganizers(); } });
    if (incBtn) incBtn.addEventListener("click", () => { if (ticketCount < 20) { ticketCount++; renderOrganizers(); } });
    if (copyMsgBtn) copyMsgBtn.addEventListener("click", async () => { await copyTextSafe(buildBookingMessage()); showToast("Текст заявки скопирован"); });
  }

  renderMainContent();
  renderOrganizers();
  renderShareButtons();
  initModal();
  initStars();
})();
