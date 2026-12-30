/**
 * ============================================================
 *  YIQU-88 · 像素掌机卡带插槽交互引擎
 *  - Web Audio 合成 8-bit 音效（开机音、插卡声、弹卡声、按键音）
 *  - 点击 / 拖拽插卡 + 实体 D-Pad / A / B / SELECT / START
 *  - 键盘快捷键（←/→ 切卡，Enter 详情，Esc 弹卡/关闭，R 抽卡）
 * ============================================================
 */
(() => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const $ = (s) => document.querySelector(s);
  const esc = (str = "") =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // ==================== 8-bit Web Audio 音效合成器 ====================
  let soundEnabled = localStorage.getItem("yiqu88_sound") !== "off";
  let audioCtx = null;

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, dur, type = "square", vol = 0.05, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  const sfx = {
    tick: () => tone(680, 0.045, "square", 0.028),
    insert: () => {
      tone(220, 0.06, "triangle", 0.09, 0);
      tone(140, 0.07, "square", 0.04, 0.03);
      // 经典的清脆开机双音
      tone(523.25, 0.08, "square", 0.04, 0.14);
      tone(1046.5, 0.26, "square", 0.042, 0.22);
    },
    eject: () => {
      tone(520, 0.06, "triangle", 0.06, 0);
      tone(260, 0.1, "square", 0.035, 0.05);
    },
    lucky: () => {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.08, "square", 0.035, i * 0.055));
    },
  };

  function updateSoundUI() {
    $("#soundIcon").textContent = soundEnabled ? "♪" : "×";
    $("#soundLabel").textContent = soundEnabled ? "音效: 开" : "音效: 关";
  }
  updateSoundUI();

  $("#soundToggle").addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem("yiqu88_sound", soundEnabled ? "on" : "off");
    updateSoundUI();
    if (soundEnabled) sfx.tick();
    showToast(soundEnabled ? "已开启 8-bit 音效" : "已静音");
  });

  // ==================== Toast ====================
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 1900);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    sfx.tick();
    showToast(`已复制${label}：${text}`);
  }

  // ==================== 状态管理 ====================
  let activeFilter = "all";
  let currentCart = null;
  let currentImgIdx = 0;
  let bootTimer = null;

  const shellColors = {
    mint: "#c9e6d8",
    lavender: "#d4cefb",
    sky: "#cde3fa",
    peach: "#fcd3c7",
    sage: "#cce6d2",
    butter: "#fbedba",
    rose: "#f9d4df",
    apricot: "#faddc0",
  };

  function showScreen(viewId) {
    document.querySelectorAll(".screen-view").forEach((el) => {
      el.classList.toggle("active", el.id === viewId);
    });
    $("#lcdScreen").scrollTop = 0;
  }

  // ==================== 渲染右侧卡带架 ====================
  function renderCartGrid() {
    const list =
      activeFilter === "all"
        ? data.cartridges
        : data.cartridges.filter((c) => c.category === activeFilter);

    $("#cartGrid").innerHTML = list
      .map((c) => {
        const isIn = currentCart && currentCart.id === c.id;
        return `
          <div class="cartridge shell-${esc(c.shell)} ${isIn ? "in-slot" : ""}"
               draggable="true"
               data-id="${esc(c.id)}"
               title="点击或拖拽「${esc(c.title)}」插入掌机">
            <div class="cart-top-strip">
              <div class="cart-ridges"></div>
              <span class="cart-code">${esc(c.code)}</span>
            </div>
            <div class="cart-label">
              <div class="cart-thumb">
                <img src="${esc(c.cover)}" alt="${esc(c.shortTitle)}" loading="lazy" />
                <span class="cart-ver">${esc(c.version)}</span>
                ${isIn ? `<span class="cart-slot-flag">IN SLOT</span>` : ""}
              </div>
              <div class="cart-caption">
                <div class="cart-cat">${esc(c.categoryLabel)}</div>
                <div class="cart-name">${esc(c.shortTitle)}</div>
              </div>
            </div>
            <div class="cart-bottom-notch"></div>
          </div>
        `;
      })
      .join("");

    $("#cartGrid").querySelectorAll(".cartridge").forEach((el) => {
      const id = el.getAttribute("data-id");
      el.addEventListener("click", () => {
        if (currentCart && currentCart.id === id) {
          openDetailModal(currentCart, currentImgIdx);
        } else {
          insertCartridge(id);
        }
      });
      el.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", id);
        e.dataTransfer.effectAllowed = "move";
        $("#slotHint").textContent = "▼ 松开即可插入这张卡带 ▼";
      });
      el.addEventListener("dragend", () => {
        $("#dropZone").classList.remove("drag-over");
        resetSlotHint();
      });
    });
  }

  function resetSlotHint() {
    $("#slotHint").textContent = currentCart
      ? `已插入：${currentCart.shortTitle}（拖入新卡可热切换）`
      : "▼ 拖入或点击右侧卡带插入 ▼";
  }

  // ==================== 卡带插槽拖拽 ====================
  const dropZone = $("#dropZone");
  ["dragenter", "dragover"].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      dropZone.classList.add("drag-over");
    });
  });
  dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    const id = e.dataTransfer.getData("text/plain");
    if (id) insertCartridge(id);
  });

  // ==================== 插入 / 弹出卡带 ====================
  function insertCartridge(id) {
    const cart = data.cartridges.find((c) => c.id === id);
    if (!cart) return;

    clearTimeout(bootTimer);
    currentCart = cart;
    currentImgIdx = 0;

    sfx.insert();

    // 更新顶部物理插槽露出卡带
    const ic = $("#insertedCart");
    ic.hidden = false;
    ic.style.background = shellColors[cart.shell] || "#c9e6d8";
    $("#insertedCartCode").textContent = cart.code;
    $("#statusText").textContent = `PLAYING · ${cart.code}`;
    $("#powerLed").className = "power-led booting";
    resetSlotHint();
    renderCartGrid();

    // 播放轻量开机进度条
    $("#loaderLogo").textContent = cart.code;
    $("#loaderFill").style.width = "0%";
    showScreen("loadingView");
    requestAnimationFrame(() => {
      $("#loaderFill").style.width = "100%";
    });

    bootTimer = setTimeout(() => {
      $("#powerLed").className = "power-led on";
      renderProjectView(cart);
      showScreen("projectView");
    }, 390);
  }

  function ejectCartridge() {
    if (!currentCart) {
      sfx.tick();
      showToast("卡槽是空的，先插一张吧");
      return;
    }
    clearTimeout(bootTimer);
    currentCart = null;
    sfx.eject();
    $("#insertedCart").hidden = true;
    $("#statusText").textContent = "READY · 8 CARTS";
    $("#powerLed").className = "power-led on";
    resetSlotHint();
    renderCartGrid();
    showScreen("bootView");
  }

  function renderProjectView(cart) {
    $("#pvTag").textContent = cart.categoryLabel;
    $("#pvCode").textContent = `${cart.slotNo} · ${cart.code}`;
    $("#pvTitle").textContent = cart.title;
    $("#pvMeta").textContent = cart.role;
    $("#pvSummary").textContent = cart.summary;
    $("#pvHighlights").innerHTML = cart.highlights
      .map((h) => `<li>${esc(h)}</li>`)
      .join("");

    renderProjectImage();

    $("#pvActions").innerHTML =
      cart.links
        .map(
          (l) =>
            `<a class="lcd-btn ${l.primary ? "primary" : ""}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`
        )
        .join("") +
      `<button class="lcd-btn" id="pvFullDetailBtn">⤢ 大图详情</button>`;

    $("#pvFullDetailBtn").addEventListener("click", () =>
      openDetailModal(cart, currentImgIdx)
    );
  }

  function renderProjectImage() {
    if (!currentCart) return;
    const g = currentCart.gallery || [{ src: currentCart.cover, caption: currentCart.title }];
    currentImgIdx = (currentImgIdx + g.length) % g.length;
    const cur = g[currentImgIdx];
    $("#pvImg").src = cur.src;
    $("#pvImg").alt = cur.caption;
    $("#pvCaption").textContent = cur.caption;
    $("#pvImgCount").textContent = `${currentImgIdx + 1} / ${g.length}`;
    const multi = g.length > 1;
    $("#pvPrevImg").hidden = !multi;
    $("#pvNextImg").hidden = !multi;
  }

  $("#pvPrevImg").addEventListener("click", (e) => {
    e.stopPropagation();
    currentImgIdx -= 1;
    sfx.tick();
    renderProjectImage();
  });

  $("#pvNextImg").addEventListener("click", (e) => {
    e.stopPropagation();
    currentImgIdx += 1;
    sfx.tick();
    renderProjectImage();
  });

  $("#pvImg").addEventListener("click", () => {
    if (currentCart) openDetailModal(currentCart, currentImgIdx);
  });

  $("#pvZoomBtn").addEventListener("click", () => {
    if (currentCart) openDetailModal(currentCart, currentImgIdx);
  });

  $("#pvEjectBtn").addEventListener("click", ejectCartridge);
  $("#brandHome").addEventListener("click", (e) => {
    e.preventDefault();
    ejectCartridge();
  });

  // 快捷插首推 & 随机抽卡
  $("#quickInsertBtn").addEventListener("click", () => insertCartridge("rainy-weather"));

  function randomCartDraw() {
    const pool = data.cartridges.filter((c) => !currentCart || c.id !== currentCart.id);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    sfx.lucky();
    showToast(`抽中卡带：${pick.shortTitle}！`);
    setTimeout(() => insertCartridge(pick.id), 180);
  }
  $("#randomCartBtn").addEventListener("click", randomCartDraw);

  // ==================== 实体按键 & 方向键 ====================
  function stepCartridge(delta) {
    const list = data.cartridges;
    if (!currentCart) {
      insertCartridge(list[delta > 0 ? 0 : list.length - 1].id);
      return;
    }
    const idx = list.findIndex((c) => c.id === currentCart.id);
    const next = list[(idx + delta + list.length) % list.length];
    insertCartridge(next.id);
  }

  $("#dpadLeft").addEventListener("click", () => stepCartridge(-1));
  $("#dpadRight").addEventListener("click", () => stepCartridge(1));
  $("#dpadUp").addEventListener("click", () => {
    sfx.tick();
    $("#lcdScreen").scrollBy({ top: -120, behavior: "smooth" });
  });
  $("#dpadDown").addEventListener("click", () => {
    sfx.tick();
    $("#lcdScreen").scrollBy({ top: 120, behavior: "smooth" });
  });
  $("#btnSelect").addEventListener("click", openCatalogModal);
  $("#btnStart").addEventListener("click", randomCartDraw);
  $("#btnB").addEventListener("click", ejectCartridge);
  $("#btnA").addEventListener("click", () => {
    if (currentCart) {
      sfx.tick();
      openDetailModal(currentCart, currentImgIdx);
    } else {
      insertCartridge("rainy-weather");
    }
  });

  // 分类筛选
  $("#filterBar").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-chip");
    if (!btn) return;
    activeFilter = btn.getAttribute("data-filter");
    document
      .querySelectorAll(".filter-chip")
      .forEach((b) => b.classList.toggle("active", b === btn));
    sfx.tick();
    renderCartGrid();
  });

  // ==================== 玩家档案 FPS 条 & 联系 ====================
  $("#fpsMiniList").innerHTML = data.fpsGames
    .map(
      (g) => `
      <div>
        <div class="fps-row-top">
          <span>${esc(g.name)}</span>
          <span>${esc(g.hours)}</span>
        </div>
        <div class="fps-bar-track">
          <div class="fps-bar-fill" style="width:${g.pct}%"></div>
        </div>
      </div>`
    )
    .join("");

  $("#copyEmailBtn").addEventListener("click", () =>
    copyText(data.profile.email, "邮箱")
  );

  // ==================== HR 全部列表弹窗 ====================
  function openCatalogModal() {
    sfx.tick();
    $("#catalogGrid").innerHTML = data.cartridges
      .map(
        (c) => `
        <div class="cat-item" data-id="${esc(c.id)}">
          <img src="${esc(c.cover)}" alt="${esc(c.title)}" loading="lazy" />
          <div>
            <h4>${esc(c.title)}</h4>
            <p>${esc(c.summary)}</p>
          </div>
        </div>`
      )
      .join("");
    $("#catalogGrid").querySelectorAll(".cat-item").forEach((el) => {
      el.addEventListener("click", () => {
        closeCatalogModal();
        insertCartridge(el.getAttribute("data-id"));
      });
    });
    $("#catalogModal").classList.add("open");
    $("#catalogModal").setAttribute("aria-hidden", "false");
  }

  function closeCatalogModal() {
    $("#catalogModal").classList.remove("open");
    $("#catalogModal").setAttribute("aria-hidden", "true");
  }

  $("#openCatalogBtn").addEventListener("click", openCatalogModal);
  $("#closeCatalogBtn").addEventListener("click", closeCatalogModal);
  $("#catalogModal").addEventListener("click", (e) => {
    if (e.target.id === "catalogModal") closeCatalogModal();
  });

  // ==================== 详情大图弹窗 ====================
  function openDetailModal(cart, startIdx = 0) {
    const g = cart.gallery || [{ src: cart.cover, caption: cart.title }];
    let idx = Math.max(0, Math.min(startIdx, g.length - 1));
    $("#dmCode").textContent = `${cart.slotNo} · ${cart.code} · ${cart.categoryLabel}`;
    $("#dmTitle").textContent = cart.title;

    const renderBody = () => {
      const cur = g[idx];
      $("#dmBody").innerHTML = `
        <div class="dm-img-wrap">
          <img src="${esc(cur.src)}" alt="${esc(cur.caption)}" />
        </div>
        <div class="dm-caption">${esc(cur.caption)}</div>
        ${
          g.length > 1
            ? `<div class="dm-thumbs">
                ${g
                  .map(
                    (it, i) =>
                      `<img src="${esc(it.src)}" class="${i === idx ? "active" : ""}" data-idx="${i}" alt="${esc(it.caption)}" />`
                  )
                  .join("")}
               </div>`
            : ""
        }
        <p style="font-size:13.2px;line-height:1.65;">${esc(cart.summary)}</p>
        <div class="dm-tags">
          ${cart.tags.map((t) => `<span class="s-chip mint">${esc(t)}</span>`).join("")}
        </div>
        <div class="dm-links">
          ${cart.links
            .map(
              (l) =>
                `<a class="px-btn sm ${l.primary ? "mint" : ""}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`
            )
            .join("")}
        </div>
      `;

      $("#dmBody").querySelectorAll(".dm-thumbs img").forEach((img) => {
        img.addEventListener("click", () => {
          idx = Number(img.getAttribute("data-idx"));
          sfx.tick();
          renderBody();
        });
      });
    };

    renderBody();
    $("#detailModal").classList.add("open");
    $("#detailModal").setAttribute("aria-hidden", "false");
  }

  function closeDetailModal() {
    $("#detailModal").classList.remove("open");
    $("#detailModal").setAttribute("aria-hidden", "true");
  }

  $("#closeDetailBtn").addEventListener("click", closeDetailModal);
  $("#detailModal").addEventListener("click", (e) => {
    if (e.target.id === "detailModal") closeDetailModal();
  });

  // ==================== 键盘快捷键 ====================
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    const dmOpen = $("#detailModal").classList.contains("open");
    const catOpen = $("#catalogModal").classList.contains("open");

    if (e.key === "Escape") {
      if (dmOpen) closeDetailModal();
      else if (catOpen) closeCatalogModal();
      else if (currentCart) ejectCartridge();
    } else if (e.key === "ArrowLeft" && !dmOpen && !catOpen) {
      stepCartridge(-1);
    } else if (e.key === "ArrowRight" && !dmOpen && !catOpen) {
      stepCartridge(1);
    } else if (e.key === "Enter" && !dmOpen && !catOpen && currentCart) {
      openDetailModal(currentCart, currentImgIdx);
    } else if ((e.key === "r" || e.key === "R") && !dmOpen && !catOpen) {
      randomCartDraw();
    }
  });

  // 初始化
  renderCartGrid();
})();
