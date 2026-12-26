if (window.innerWidth >= 700 && window.parent === window) { location.replace("../index.html"); }
(function () {
  const cfg = window.НАСТРОЙКИ_САЙТА || {};
  const concert = cfg.КОНЦЕРТ || {};
  const cards = Array.isArray(cfg.КАРТОЧКИ_ВЕЧЕРА) ? cfg.КАРТОЧКИ_ВЕЧЕРА : [];
  const organizers = Array.isArray(cfg.ОРГАНИЗАТОРЫ) ? cfg.ОРГАНИЗАТОРЫ : [];
  let ticketCount = 2;

  const ICONS = {
    clef: `<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
    notes: `<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M9 7h6M9 11h6"/></svg>`,
    star: `<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.1 7.9L22 12l-7.9 2.1L12 22l-2.1-7.9L2 12l7.9-2.1z"/></svg>`
  };

/* === TYPOGRAPHY FIX === */
  function fixTypography(str) {
    let s = String(str || "");
    if (!s) return s;
    s = s.replace(/\s+([—–])/g, "\u00A0$1").replace(/(\b\d+)\s+([А-ЯЁа-яёA-Za-z]+)/g, "$1\u00A0$2");
    const re = /(^|[\s(«"])(в|во|на|с|со|к|ко|о|об|обо|от|по|из|за|у|и|а|но|да|не|ни|же|ли|бы|до|для|без|при|про|над|под|или|как|что)\s+/gi;
    return s.replace(re, "$1$2\u00A0").replace(re, "$1$2\u00A0");
  }

/* === TICKET PLURALIZATION === */
  function pluralTickets(n) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return "пригласительный билет";
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "пригласительных билета";
    return "пригласительных билетов";
  }

/* === BOOKING MESSAGE BUILDER === */
  function buildBookingMessage() {
    const title = concert.название ? `«${concert.название}»` : "«Ночь, изменившая мир»";
    const dt = concert.дата_и_время || "10 января, 17:00";
    return `Здравствуйте! Хочу забронировать ${ticketCount} ${pluralTickets(ticketCount)} на рождественский концерт ${title} (${dt}).`;
  }

/* === TOAST === */
  function showToast(text, duration = 3000) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove("show"), duration);
  }

/* === CLIPBOARD SAFE COPY === */
  async function copyTextSafe(text) {
    const str = String(text || "");
    if (!str) return false;
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(str);
        ok = true;
      } catch (e) {}
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, str.length);
      try {
        ok = document.execCommand("copy");
      } catch (e) {}
      ta.remove(); if (window.getSelection) { window.getSelection().removeAllRanges(); }
    }
    return ok;
  }

/* === MAX HELP MODAL === */
  function showMaxHelpModal(titleText, descText, targetUrl) {
    const finalUrl = targetUrl || ("https://web.max" + ".ru");
    let box = document.getElementById("maxHelpOverlay");
    if (!box) {
      box = document.createElement("div");
      box.id = "maxHelpOverlay";
      box.className = "max-help-overlay";
      box.innerHTML = `
        <div class="max-help-card" role="dialog" aria-modal="true">
          <div class="max-help-icon">📋</div>
          <h4 class="max-help-title" id="maxHelpTitle"></h4>
          <p class="max-help-desc" id="maxHelpDesc"></p>
          <p class="max-help-timer" id="maxHelpTimer"></p>
          <div class="max-help-actions">
            <a href="https://max.ru" target="_blank" rel="noopener" class="btn-primary full-btn" id="maxHelpGoBtn">Открыть MAX сейчас ↗</a>
            <button type="button" class="contact-btn full-btn" id="maxHelpCloseBtn">Отмена / закрыть</button>
          </div>
        </div>
      `;
      document.body.appendChild(box);
/* === MODAL CLOSE HELPER === */
      const closeBox = () => {
        clearInterval(box._countdownTimer);
        box.classList.remove("is-open");
      };
      box.addEventListener("click", (e) => { if (e.target === box) closeBox(); });
      box.querySelector("#maxHelpCloseBtn").addEventListener("click", closeBox);
      box.querySelector("#maxHelpGoBtn").addEventListener("click", () => {
        clearInterval(box._countdownTimer);
        setTimeout(closeBox, 450);
      });
    }
    clearInterval(box._countdownTimer);
    box.querySelector("#maxHelpTitle").textContent = titleText;
    box.querySelector("#maxHelpDesc").textContent = descText;
    const goBtn = box.querySelector("#maxHelpGoBtn");
    const timerEl = box.querySelector("#maxHelpTimer");
    goBtn.href = finalUrl;

    let secLeft = 5;
    timerEl.innerHTML = `MAX откроется автоматически через <strong>${secLeft}</strong> сек…`;
    box.classList.remove("is-open");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => box.classList.add("is-open"));
    });

    box._countdownTimer = setInterval(() => {
      secLeft -= 1;
      if (secLeft > 0) {
        timerEl.innerHTML = `MAX откроется автоматически через <strong>${secLeft}</strong> сек…`;
      } else {
        clearInterval(box._countdownTimer);
        timerEl.textContent = "Открываем MAX… (если вкладка не открылась, нажмите кнопку ниже)";
        window.open(finalUrl, "_blank", "noopener");
      }
    }, 1000);
  }

/* === RENDER: MAIN CONTENT FROM CONFIG === */
  function renderMainContent() {
    const setText = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = fixTypography(v); };
    setText("ageBadge", concert.возраст);
    setText("heroKicker", concert.надзаголовок);
    setText("heroTitle", concert.название);
    setText("heroSubtitle", concert.подзаголовок);
    setText("heroDate", concert.дата_и_время);
    setText("entryNote", concert.условие_входа);
    setText("eveningLead", concert.описание_вечера);

    const addr = [concert.город, concert.адрес].filter(Boolean).join(", ");
    setText("heroAddress", addr);
    const mapUrl = new URL("https://yandex.ru" + "/maps/");
    mapUrl.searchParams.set("text", addr || "г. Томск, пер. Добролюбова, 41");
    ["heroAddressLink", "mapBtnBottom"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.href = mapUrl.toString();
    });

    const stack = document.getElementById("eveningStack");
    if (!stack) return;
    stack.innerHTML = "";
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
          p.textContent = fixTypography(txt);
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
        p.textContent = fixTypography(c.текст || "");
        card.append(head, p);
      }
      stack.appendChild(card);
    });
  }

/* === RENDER: ORGANIZERS === */
  function renderOrganizers() {
    const msg = buildBookingMessage();
    const prev = document.getElementById("bookingMessagePreview");
    const cnt = document.getElementById("ticketCountValue");
    if (prev) prev.textContent = msg;
    if (cnt) cnt.textContent = String(ticketCount);

    const list = document.getElementById("organizersList");
    if (!list) return;
    list.innerHTML = "";

    const isMobileDev = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

/* === RENDER: SYMBOL BUTTONS === */
    const makeSymbolBtn = (tag, svgHtml, labelText) => {
      const el = document.createElement(tag);
      el.className = "contact-btn contact-symbol-btn";
      el.setAttribute("aria-label", labelText);
      el.innerHTML = `<span class="contact-symbol-circle" aria-hidden="true">${svgHtml}</span><span class="contact-symbol-label">${labelText}</span>`;
      return el;
    };

    const SVG_TG = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>`;
    const SVG_MAX = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`;
    const SVG_TEL = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
    const SVG_SMS = `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`;

    organizers.forEach((org) => {
      const card = document.createElement("div");
      card.className = "organizer-card";

      const name = document.createElement("p");
      name.className = "organizer-name";
      const orgTitle = document.createElement("span");
      orgTitle.textContent = org.имя || "Организатор";
      name.appendChild(orgTitle);

      if (org.телефон) {
        const formatted = String(org.телефон).trim();
        const sepDot = document.createElement("span");
        sepDot.className = "organizer-sep";
        sepDot.textContent = " • ";
        const phoneLink = document.createElement("button");
        phoneLink.type = "button";
        phoneLink.className = "organizer-phone-inline";
        phoneLink.title = "Нажмите, чтобы скопировать номер";
        phoneLink.textContent = formatted;
        phoneLink.addEventListener("click", async () => {
          const ok = await copyTextSafe(formatted);
          if (ok) {
            const prevTxt = phoneLink.textContent;
            phoneLink.textContent = "Скопировано ✓";
            setTimeout(() => { phoneLink.textContent = prevTxt; }, 2200);
            showToast(`Номер ${formatted} скопирован ✓`, 3200);
          }
        });
        const copyPhoneBtn = document.createElement("button");
        copyPhoneBtn.type = "button";
        copyPhoneBtn.className = "copy-mini-btn copy-phone-btn";
        copyPhoneBtn.textContent = "Скопировать";
        copyPhoneBtn.title = "Скопировать номер телефона";
        copyPhoneBtn.addEventListener("click", async () => {
          const ok = await copyTextSafe(formatted);
          if (ok) {
            copyPhoneBtn.textContent = "Скопировано ✓";
            setTimeout(() => { copyPhoneBtn.textContent = "Скопировать"; }, 2200);
            showToast(`Номер ${formatted} скопирован ✓`, 3200);
          }
        });
        name.append(sepDot, phoneLink, copyPhoneBtn);
      }

      const grid = document.createElement("div");
      grid.className = isMobileDev ? "contact-grid" : "contact-grid contact-grid-desktop";

      if (org.телеграм) {
        const tg = makeSymbolBtn("a", SVG_TG, "Telegram");
        if (!isMobileDev) { tg.target = "_blank"; tg.rel = "noopener"; }
        const u = new URL("https://t.me" + "/" + encodeURIComponent(String(org.телеграм).replace(/^@/, "")));
        u.searchParams.set("text", msg);
        tg.href = u.toString();
        grid.appendChild(tg);
      }

      if (org.макс) {
        const mx = makeSymbolBtn("a", SVG_MAX, "MAX");
        const raw = String(org.макс).trim();
        let url;
        if (/^https?:\/\//i.test(raw)) {
          url = raw;
        } else {
          const uMax = new URL("https://max" + ".ru");
          if (raw) uMax.pathname = "/" + raw.replace(/^@/, "").replace(/^\//, "");
          url = uMax.toString();
        }
        mx.href = url;
        mx.addEventListener("click", async (e) => {
          if (!isMobileDev) {
            e.preventDefault();
          }
          const ok = await copyTextSafe(msg);
          const lblEl = mx.querySelector(".contact-symbol-label");
          if (ok && lblEl) {
            lblEl.textContent = "Скопировано ✓";
            setTimeout(() => { lblEl.textContent = "MAX"; }, 4000);
          }
          if (!isMobileDev) {
            showMaxHelpModal(
              "Текст бронирования скопирован!",
              "Мы уже скопировали сообщение с количеством билетов. Вставьте его в чате MAX (Ctrl+V).",
              mx.href
            );
          } else {
            showToast(
              ok
                ? "Текст бронирования скопирован! Просто нажмите «Вставить» в чате MAX ✓"
                : "Откройте чат MAX и укажите количество билетов",
              5500
            );
          }
        });
        grid.appendChild(mx);
      }

      if (org.телефон && isMobileDev) {
        const digits = String(org.телефон).replace(/[^\d+]/g, "");
        const tel = makeSymbolBtn("a", SVG_TEL, "Звонок");
        tel.href = "tel:" + digits;
        const sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? "&" : "?";
        const sms = makeSymbolBtn("a", SVG_SMS, "СМС");
        sms.href = `sms:${digits}${sep}body=${encodeURIComponent(msg)}`;
        grid.append(tel, sms);
      }

      card.append(name, grid);
      list.appendChild(card);
    });
  }

/* === RENDER: SHARE BUTTONS === */
  function renderShareButtons() {
    const wrap = document.getElementById("shareButtons");
    if (!wrap) return;
    wrap.innerHTML = "";
    const fallbackSiteUrl = "https://mikhailfom.github.io/christmas-night-concert/";
    const ogImgMeta = document.querySelector("meta[property='og:image']");
    const ogImgUrl = ogImgMeta ? ogImgMeta.content : (fallbackSiteUrl + "img/og_preview.jpg");
    const pageUrl = window.location.href.startsWith("http") ? window.location.href : fallbackSiteUrl;
    const rawInvite = (concert.текст_приглашения || "Приглашаем на рождественский концерт «Ночь, изменившая мир» (12+)!").replace(/[:\s]+$/, "");
    const invite = fixTypography(rawInvite);
    const full = `${invite}\n${pageUrl}`;

    if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) && navigator.share) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "share-btn";
      b.textContent = "Поделиться афишей";
      const shareText = pageUrl ? `${invite}\n\n${pageUrl}` : invite;
      b.classList.add("share-single-btn");
      b.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:8px"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>Пригласить друзей`;
      b.addEventListener("click", async () => {
        if (navigator.share) {
          navigator.share({ text: shareText }).catch(() => {});
          return;
        }
        try {
          await navigator.clipboard.writeText(shareText);
          const prev = b.innerHTML;
          b.textContent = "Приглашение скопировано!";
          setTimeout(() => { b.innerHTML = prev; }, 2000);
        } catch (e) {}
      });
      wrap.appendChild(b);
      return;
    }

    const tg = new URL("https://t.me" + "/share/url");
    if (pageUrl) tg.searchParams.set("url", pageUrl);
    tg.searchParams.set("text", invite);

    const vk = new URL("https://vk.com" + "/share.php");
    vk.searchParams.set("url", pageUrl);
    vk.searchParams.set("title", "Рождественский концерт «Ночь, изменившая мир» (12+)");
    vk.searchParams.set("comment", invite);
    if (ogImgUrl) vk.searchParams.set("image", ogImgUrl);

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
      showMaxHelpModal(
        "Приглашение скопировано!",
        "Мы уже скопировали текст приглашения для друзей в буфер обмена. Вставьте его в чате MAX (Ctrl+V).",
        "https://web.max" + ".ru"
      );
    });

    const cp = document.createElement("button");
    cp.type = "button";
    cp.className = "share-btn";
    cp.textContent = "Скопировать приглашение";
    cp.addEventListener("click", async () => { await copyTextSafe(full); showToast("Текст приглашения скопирован"); });
    wrap.append(mx, cp);
  }

/* === BACKGROUND STARS CANVAS === */
  function initStars() {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const slowNet = conn && (conn.saveData || /(^2g|^3g)/i.test(conn.effectiveType || ""));
    if (slowNet || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = document.getElementById("starsCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 16;
    const sCtx = sprite.getContext("2d");
    const g = sCtx.createRadialGradient(8, 8, 0.5, 8, 8, 7.5);
    g.addColorStop(0, "rgba(240,251,255,1)");
    g.addColorStop(0.45, "rgba(182,226,255,0.55)");
    g.addColorStop(1, "rgba(92,195,247,0)");
    sCtx.fillStyle = g;
    sCtx.fillRect(0, 0, 16, 16);

    let stars = [], meteors = [], nextMeteorAt = performance.now() + 2000;
    let running = false, raf = null, lastTime = 0;
    const interval = 1000 / 30;

    function resize() {
      canvas.width = Math.max(320, Math.floor(window.innerWidth * 0.5));
      canvas.height = Math.max(240, Math.floor(window.innerHeight * 0.5));
      const count = Math.min(60, Math.floor((canvas.width * canvas.height) / 6500));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        size: Math.random() * 4.5 + 2.2, phase: Math.random() * 6.28, speed: Math.random() * 0.03 + 0.01
      }));
    }

    function draw(now) {
      if (!running) return;
      raf = requestAnimationFrame(draw);
      if (now - lastTime < interval) return;
      lastTime = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        s.phase += s.speed;
        ctx.globalAlpha = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.drawImage(sprite, s.x - s.size * 0.5, s.y - s.size * 0.5, s.size, s.size);
      }
      ctx.globalAlpha = 1;
      if (now >= nextMeteorAt) {
        meteors.push({ x: Math.random() * canvas.width * 0.85 + canvas.width * 0.1, y: Math.random() * canvas.height * 0.35, vx: -(Math.random() * 4 + 4.5), vy: Math.random() * 2 + 2.2, alpha: 0.95 });
        nextMeteorAt = now + 4000 + Math.random() * 4500;
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx; m.y += m.vy; m.alpha -= 0.032;
        if (m.alpha <= 0) { meteors.splice(i, 1); continue; }
        ctx.strokeStyle = `rgba(210,242,255,${m.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 7, m.y - m.vy * 7); ctx.stroke();
      }
    }

    function start() { if (!running && !document.hidden) { running = true; lastTime = performance.now(); raf = requestAnimationFrame(draw); } }
    function stop() { running = false; if (raf) { cancelAnimationFrame(raf); raf = null; } }

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    start();
  }

/* === BOOKING MODAL === */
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
/* === COUNTDOWN TIMER === */
  function initCountdown() {
    const box = document.getElementById("countdownBox");
    if (!box) return;
    const target = new Date(concert.дата_iso || "2027-01-10T17:00:00+07:00").getTime();
    const dEl = document.getElementById("cdDays"), hEl = document.getElementById("cdHours"), mEl = document.getElementById("cdMins"), sEl = document.getElementById("cdSecs");
    const duEl = document.getElementById("cdDaysUnit"), huEl = document.getElementById("cdHoursUnit"), muEl = document.getElementById("cdMinsUnit"), suEl = document.getElementById("cdSecsUnit");
    const decl = (n, f) => { const m10 = n % 10, m100 = n % 100; return (m10 === 1 && m100 !== 11) ? f[0] : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) ? f[1] : f[2]; };
    const pad = (n) => String(n).padStart(2, "0");
    let timer = null;
    function tick() {
      const diff = target - Date.now();
      if (diff <= 0) { box.innerHTML = "<p class='countdown-done'>Концерт уже начался — ждём вас!</p>"; clearInterval(timer); return; }
      const sec = Math.floor(diff / 1000);
      const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
      dEl.textContent = pad(d); hEl.textContent = pad(h); mEl.textContent = pad(m); sEl.textContent = pad(s);
      duEl.textContent = decl(d, ["ДЕНЬ","ДНЯ","ДНЕЙ"]); huEl.textContent = decl(h, ["ЧАС","ЧАСА","ЧАСОВ"]);
      muEl.textContent = decl(m, ["МИНУТА","МИНУТЫ","МИНУТ"]); suEl.textContent = decl(s, ["СЕКУНДА","СЕКУНДЫ","СЕКУНД"]);
    }
    function start() { tick(); if (!timer) timer = setInterval(tick, 1000); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());
    start();
  }

  initCountdown();
  initStars();
})();

if (location.hash.startsWith("#scroll=")) { const y = parseInt(location.hash.slice(8), 10) || 0; document.documentElement.style.scrollbarWidth = "none"; window.addEventListener("load", () => { window.scrollTo(0, y); setTimeout(() => window.scrollTo(0, y), 60); }); }

/* === ADDRESS COPY TOAST === */
(function initAddressCopy() {
  const addrEl = document.querySelector(".meta-address");
  if (!addrEl) return;
  addrEl.title = "Нажмите, чтобы скопировать адрес";
  if (addrEl.tagName === "A") {
    addrEl.removeAttribute("href");
    addrEl.removeAttribute("target");
    addrEl.removeAttribute("rel");
  }
  const parentLink = addrEl.closest("a");
  if (parentLink && !parentLink.classList.contains("map-hint-link")) {
    parentLink.addEventListener("click", (ev) => ev.preventDefault());
  }
  const toast = document.createElement("span");
  toast.className = "copy-toast";
  toast.textContent = "Адрес скопирован";
  addrEl.insertAdjacentElement("afterend", toast);

  let timer = null;
  addrEl.addEventListener("click", async (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    const text = addrEl.textContent.trim();
    if (!text) return;
    let ok = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (e) {}
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch (e) {}
      ta.remove(); if (window.getSelection) { window.getSelection().removeAllRanges(); }
    }
    if (ok) {
      toast.classList.add("is-visible");
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove("is-visible"), 1900);
    }
  });
})();

/* === INTERACTIVE STAR GLOW === */
(function initInteractiveStar() {
  const scene = document.querySelector(".fixed-scene");
  if (!scene) return;
  const beam = document.createElement("div");
  beam.className = "star-beam";
  const cityReveal = document.createElement("div");
  cityReveal.className = "city-reveal";
  const manger = document.createElement("div");
  manger.className = "manger-glow";
  scene.appendChild(cityReveal);
  scene.appendChild(beam);
  scene.appendChild(manger);
  const hotspot = document.createElement("button");
  hotspot.type = "button";
  hotspot.className = "star-hotspot";
  hotspot.setAttribute("aria-label", "Зажечь Вифлеемскую звезду");
  document.body.appendChild(hotspot);

  function syncStarGeometry() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const imgRatio = 1402 / 1122;
    let imgW, imgH, offsetX, offsetY;

    if (vw <= 699) {
      const scale = Math.max(vw / 1122, vh / 1402);
      imgW = 1122 * scale;
      imgH = 1402 * scale;
      offsetX = (vw - imgW) / 2;
      offsetY = 82;
    } else if (vw <= 1060 && vh > vw) {
      const scale = Math.max(vw / 1122, vh / 1402);
      imgW = 1122 * scale;
      imgH = 1402 * scale;
      offsetX = (vw - imgW) / 2;
      offsetY = -26;
    } else {
      imgH = vh;
      imgW = vh / imgRatio;
      offsetX = (vw - imgW) / 2;
      offsetY = 0;
    }

    const starX = offsetX + imgW * 0.5059;
    const starY = offsetY + imgH * 0.1094;
    const mangerY = offsetY + imgH * 0.793;

    [scene, hotspot].forEach((el) => {
      el.style.setProperty("--star-x", `${starX.toFixed(1)}px`);
      el.style.setProperty("--star-y", `${starY.toFixed(1)}px`);
      el.style.setProperty("--manger-y", `${mangerY.toFixed(1)}px`);
    });
  }

  syncStarGeometry();
  window.addEventListener("resize", syncStarGeometry);

  let burstTimer = null;
  hotspot.addEventListener("click", (ev) => {
    ev.stopPropagation();
    const isLit = scene.classList.toggle("star-lit");
    window.dispatchEvent(new CustomEvent("star:lit", { detail: { lit: isLit } }));
    scene.classList.remove("star-burst");
    void scene.offsetWidth;
    scene.classList.add("star-burst");
    clearTimeout(burstTimer);
    burstTimer = setTimeout(() => scene.classList.remove("star-burst"), 1400);
  });
})();

/* === BACKGROUND MUSIC === */
(function initBackgroundMusic() {
  const mCfg = (window.НАСТРОЙКИ_САЙТА && window.НАСТРОЙКИ_САЙТА.МУЗЫКА) || null;
  if (!mCfg || !mCfg.включена || !mCfg.файл) return;

  const audio = new Audio(/^(https?:|data:|\/)/.test(mCfg.файл) ? mCfg.файл : "../" + mCfg.файл);
  audio.loop = true;
  audio.preload = "metadata";
  audio.volume = Math.min(1, Math.max(0, Number(mCfg.громкость) || 0.45));

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "music-toggle";
  btn.hidden = true;
  btn.setAttribute("aria-label", "Включить или выключить музыку");

  const iconOn = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  const iconOff = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;

  const STORAGE_KEY = "concert_music_muted";
  let userMuted = localStorage.getItem(STORAGE_KEY) === "1";

  function syncUi() {
    const playing = !audio.paused && !audio.muted;
    btn.classList.toggle("is-playing", playing);
    btn.innerHTML = `${playing ? iconOn : iconOff}<span class="music-toggle-label">${playing ? "Звук вкл" : "Звук выкл"}</span>`;
  }

  audio.addEventListener("canplay", () => {
    btn.hidden = false;
    syncUi();
  }, { once: true });

  audio.addEventListener("error", () => {
    btn.hidden = true;
  });

  if (mCfg.атрибуция) {
    btn.title = mCfg.атрибуция;
    const shareBox = document.getElementById("shareButtons");
    if (shareBox && shareBox.parentElement && !shareBox.parentElement.querySelector(".music-credit")) {
      const credit = document.createElement("p");
      credit.className = "music-credit";
      credit.textContent = mCfg.атрибуция;
      shareBox.parentElement.appendChild(credit);
    }
  }

  document.body.appendChild(btn);
  syncUi();

  btn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    if (audio.paused) {
      userMuted = false;
      localStorage.setItem(STORAGE_KEY, "0");
      audio.play().then(syncUi).catch(syncUi);
    } else {
      audio.pause();
      userMuted = true;
      localStorage.setItem(STORAGE_KEY, "1");
      syncUi();
    }
  });

  window.addEventListener("star:lit", (ev) => {
    if (ev.detail && ev.detail.lit && audio.paused && !btn.hidden) {
      userMuted = false;
      localStorage.setItem(STORAGE_KEY, "0");
      audio.play().then(syncUi).catch(syncUi);
    }
  });
})();

/* === MODAL BACKGROUND SCROLL LOCK === */
(function initModalScrollLock() {
  let savedY = 0;
  let locked = false;

  function syncBodyLock() {
    const anyOpen = !!document.querySelector(".modal-overlay.is-open, .modal-overlay.open, .modal-overlay[aria-hidden='false'], .max-help-overlay.is-open");
    if (anyOpen && !locked) {
      savedY = window.scrollY || window.pageYOffset || 0;
      document.documentElement.classList.add("modal-open");
      document.body.classList.add("modal-open");
      document.body.style.top = `-${savedY}px`;
      locked = true;
    } else if (!anyOpen && locked) {
      document.documentElement.classList.remove("modal-open");
      document.body.classList.remove("modal-open");
      document.body.style.top = "";
      window.scrollTo(0, savedY);
      locked = false;
    }
  }

  const obs = new MutationObserver(syncBodyLock);
  obs.observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class", "aria-hidden", "style"] });
  syncBodyLock();
})();

/* === VARIANT TOGGLE BUTTON === */
(function initVariantToggle() {
  const cfg = (window.НАСТРОЙКИ_САЙТА && window.НАСТРОЙКИ_САЙТА.ПЕРЕКЛЮЧАТЕЛЬ_МАКЕТА) || null;
  if (!cfg || !cfg.включен || document.querySelector(".variant-toggle")) return;
  const link = document.createElement("a");
  link.className = "variant-toggle";
  link.href = "../v2/index.html";
  link.setAttribute("aria-label", "Текущая версия v.1 — переключить на v.2");
  link.textContent = "v.1";
  document.body.appendChild(link);
})();

/* === CHRISTMAS STORY MODAL === */
(function initChristmasStory() {
  const sCfg = (window.НАСТРОЙКИ_САЙТА && window.НАСТРОЙКИ_САЙТА.РОЖДЕСТВЕНСКАЯ_ИСТОРИЯ) || null;
  const modal = document.getElementById("story-modal");
  const storyCard = document.getElementById("storyCard");
  if (!sCfg || !sCfg.включена || !modal) {
    if (storyCard) storyCard.hidden = true;
    return;
  }
  const cardLeadEl = document.getElementById("storyCardLead");
  const openBtn = document.getElementById("storyOpenBtn");
  const openBtnText = document.getElementById("storyOpenBtnText");
  if (cardLeadEl && sCfg.анонс) cardLeadEl.textContent = sCfg.анонс;
  if (openBtnText && sCfg.кнопка_читать) openBtnText.textContent = sCfg.кнопка_читать;
  if (openBtn) openBtn.addEventListener("click", (ev) => { ev.stopPropagation(); openStory(); });
  if (storyCard) storyCard.addEventListener("click", openStory);

  const titleEl = document.getElementById("story-modal-title");
  const subEl = document.getElementById("story-modal-sub");
  const bodyEl = document.getElementById("story-body");
  const quoteEl = document.getElementById("story-quote");
  const doneBtn = document.getElementById("story-done");
  const closeBtn = document.getElementById("story-close");

  if (titleEl && sCfg.заголовок) titleEl.textContent = sCfg.заголовок;
  if (subEl && sCfg.подзаголовок) subEl.textContent = sCfg.подзаголовок;
  if (bodyEl && Array.isArray(sCfg.абзацы)) {
    bodyEl.innerHTML = sCfg.абзацы.map((p) => `<p>${p}</p>`).join("");
  }
  if (quoteEl) {
    const q = sCfg.цитата;
    if (q && typeof q === "object" && (q.источник || (Array.isArray(q.книги) && q.книги.length))) {
      const bookSvg = '<svg class="story-quote-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
      const booksHtml = (Array.isArray(q.книги) ? q.книги : [])
        .map((b) => `<span class="story-quote-book">${b}</span>`)
        .join("");
      quoteEl.innerHTML =
        `<span class="story-quote-source">` +
          `<span class="story-quote-source-title">${q.источник || ""}</span>` +
          bookSvg +
        `</span>` +
        `<span class="story-quote-books">${booksHtml}</span>`;
      quoteEl.classList.add("story-quote--structured");
      quoteEl.hidden = false;
      if (bodyEl) bodyEl.appendChild(quoteEl);
    } else if (typeof q === "string" && q.trim()) {
      quoteEl.textContent = q;
      quoteEl.classList.remove("story-quote--structured");
      quoteEl.hidden = false;
      if (bodyEl) bodyEl.appendChild(quoteEl);
    } else {
      quoteEl.hidden = true;
    }
  }
  if (doneBtn && sCfg.кнопка_закрыть) doneBtn.textContent = sCfg.кнопка_закрыть;

  let closeTimer = null;
  function openStory() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        modal.classList.add("open");
      });
    });
  }
  function closeStory() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
    closeTimer = setTimeout(() => {
      modal.hidden = true;
      closeTimer = null;
    }, 260);
  }

  if (closeBtn) closeBtn.addEventListener("click", closeStory);
  if (doneBtn) doneBtn.addEventListener("click", closeStory);
  modal.addEventListener("click", (ev) => {
    if (ev.target === modal) closeStory();
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && !modal.hidden) closeStory();
  });
})();
