(() => {
  const cfg = window.PORTFOLIO_CONFIG;
  if (!cfg) return;

  const $ = (sel) => document.querySelector(sel);
  const esc = (str = "") =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // ==================== 主题切换（暗夜画廊 / 浅色杂志） ====================
  const themeBtn = $("#themeToggle");
  const savedTheme = localStorage.getItem("yiqu_portfolio_theme") || "dark";
  applyTheme(savedTheme);

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeBtn.textContent = theme === "dark" ? "☀ 浅色杂志" : "☾ 暗夜画廊";
    localStorage.setItem("yiqu_portfolio_theme", theme);
  }

  themeBtn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    applyTheme(cur === "dark" ? "light" : "dark");
  });

  // ==================== Toast 与剪贴板 ====================
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`已复制${label}：${text}`);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(`已复制${label}：${text}`);
    }
  }

  // ==================== 渲染 Hero 与 Demo Reel ====================
  $("#heroBadge").textContent = cfg.profile.roleBadge;
  $("#heroDesc").textContent = cfg.profile.subheadline;
  if (cfg.profile.resumeLink) {
    $("#navResumeBtn").setAttribute("href", cfg.profile.resumeLink);
  }

  $("#copyEmailHero").addEventListener("click", () =>
    copyText(cfg.profile.email, "邮箱")
  );

  $("#statsStrip").innerHTML = cfg.stats
    .map(
      (s) => `
      <div class="stat-item">
        <div class="val">${esc(s.value)}</div>
        <div class="lbl">${esc(s.label)}</div>
      </div>`
    )
    .join("");

  $("#reelTitle").textContent = cfg.demoReel.title;
  $("#reelDur").textContent = cfg.demoReel.duration;
  $("#reelSub").textContent = cfg.demoReel.subtitle;
  if (cfg.demoReel.coverImage) {
    const img = document.createElement("img");
    img.src = cfg.demoReel.coverImage;
    img.className = "reel-cover";
    img.alt = cfg.demoReel.title;
    $("#reelVisual").prepend(img);
  }

  function openDemoReel() {
    openModal({
      title: cfg.demoReel.title,
      role: `总时长 ${cfg.demoReel.duration}`,
      period: cfg.demoReel.subtitle,
      bilibiliBvid: cfg.demoReel.bilibiliBvid,
      videoMp4: cfg.demoReel.videoMp4,
      summary:
        "集中展示 UE5 动态雨天与双法线材质、B2UE 自动化管线插件、Blender/SP 三维美术作品，以及知乎黑客松《牌面之下》实机试玩片段。建议招聘官与面试官优先观看此 90 秒合集。",
      highlights: [],
      breakdown: [],
      links: cfg.profile.bilibiliHome
        ? [{ label: "访问 B 站个人主页", url: cfg.profile.bilibiliHome }]
        : [],
    });
  }

  $("#playReelBtn").addEventListener("click", openDemoReel);
  $("#reelCard").addEventListener("click", openDemoReel);

  // ==================== 渲染作品展馆与分类筛选 ====================
  const projectsGrid = $("#projectsGrid");
  let activeFilter = "all";

  function renderProjects() {
    const list =
      activeFilter === "all"
        ? cfg.projects
        : cfg.projects.filter((p) => p.category === activeFilter);

    projectsGrid.innerHTML = list
      .map((p) => {
        const isGalleryOnly = p.mediaMode === "gallery";
        const hasVideo = !isGalleryOnly && Boolean(p.bilibiliBvid || p.videoMp4 || (p.videos && p.videos.length));
        const badgeText = isGalleryOnly ? "▤ 图文 / 拆解" : (hasVideo ? "▶ 播放视频" : "▶ 查看详情");
        const coverHtml = p.coverImage
          ? `<img src="${esc(p.coverImage)}" alt="${esc(p.title)}" loading="lazy" />`
          : `<div class="art-cover-fallback theme-${esc(p.accentTheme || "rain")}">
               <span class="cover-kicker">${esc(p.categoryLabel)}</span>
               <div class="cover-big-title">${esc(p.title)}</div>
               <span class="cover-hint">在 portfolio-data.js 中配置 coverImage 即可替换为你的实机高清图</span>
             </div>`;

        return `
          <article class="project-card ${p.featured && activeFilter === "all" ? "featured" : ""}" data-id="${esc(p.id)}">
            <div class="card-cover">
              ${coverHtml}
              <span class="cover-badge">${esc(p.categoryLabel)}</span>
              <span class="cover-play">${badgeText}</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">${esc(p.title)}</h3>
              <p class="card-sub">${esc(p.subtitle)}</p>
              <div class="card-tags">
                ${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
              </div>
            </div>
          </article>`;
      })
      .join("");

    projectsGrid.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.getAttribute("data-id");
        const proj = cfg.projects.find((item) => item.id === id);
        if (proj) openModal(proj);
      });
    });
  }

  $("#filterBar").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    activeFilter = btn.getAttribute("data-filter");
    document
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.toggle("active", b === btn));
    renderProjects();
  });

  renderProjects();

  // ==================== 渲染能力矩阵 ====================
  $("#skillsGrid").innerHTML = cfg.skills
    .map(
      (s) => `
      <div class="skill-card">
        <div class="skill-head">
          <h3>${esc(s.title)}</h3>
          <span>${esc(s.en)}</span>
        </div>
        <ul class="skill-list">
          ${s.items.map((it) => `<li>${esc(it)}</li>`).join("")}
        </ul>
      </div>`
    )
    .join("");

  // ==================== 渲染深度游戏履历 ====================
  $("#fpsHeadline").textContent = cfg.gamingProfile.fpsHeadline;
  $("#fpsBars").innerHTML = cfg.gamingProfile.fpsGames
    .map(
      (g) => `
      <div class="bar-row">
        <div class="bar-row-top">
          <div>
            <span class="bar-name">${esc(g.name)}</span>
            <span class="bar-note">${esc(g.note)}</span>
          </div>
          <span class="bar-hrs">${esc(g.hours)}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${Number(g.percent) || 20}%"></div>
        </div>
      </div>`
    )
    .join("");

  $("#otherGames").innerHTML = cfg.gamingProfile.otherGames
    .map((name) => `<span class="other-tag">${esc(name)}</span>`)
    .join("");

  // ==================== 渲染页脚行动按钮 ====================
  const actionsHtml = [
    `<button class="btn btn-primary" id="copyEmailFoot">复制邮箱 (${esc(cfg.profile.email)})</button>`,
    `<button class="btn" id="copyPhoneFoot">复制电话 (${esc(cfg.profile.phone)})</button>`,
  ];
  if (cfg.profile.bilibiliHome) {
    actionsHtml.push(
      `<a class="btn" href="${esc(cfg.profile.bilibiliHome)}" target="_blank">B 站主页 ↗</a>`
    );
  }
  if (cfg.profile.githubHome) {
    actionsHtml.push(
      `<a class="btn" href="${esc(cfg.profile.githubHome)}" target="_blank">GitHub ↗</a>`
    );
  }
  $("#footerActions").innerHTML = actionsHtml.join("");
  $("#copyEmailFoot").addEventListener("click", () =>
    copyText(cfg.profile.email, "邮箱")
  );
  $("#copyPhoneFoot").addEventListener("click", () =>
    copyText(cfg.profile.phone, "手机号")
  );

  // ==================== 作品详情弹窗与视频播放器 ====================
  const modal = $("#projectModal");
  const modalBody = $("#modalBody");

  function buildSinglePlayer(bvid, mp4) {
    if (bvid) {
      const clean = encodeURIComponent(bvid.trim());
      return `<iframe
        src="https://player.bilibili.com/player.html?bvid=${clean}&page=1&high_quality=1&danmaku=0&autoplay=0"
        allowfullscreen="true"
        scrolling="no"
        sandbox="allow-top-navigation allow-same-origin allow-forms allow-scripts"
      ></iframe>`;
    }
    if (mp4) {
      return `<video controls preload="metadata" src="${esc(mp4)}"></video>`;
    }
    return `
      <div class="video-empty">
        <div class="v-icon">▶</div>
        <h4>视频展示位已就绪（支持 B 站内嵌或 MP4 直连）</h4>
        <p>
          将视频上传至 B 站后，打开 <code>portfolio-data.js</code>，在当前项目的
          <code>bilibiliBvid</code> 中填入 BV 号（如 <code>"BV1xx411c7mD"</code>）即可自动加载高清无弹幕播放器。
        </p>
      </div>`;
  }

  function buildVideoStage(proj) {
    if (proj.mediaMode === "gallery") return "";
    if (proj.videos && proj.videos.length > 1) {
      const first = proj.videos[0];
      const tabs = proj.videos
        .map(
          (v, i) =>
            `<button class="filter-btn ${i === 0 ? "active" : ""}" data-vid-idx="${i}" style="padding:5px 12px;font-size:12px;">▶ ${esc(v.label)}</button>`
        )
        .join("");
      return `
        <div>
          <div class="filter-bar" id="modalVideoTabs" style="margin-bottom:10px;">${tabs}</div>
          <div class="video-stage" id="modalVideoStage">${buildSinglePlayer(first.bilibiliBvid, first.videoMp4)}</div>
        </div>`;
    }
    return `<div class="video-stage">${buildSinglePlayer(proj.bilibiliBvid, proj.videoMp4)}</div>`;
  }

  function openModal(proj, syncHash = true) {
    $("#modalTitle").textContent = proj.title;
    $("#modalMeta").textContent = `${proj.role || ""}${proj.period ? "  ·  " + proj.period : ""}`;
    if (syncHash && proj.id && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", `#${encodeURIComponent(proj.id)}`);
    }

    const parts = [];
    const videoBlock = buildVideoStage(proj);
    if (videoBlock) parts.push(videoBlock);

    // 纯图文/图集模式优先将高清拆解图画廊置顶展示
    const breakdownBlock =
      proj.breakdown && proj.breakdown.length
        ? `
        <div>
          <div style="font-size:12.5px;font-weight:700;color:var(--brass);margin-bottom:8px;letter-spacing:1px;">
            ${proj.mediaMode === "gallery" ? "GALLERY · 场景实拍与设计图集（点击放大）" : "BREAKDOWN · 技术与画面拆解（点击放大）"}
          </div>
          <div class="breakdown-grid">
            ${proj.breakdown
              .map(
                (b) => `
                <figure class="bd-item" data-full="${esc(b.image)}">
                  <img src="${esc(b.image)}" alt="${esc(b.caption)}" loading="lazy" />
                  <figcaption>${esc(b.caption)}</figcaption>
                </figure>`
              )
              .join("")}
          </div>
        </div>`
        : "";

    if (proj.mediaMode === "gallery" && breakdownBlock) {
      parts.push(breakdownBlock);
    }

    if (proj.summary) {
      parts.push(`<div class="modal-summary">${esc(proj.summary)}</div>`);
    }

    if (proj.highlights && proj.highlights.length) {
      parts.push(`
        <div class="highlights-list">
          ${proj.highlights
            .map(
              (h) => `
              <div class="hl-item">
                <h4>${esc(h.title)}</h4>
                <p>${esc(h.detail)}</p>
              </div>`
            )
            .join("")}
        </div>`);
    }

    if (proj.mediaMode !== "gallery" && breakdownBlock) {
      parts.push(breakdownBlock);
    }

    const linkButtons = [];
    if (proj.bilibiliBvid) {
      linkButtons.push(
        `<a class="btn btn-primary" href="https://www.bilibili.com/video/${encodeURIComponent(proj.bilibiliBvid)}" target="_blank">前往 B 站观看高清原片 ↗</a>`
      );
    }
    if (proj.links && proj.links.length) {
      proj.links.forEach((lk) => {
        linkButtons.push(
          `<a class="btn" href="${esc(lk.url)}" target="_blank">${esc(lk.label)} ↗</a>`
        );
      });
    }
    if (linkButtons.length) {
      parts.push(`<div class="modal-links">${linkButtons.join("")}</div>`);
    }

    modalBody.innerHTML = parts.join("");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    // 多视频 Tab 切换
    const vidTabs = modalBody.querySelector("#modalVideoTabs");
    if (vidTabs && proj.videos) {
      vidTabs.addEventListener("click", (ev) => {
        const btn = ev.target.closest("[data-vid-idx]");
        if (!btn) return;
        const idx = Number(btn.getAttribute("data-vid-idx"));
        const target = proj.videos[idx];
        if (!target) return;
        vidTabs.querySelectorAll("[data-vid-idx]").forEach((b) => b.classList.toggle("active", b === btn));
        const stage = modalBody.querySelector("#modalVideoStage");
        if (stage) stage.innerHTML = buildSinglePlayer(target.bilibiliBvid, target.videoMp4);
      });
    }

    // 绑定拆解图灯箱放大
    modalBody.querySelectorAll(".bd-item").forEach((fig) => {
      fig.addEventListener("click", () => {
        $("#lightboxImg").src = fig.getAttribute("data-full");
        $("#lightbox").classList.add("open");
      });
    });
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    modalBody.innerHTML = ""; // 停止 iframe/video 播放
    document.body.style.overflow = "";
    const curHash = decodeURIComponent((window.location.hash || "").replace(/^#/, ""));
    if (curHash && cfg.projects.some((p) => p.id === curHash) && window.history && window.history.replaceState) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  // 支持通过 URL 锚点（如 #hospital-and-gaia）或查询参数（?project=hospital-and-gaia）免登录直达项目详情与高清图集
  function openProjectFromUrl() {
    const hashId = decodeURIComponent((window.location.hash || "").replace(/^#/, ""));
    const paramId = new URLSearchParams(window.location.search).get("project") || "";
    const targetId = hashId || paramId;
    if (!targetId) return;
    const proj = cfg.projects.find((item) => item.id === targetId);
    if (proj) {
      openModal(proj, false);
    }
  }

  window.addEventListener("hashchange", openProjectFromUrl);
  openProjectFromUrl();

  $("#modalClose").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  $("#lightbox").addEventListener("click", () => {
    $("#lightbox").classList.remove("open");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if ($("#lightbox").classList.contains("open")) {
        $("#lightbox").classList.remove("open");
      } else if (modal.classList.contains("open")) {
        closeModal();
      }
    }
  });
})();
