/**
 * =====================================================================
 *  EACH RECORDS — Three.js 3D 卧式发烧级胡桃木黑胶唱片机交互主引擎
 *  - 旗舰 Hi-Fi 平放唱机全程序化精密建模：
 *    倒角黑胡桃木三明治机身 · CNC 频闪点阵铝转盘 · 防静电橡胶垫 ·
 *    镀铬锥顶主轴 · 琥珀频闪灯塔 · 物理微动 START/STOP & 33/45 RPM 键 ·
 *    3D 真实 S 型抛光金属唱臂（双轴云台 / 配重锤 / 抗滑旋钮 / 液压升降杆 /
 *    镂空唱头壳 / 酒红 MM 唱头）· 精密音量推子 · 背面镀金 RCA 端子与合页
 *  - Disney 12 原则物理放片仪式动画状态机：
 *    抬臂归位 → 垂直拔出旧片弧线退场 → 新片三维抛物弧线飞入对准 →
 *    重力套轴落盘微阻尼回弹 → 按键微动/频闪点亮/扭矩加速 → 液压缓降落针
 *  - 完整保留 6 大路由（#home / #projects / #record / #project / #about / #contact）
 *    与本地 file:// + GitHub Pages 100% 零跨域兼容
 * =====================================================================
 */
(() => {
  const DATA = window.VINYL_PORTFOLIO;
  const THUMBS = window.RECORD_THUMBS || {};
  if (!DATA || !window.THREE) return;

  const $ = (s) => document.querySelector(s);
  const esc = (str = "") =>
    String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  // ==================== 精确缓动与数学工具（Disney 间距控制） ====================
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeInCubic = (t) => Math.pow(clamp(t, 0, 1), 3);
  const easeInQuad = (t) => {
    const x = clamp(t, 0, 1);
    return x * x;
  };
  const easeOutQuad = (t) => {
    const x = clamp(t, 0, 1);
    return 1 - (1 - x) * (1 - x);
  };
  const easeInOutCubic = (t) => {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const easeOutQuint = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 5);
  const easeOutBack = (t, s = 1.15) => {
    const x = clamp(t, 0, 1) - 1;
    return 1 + (s + 1) * x * x * x + s * x * x;
  };

  // ==================== 接入独立清吧黑胶爵士混合声学引擎 (jazz-audio.js) ====================
  const audio = window.JazzVinylAudio || {
    volume: 0.62, muted: false, playing: false, unlocked: false,
    init() {}, setTrack() {}, setRpmMode() {}, triggerSpinDownStop() {},
    startNeedlePlayback() {}, setPlaying() {}, unlockFromGesture() {},
    setMuted() {}, cycleVolume() { return 0.62; }, click() {}, playDiscDrop() {}, playNeedleTouch() {},
  };

  // 首次手势温柔解锁清吧爵士乐（若直接点声音图标，由其专属监听器一步开启）
  const unlockAudio = (e) => {
    if (e && e.target && e.target.closest && e.target.closest("#soundBtn")) return;
    audio.unlockFromGesture();
  };
  window.addEventListener("pointerdown", unlockAudio, { passive: true });
  window.addEventListener("keydown", unlockAudio, { passive: true });

  // ==================== Toast & 剪贴板 ====================
  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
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
    audio.click(660);
    showToast(`已复制${label}：${text}`);
  }

  // ==================== 高精度程序化 PBR 纹理工坊 ====================

  // 1. 黑胡桃木实木双通道纹理（Albedo + Roughness/Bump）
  function createWalnutTexturePair() {
    const w = 1024, h = 512;
    const cColor = document.createElement("canvas");
    cColor.width = w;
    cColor.height = h;
    const ctx = cColor.getContext("2d");

    const cRough = document.createElement("canvas");
    cRough.width = w;
    cRough.height = h;
    const rtx = cRough.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#502c17");
    grad.addColorStop(0.32, "#3f2110");
    grad.addColorStop(0.68, "#56301a");
    grad.addColorStop(1, "#32190c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    rtx.fillStyle = "#7a7a7a";
    rtx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 1.4) {
      const n1 = Math.sin(y * 0.028) * 0.5 + 0.5;
      const n2 = Math.sin(y * 0.145 + Math.cos(y * 0.045) * 2.1) * 0.5 + 0.5;
      const mix = n1 * 0.55 + n2 * 0.45;
      ctx.strokeStyle =
        mix > 0.5
          ? `rgba(24, 10, 4, ${0.15 + (mix - 0.5) * 0.52})`
          : `rgba(148, 88, 44, ${0.09 + (0.5 - mix) * 0.3})`;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const dy = Math.sin(x * 0.005 + y * 0.014) * 7 + Math.sin(x * 0.017 + y * 0.055) * 2.2;
        if (x === 0) ctx.moveTo(x, y + dy);
        else ctx.lineTo(x, y + dy);
      }
      ctx.stroke();

      const rv = Math.round(105 + mix * 58);
      rtx.strokeStyle = `rgb(${rv},${rv},${rv})`;
      rtx.lineWidth = 1.2;
      rtx.beginPath();
      for (let x = 0; x <= w; x += 32) {
        const dy = Math.sin(x * 0.005 + y * 0.014) * 7;
        if (x === 0) rtx.moveTo(x, y + dy);
        else rtx.lineTo(x, y + dy);
      }
      rtx.stroke();
    }

    // 细腻天然导管木孔
    ctx.fillStyle = "rgba(18, 8, 3, 0.28)";
    rtx.fillStyle = "rgb(190,190,190)";
    for (let i = 0; i < 620; i++) {
      const px = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1) * w;
      const py = Math.abs((Math.sin(i * 78.233) * 43758.5453) % 1) * h;
      const len = 7 + (i % 18);
      ctx.fillRect(px, py, len, 1.1);
      rtx.fillRect(px, py, len, 1.3);
    }

    const map = new THREE.CanvasTexture(cColor);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.encoding = THREE.sRGBEncoding;
    map.anisotropy = 8;

    const roughMap = new THREE.CanvasTexture(cRough);
    roughMap.wrapS = roughMap.wrapT = THREE.RepeatWrapping;
    roughMap.anisotropy = 4;

    return { map, roughMap };
  }

  // 2. 深空灰 CNC 细拉丝铝面板纹理
  function createAnodizedPlateTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 1024, 1024);
    g.addColorStop(0, "#1c1e23");
    g.addColorStop(0.5, "#17191e");
    g.addColorStop(1, "#1f2228");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 1024);

    // 细腻水平拉丝纹
    for (let y = 0; y < 1024; y += 2) {
      const v = Math.abs(Math.sin(y * 12.71) * 43758.5) % 1;
      ctx.fillStyle = v > 0.5 ? `rgba(255,255,255,${0.012 + (v - 0.5) * 0.025})` : `rgba(0,0,0,0.04)`;
      ctx.fillRect(0, y, 1024, 1);
    }
    // 面板前缘极简丝印标识（精准位于面板右前角）
    ctx.fillStyle = "rgba(226, 212, 186, 0.72)";
    ctx.font = '700 18px -apple-system, "Helvetica Neue", sans-serif';
    ctx.textAlign = "right";
    ctx.fillText("EACH  ·  MK.II DIRECT DRIVE", 955, 968);
    ctx.fillStyle = "rgba(255, 255, 255, 0.34)";
    ctx.font = '600 11px monospace';
    ctx.fillText("QUARTZ LOCKED PRECISION TURNTABLE", 955, 988);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // 3. Technics 标志性 CNC 铝合金转盘频闪测速点阵纹理（Strobe Dots）
  function createStrobeRimTextures() {
    const w = 2048, h = 192;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");

    const cb = document.createElement("canvas");
    cb.width = w;
    cb.height = h;
    const btx = cb.getContext("2d");

    // 阳极深炭黑凹槽底 + 上下精车亮银倒角带
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#d7dce4");
    bg.addColorStop(0.11, "#9aa2ae");
    bg.addColorStop(0.16, "#1a1c21");
    bg.addColorStop(0.84, "#15171b");
    bg.addColorStop(0.89, "#9aa2ae");
    bg.addColorStop(1, "#cfd5de");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    btx.fillStyle = "#505050";
    btx.fillRect(0, 0, w, h);

    // 四排精车高亮测速点阵（大点居中，上下辅排细点）
    const rows = [
      { y: 52, r: 6.2, count: 144 },
      { y: 92, r: 11.2, count: 120 },
      { y: 132, r: 6.2, count: 144 },
      { y: 158, r: 4.0, count: 180 },
    ];

    rows.forEach((row) => {
      const step = w / row.count;
      for (let i = 0; i < row.count; i++) {
        const cx = i * step + step * 0.5;
        const dg = ctx.createRadialGradient(cx - row.r * 0.25, row.y - row.r * 0.25, 1, cx, row.y, row.r);
        dg.addColorStop(0, "#ffffff");
        dg.addColorStop(0.6, "#c9d0da");
        dg.addColorStop(1, "#6f7784");
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(cx, row.y, row.r, 0, Math.PI * 2);
        ctx.fill();

        btx.fillStyle = "#f2f2f2";
        btx.beginPath();
        btx.arc(cx, row.y, row.r, 0, Math.PI * 2);
        btx.fill();
      }
    });

    const map = new THREE.CanvasTexture(c);
    map.wrapS = THREE.RepeatWrapping;
    map.encoding = THREE.sRGBEncoding;
    map.anisotropy = 8;

    const bumpMap = new THREE.CanvasTexture(cb);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.anisotropy = 4;

    return { map, bumpMap };
  }

  // 4. 防静电黑色橡胶转盘垫纹理（换碟间隙可见高级同心凹槽）
  function createSlipmatTextures() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d");
    const cx = 512, cy = 512;

    const bg = ctx.createRadialGradient(cx, cy, 30, cx, cy, 512);
    bg.addColorStop(0, "#1d1f24");
    bg.addColorStop(0.7, "#131519");
    bg.addColorStop(1, "#0e1014");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 1024);

    // 精密防滑同心槽纹
    for (let r = 80; r < 498; r += 8) {
      ctx.strokeStyle = r % 24 === 0 ? "rgba(255,255,255,0.065)" : "rgba(0,0,0,0.42)";
      ctx.lineWidth = r % 24 === 0 ? 1.8 : 2.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // 中心压印品牌微标
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 168, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.font = "700 22px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("EACH · ANTI-STATIC MAT", cx, cy - 92);
    ctx.font = "600 14px monospace";
    ctx.fillText("DIRECT DRIVE PRECISION", cx, cy + 108);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // 5. 径向拉丝金属纹理（旋钮/云台环）
  function createBrushedMetalTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    const cx = 256, cy = 256;
    ctx.fillStyle = "#22252b";
    ctx.fillRect(0, 0, 512, 512);

    for (let a = 0; a < 360; a += 1.2) {
      const rad = (a * Math.PI) / 180;
      const lum = Math.round(48 + Math.pow(Math.abs(Math.sin(rad * 2 + 0.55)), 2.0) * 95);
      ctx.strokeStyle = `rgb(${lum},${lum + 2},${lum + 4})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(rad) * 260, cy + Math.sin(rad) * 260);
      ctx.stroke();
    }
    for (let r = 8; r < 252; r += 3) {
      ctx.strokeStyle = r % 6 === 0 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // 6. 音臂 VTA 精密刻度底环纹理
  function createArmBaseScaleTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    const cx = 256, cy = 256;

    const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, 256);
    g.addColorStop(0, "#24272e");
    g.addColorStop(0.75, "#191b20");
    g.addColorStop(1, "#121418");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 72; i++) {
      const ang = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      ctx.strokeStyle = major ? "rgba(235, 226, 210, 0.72)" : "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = major ? 2.5 : 1.2;
      const r1 = major ? 204 : 216;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * 238, cy + Math.sin(ang) * 238);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // 7. 音高/音量推子刻度盘纹理
  function createFaderScaleTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 768;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#16181d";
    ctx.fillRect(0, 0, 256, 768);

    // 凹槽轨道
    ctx.fillStyle = "#08090c";
    ctx.fillRect(114, 52, 28, 664);

    // 两侧精密刻度线
    for (let i = 0; i <= 24; i++) {
      const y = 76 + (i / 24) * 616;
      const major = i % 4 === 0;
      const mid = i === 12;
      ctx.strokeStyle = mid
        ? "#e8a85a"
        : major
          ? "rgba(255,255,255,0.68)"
          : "rgba(255,255,255,0.24)";
      ctx.lineWidth = mid ? 4 : major ? 2.6 : 1.5;
      const len = mid ? 42 : major ? 32 : 18;
      ctx.beginPath();
      ctx.moveTo(98 - len, y);
      ctx.lineTo(98, y);
      ctx.moveTo(158, y);
      ctx.lineTo(158 + len, y);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.font = "700 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText("VOL +", 128, 36);
    ctx.fillText("MIN -", 128, 750);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // 8. 黑胶沟槽凹凸贴图（细腻柔和对比度，彻底消除斜视角摩尔纹，同时保留真实微距环纹）
  function createGrooveBumpTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d");
    const cx = 512, cy = 512;
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 1024, 1024);

    for (let r = 180; r < 498; r += 4.5) {
      const bright = r % 9 < 4.5 ? 142 : 114;
      ctx.strokeStyle = `rgb(${bright},${bright},${bright})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    [262, 344, 426].forEach((r) => {
      ctx.strokeStyle = "#808080";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 8;
    return tex;
  }

  // 9. 黑胶真实各向异性“蝴蝶高光”透明层（不随盘面旋转，模拟棚拍主灯在微米沟槽上的真实衍射反光！）
  function createVinylButterflySheenTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    const cx = 256, cy = 256;
    ctx.clearRect(0, 0, 512, 512);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 250, 0, Math.PI * 2);
    ctx.arc(cx, cy, 88, 0, Math.PI * 2, true);
    ctx.clip();

    for (let a = 0; a < 360; a += 1) {
      const rad = (a * Math.PI) / 180;
      // 对角主反光束 + 轻微辅光束
      const s1 = Math.pow(Math.max(0, Math.cos(rad * 2 - 1.35)), 11);
      const s2 = Math.pow(Math.max(0, Math.cos(rad * 2 + 0.55)), 16) * 0.35;
      const spec = s1 + s2;
      if (spec > 0.01) {
        const g = ctx.createLinearGradient(
          cx + Math.cos(rad) * 86,
          cy + Math.sin(rad) * 86,
          cx + Math.cos(rad) * 252,
          cy + Math.sin(rad) * 252
        );
        g.addColorStop(0, `rgba(255, 250, 242, ${spec * 0.25})`);
        g.addColorStop(0.55, `rgba(255, 255, 255, ${spec * 0.72})`);
        g.addColorStop(1, `rgba(230, 240, 255, ${spec * 0.18})`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * 88, cy + Math.sin(rad) * 88);
        ctx.lineTo(cx + Math.cos(rad) * 250, cy + Math.sin(rad) * 250);
        ctx.stroke();
      }
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // 10. 桌面柔和接触 AO 阴影贴图（对应卧式宽机身 + 4 只避震脚钉）
  function createContactShadowTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 512);

    // 清吧暖夜桌面漫反射投影 + 4 只避震脚钉深邃接触暗影
    for (let i = 0; i < 18; i++) {
      const pad = 24 + i * 3.8;
      ctx.fillStyle = `rgba(4, 3, 2, ${0.042 * (1 - i / 20)})`;
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(pad, pad + 34, 512 - pad * 2, 444 - pad * 2, 32)
        : ctx.rect(pad, pad + 34, 512 - pad * 2, 444 - pad * 2);
      ctx.fill();
    }

    // 4 只避震脚钉精准深色接触暗影
    [
      [112, 134],
      [400, 134],
      [112, 378],
      [400, 378],
    ].forEach(([fx, fy]) => {
      const fg = ctx.createRadialGradient(fx, fy, 6, fx, fy, 52);
      fg.addColorStop(0, "rgba(0, 0, 0, 0.72)");
      fg.addColorStop(0.55, "rgba(0, 0, 0, 0.28)");
      fg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 52, 0, Math.PI * 2);
      ctx.fill();
    });

    return new THREE.CanvasTexture(c);
  }

  // 11. 经典黑胶盘面（#home & 01/09 About）
  function createClassicBlackVinylTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d");
    const cx = 512, cy = 512;

    ctx.fillStyle = "#08090b";
    ctx.fillRect(0, 0, 1024, 1024);

    for (let a = 0; a < 360; a += 1) {
      const rad = (a * Math.PI) / 180;
      const spec = Math.pow(Math.max(0, Math.cos(rad * 2 - 1.15)), 9);
      if (spec > 0.02) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${spec * 0.15})`;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(rad) * 176, cy + Math.sin(rad) * 176);
        ctx.lineTo(cx + Math.cos(rad) * 504, cy + Math.sin(rad) * 504);
        ctx.stroke();
      }
    }

    for (let r = 180; r < 502; r += 3.2) {
      ctx.strokeStyle = r % 9.6 < 3.2 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.58)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 中心经典复古红/绿/米白圆标
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 174, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = "#cc4425";
    ctx.fillRect(cx - 180, cy - 180, 360, 360);

    ctx.fillStyle = "#2d6f3d";
    ctx.beginPath();
    ctx.moveTo(cx - 190, cy - 190);
    ctx.lineTo(cx + 190, cy + 190);
    ctx.lineTo(cx - 190, cy + 190);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#f4efe2";
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(cx - 170, cy - 170);
    ctx.lineTo(cx + 170, cy + 170);
    ctx.stroke();

    ctx.fillStyle = "#f4efe2";
    ctx.font = "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("EACH RECORDS", cx + 52, cy - 72);
    ctx.font = "600 14px sans-serif";
    ctx.fillText("STEREO · 33⅓ RPM", cx + 62, cy - 48);

    ctx.fillStyle = "#f4efe2";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("PORTFOLIO 2026", cx - 52, cy + 88);
    ctx.fillStyle = "#e7c980";
    ctx.fillRect(cx - 102, cy + 44, 52, 22);
    ctx.fillStyle = "#1d261e";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText("TA · 3D", cx - 76, cy + 60);
    ctx.restore();

    // 主轴小孔暗圈
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fillStyle = "#0e1014";
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    return tex;
  }

  // 12. 全部 8 张作品专属 1:1 彩胶盘面纹理（100% 沿用已精修好的智能扩图与斜线官方图标版）
  function createProjectPictureDiscTexture(rec) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d");
    const cx = 512, cy = 512;

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;

    const drawOverlayAndLabel = () => {
      for (let r = 185; r < 504; r += 4) {
        ctx.strokeStyle = r % 8 === 0 ? "rgba(255,255,255,0.065)" : "rgba(0,0,0,0.11)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (rec.id !== "b2ue-bridge") {
        ctx.strokeStyle = "rgba(255,255,255,0.38)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(cx, cy, 318, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = "rgba(14,15,18,0.9)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, 507, 0, Math.PI * 2);
      ctx.stroke();

      // 中心哑光黑圆标
      ctx.beginPath();
      ctx.arc(cx, cy, 168, 0, Math.PI * 2);
      ctx.fillStyle = "#121317";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 148, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.48)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.font = "700 22px -apple-system, sans-serif";
      ctx.fillText(`each · ${rec.projectNo}`, 0, -88);
      ctx.fillStyle = "rgba(255,255,255,0.74)";
      ctx.font = "500 15px -apple-system, sans-serif";
      ctx.fillText(rec.shortName || rec.recordTitle, 0, 98);
      ctx.font = "600 14px -apple-system, sans-serif";
      ctx.fillStyle = "rgba(255,255,255,0.56)";
      ctx.fillText(`- ${rec.year || "2026"} -`, 0, 122);
      ctx.restore();

      // 中心主轴穿透孔视觉暗圈
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fillStyle = "#0a0b0e";
      ctx.fill();

      tex.needsUpdate = true;
    };

    const drawFallbackOrBlueprint = () => {
      const g = ctx.createRadialGradient(cx * 0.72, cy * 0.65, 60, cx, cy, 520);
      g.addColorStop(0, rec.accentColor || "#3a7d6c");
      g.addColorStop(0.65, rec.secondaryColor || "#141822");
      g.addColorStop(1, "#0d0f14");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1024, 1024);

      if (rec.id === "b2ue-bridge") {
        // 34° 斜切分割 · 官方 Blender ↔ Unreal Engine 5 高定平面彩胶
        ctx.fillStyle = "#18171c";
        ctx.fillRect(0, 0, 1024, 1024);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(1024, 166);
        ctx.lineTo(1024, 1024);
        ctx.lineTo(0, 1024);
        ctx.lineTo(0, 858);
        ctx.closePath();
        ctx.fillStyle = "#0c121e";
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.lineWidth = 1;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(1024, 0);
        ctx.lineTo(1024, 166);
        ctx.lineTo(0, 858);
        ctx.closePath();
        ctx.clip();
        ctx.strokeStyle = "rgba(234, 118, 0, 0.065)";
        for (let gv = 36; gv < 1024; gv += 36) {
          ctx.beginPath();
          ctx.moveTo(0, gv);
          ctx.lineTo(1024, gv);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(gv, 0);
          ctx.lineTo(gv, 1024);
          ctx.stroke();
        }
        const gL = ctx.createRadialGradient(270, 355, 20, 270, 355, 310);
        gL.addColorStop(0, "rgba(234, 118, 0, 0.24)");
        gL.addColorStop(0.55, "rgba(234, 118, 0, 0.07)");
        gL.addColorStop(1, "rgba(234, 118, 0, 0)");
        ctx.fillStyle = gL;
        ctx.fillRect(0, 0, 1024, 1024);
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(1024, 166);
        ctx.lineTo(1024, 1024);
        ctx.lineTo(0, 1024);
        ctx.lineTo(0, 858);
        ctx.closePath();
        ctx.clip();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.075)";
        for (let gv = 36; gv < 1024; gv += 36) {
          ctx.beginPath();
          ctx.moveTo(0, gv);
          ctx.lineTo(1024, gv);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(gv, 0);
          ctx.lineTo(gv, 1024);
          ctx.stroke();
        }
        const gR = ctx.createRadialGradient(755, 670, 20, 755, 670, 310);
        gR.addColorStop(0, "rgba(56, 189, 248, 0.24)");
        gR.addColorStop(0.55, "rgba(56, 189, 248, 0.06)");
        gR.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = gR;
        ctx.fillRect(0, 0, 1024, 1024);
        ctx.restore();
        ctx.restore();

        const seamGrad = ctx.createLinearGradient(96, 792, 928, 232);
        seamGrad.addColorStop(0, "rgba(234, 118, 0, 0.15)");
        seamGrad.addColorStop(0.28, "rgba(245, 158, 11, 0.85)");
        seamGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.95)");
        seamGrad.addColorStop(0.72, "rgba(56, 189, 248, 0.85)");
        seamGrad.addColorStop(1, "rgba(56, 189, 248, 0.15)");

        ctx.strokeStyle = seamGrad;
        ctx.lineWidth = 10;
        ctx.globalAlpha = 0.2;
        ctx.beginPath();
        ctx.moveTo(0, 858);
        ctx.lineTo(1024, 166);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 858);
        ctx.lineTo(1024, 166);
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        for (let i = 0; i < 96; i++) {
          const ang = (i / 96) * Math.PI * 2;
          const major = i % 8 === 0;
          const isUE = Math.sin(ang) > -0.675 * Math.cos(ang);
          ctx.strokeStyle = isUE
            ? major ? "rgba(125, 211, 252, 0.55)" : "rgba(125, 211, 252, 0.18)"
            : major ? "rgba(245, 178, 92, 0.55)" : "rgba(245, 178, 92, 0.18)";
          ctx.lineWidth = major ? 2.2 : 1.1;
          const r1 = major ? 452 : 464;
          const r2 = 478;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * r2);
          ctx.stroke();
        }
        ctx.strokeStyle = "rgba(255, 255, 255, 0.32)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 424, -Math.PI * 0.44, -Math.PI * 0.16);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 424, Math.PI * 0.56, Math.PI * 0.84);
        ctx.stroke();
        ctx.restore();

        const sans = '"Segoe UI", "Helvetica Neue", "PingFang SC", Arial, sans-serif';
        ctx.textAlign = "center";

        ctx.fillStyle = "#f7f3ed";
        ctx.font = `700 22px ${sans}`;
        ctx.fillText("BLENDER", 274, 468);
        ctx.fillStyle = "rgba(245, 178, 92, 0.82)";
        ctx.font = `600 13px ${sans}`;
        ctx.fillText("RH  ·  (X, Y, Z)", 274, 492);

        ctx.fillStyle = "#f4f7fc";
        ctx.font = `700 22px ${sans}`;
        ctx.fillText("UNREAL 5", 748, 764);
        ctx.fillStyle = "rgba(125, 211, 252, 0.85)";
        ctx.font = `600 13px ${sans}`;
        ctx.fillText("LH  ·  (X, -Y, Z)", 748, 788);

        ctx.fillStyle = "rgba(244, 246, 250, 0.78)";
        ctx.font = `600 15px ${sans}`;
        ctx.fillText("FBX  ·  ORM  ·  MANIFEST", 660, 218);
        ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
        ctx.font = `500 12px ${sans}`;
        ctx.fillText("ASSET BRIDGE PIPELINE v3.1.2", 660, 240);

        ctx.fillStyle = "rgba(232, 206, 152, 0.85)";
        ctx.font = `600 15px ${sans}`;
        ctx.fillText("BP_ChildActor  ↔  C++ Refresh", 374, 834);
        ctx.fillStyle = "rgba(125, 211, 252, 0.56)";
        ctx.font = `500 12px ${sans}`;
        ctx.fillText("15 UNIT TESTS  ·  GITHUB CI", 374, 856);

        const blenderSvg =
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 181 148">' +
          '<g transform="matrix(.281 0 0 .281 -41.8 -43.7)">' +
          '<g transform="matrix(21.6 0 0 21.6 -4857 7665)"><path fill="#fff" d="m243-334c0.106-1.89 1.03-3.56 2.43-4.74 1.37-1.16 3.21-1.87 5.23-1.87 2.01 0 3.85 0.709 5.22 1.87 1.4 1.18 2.32 2.85 2.43 4.74 0.106 1.94-0.675 3.75-2.04 5.09-1.4 1.36-3.38 2.22-5.61 2.22s-4.22-0.854-5.61-2.22c-1.37-1.34-2.15-3.14-2.04-5.08z"/></g>' +
          '<g transform="matrix(11.1 0 0 11.1 -2215 4153)">' +
          '<path fill="#265787" d="m243-334c0.106-1.89 1.03-3.56 2.43-4.74 1.37-1.16 3.21-1.87 5.23-1.87 2.01 0 3.85 0.709 5.22 1.87 1.4 1.18 2.32 2.85 2.43 4.74 0.106 1.94-0.675 3.75-2.04 5.09-1.4 1.36-3.38 2.22-5.61 2.22s-4.22-0.854-5.61-2.22c-1.37-1.34-2.15-3.14-2.04-5.08z"/>' +
          '<path fill="#ea7600" d="m231-330c0.013 0.74 0.249 2.18 0.603 3.3 0.744 2.38 2.01 4.58 3.76 6.51 1.8 1.99 4.02 3.59 6.58 4.73 2.69 1.19 5.61 1.8 8.64 1.8 3.03-4e-3 5.95-0.624 8.64-1.83 2.56-1.15 4.78-2.75 6.58-4.75 1.76-1.95 3.02-4.15 3.76-6.53 0.375-1.2 0.612-2.42 0.707-3.64 0.093-1.2 0.054-2.41-0.117-3.62-0.334-2.35-1.15-4.56-2.4-6.56-1.14-1.85-2.62-3.46-4.38-4.82l4e-3 -3e-3 -17.7-13.6c-0.016-0.012-0.029-0.025-0.046-0.036-1.16-0.892-3.12-0.889-4.39 5e-3 -1.29 0.904-1.44 2.4-0.29 3.34l-5e-3 5e-3 7.39 6.01-22.5 0.024h-0.03c-1.86 2e-3 -3.65 1.22-4 2.77-0.364 1.57 0.9 2.88 2.84 2.88l-3e-3 7e-3 11.4-0.022-20.4 15.6c-0.026 0.019-0.054 0.039-0.078 0.058-1.92 1.47-2.54 3.92-1.33 5.46 1.23 1.57 3.84 1.58 5.78 9e-3l11.1-9.1s-0.162 1.23-0.149 1.96zm28.6 4.11c-2.29 2.33-5.5 3.66-8.96 3.66-3.47 6e-3 -6.68-1.3-8.97-3.63-1.12-1.14-1.94-2.44-2.45-3.83-0.497-1.37-0.69-2.82-0.562-4.28 0.121-1.43 0.547-2.8 1.23-4.03 0.668-1.21 1.59-2.31 2.72-3.24 2.23-1.81 5.06-2.8 8.02-2.8 2.97-4e-3 5.8 0.969 8.03 2.78 1.13 0.924 2.05 2.02 2.72 3.23 0.683 1.23 1.11 2.59 1.23 4.03 0.126 1.46-0.067 2.91-0.564 4.28-0.508 1.4-1.33 2.7-2.45 3.84z"/>' +
          '</g></g></svg>';

        const unrealSvg =
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' +
          '<path fill="#ffffff" d="M12 0a12 12 0 1012 12A12 12 0 0012 0zm0 23.52A11.52 11.52 0 1123.52 12 11.52 11.52 0 0112 23.52zm7.13-9.791c-.206.997-1.126 3.557-4.06 4.942l-1.179-1.325-1.988 2a7.338 7.338 0 01-5.804-2.978 2.859 2.859 0 00.65.123c.326.006.678-.114.678-.66v-5.394a.89.89 0 00-1.116-.89c-.92.212-1.656 2.509-1.656 2.509a7.304 7.304 0 012.528-5.597 7.408 7.408 0 013.73-1.721c-1.006.573-1.57 1.507-1.57 2.29 0 1.262.76 1.109.984.923v7.28a1.157 1.157 0 00.148.256 1.075 1.075 0 00.88.445c.76 0 1.747-.868 1.747-.868V9.172c0-.6-.452-1.324-.905-1.572 0 0 .838-.149 1.484.346a5.537 5.537 0 01.387-.425c1.508-1.48 2.929-1.902 4.112-2.112 0 0-2.151 1.69-2.151 3.96 0 1.687.043 5.801.043 5.801.799.771 1.986-.342 3.059-1.441Z"/>' +
          '</svg>';

        const bImg = new Image();
        bImg.onload = () => {
          ctx.drawImage(bImg, 182, 286, 174, 142);
          drawOverlayAndLabel();
        };
        bImg.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(blenderSvg);

        const uImg = new Image();
        uImg.onload = () => {
          ctx.drawImage(uImg, 676, 580, 144, 144);
          drawOverlayAndLabel();
        };
        uImg.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(unrealSvg);
      }
      drawOverlayAndLabel();
    };

    const dataUrl = THUMBS[rec.id];
    if (dataUrl) {
      drawFallbackOrBlueprint();
      const img = new Image();
      img.onload = () => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, 512, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, 0, 0, 1024, 1024);
        const vig = ctx.createRadialGradient(cx, cy, 240, cx, cy, 512);
        vig.addColorStop(0, "rgba(255,255,255,0.02)");
        vig.addColorStop(1, "rgba(0,0,0,0.2)");
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, 1024, 1024);
        ctx.restore();
        drawOverlayAndLabel();
      };
      img.src = dataUrl;
    } else {
      drawFallbackOrBlueprint();
    }

    return tex;
  }

  // 13. 高对比度黑白液态铬金属圆盘纹理（About / Contact 页右侧标志视觉）
  function createLiquidChromeTextures() {
    const cColor = document.createElement("canvas");
    cColor.width = 512;
    cColor.height = 512;
    const ctxC = cColor.getContext("2d");

    const cBump = document.createElement("canvas");
    cBump.width = 512;
    cBump.height = 512;
    const ctxB = cBump.getContext("2d");

    const imgC = ctxC.createImageData(512, 512);
    const imgB = ctxB.createImageData(512, 512);
    const dC = imgC.data;
    const dB = imgB.data;

    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 512; x++) {
        const nx = (x - 256) / 256;
        const ny = (y - 256) / 256;
        const r = Math.sqrt(nx * nx + ny * ny);
        const a = Math.atan2(ny, nx);
        const warp = Math.sin(nx * 4.2 + Math.cos(ny * 3.8) * 1.4);
        const swirl =
          Math.sin(r * 15 - a * 3 + warp * 2.4) * 0.55 +
          Math.cos(nx * 7.5 - ny * 6.5 + r * 7.0) * 0.45;

        const chromeBand = Math.sin(swirl * 3.4);
        const lum = chromeBand > 0.15
          ? Math.round(195 + Math.min(1, (chromeBand - 0.15) * 1.2) * 58)
          : chromeBand < -0.1
            ? Math.round(14 + Math.max(0, 1 + chromeBand) * 32)
            : Math.round(92 + chromeBand * 220);

        const bumpV = Math.max(0, Math.min(255, Math.round(128 + swirl * 115)));
        const idx = (y * 512 + x) * 4;
        dC[idx] = lum;
        dC[idx + 1] = lum + (lum < 250 ? 2 : 0);
        dC[idx + 2] = Math.min(255, lum + 5);
        dC[idx + 3] = 255;

        dB[idx] = bumpV;
        dB[idx + 1] = bumpV;
        dB[idx + 2] = bumpV;
        dB[idx + 3] = 255;
      }
    }
    ctxC.putImageData(imgC, 0, 0);
    ctxB.putImageData(imgB, 0, 0);

    ctxC.strokeStyle = "rgba(17, 18, 22, 0.72)";
    ctxC.lineWidth = 6;
    ctxC.beginPath();
    ctxC.arc(256, 256, 252, 0, Math.PI * 2);
    ctxC.stroke();

    const colorTex = new THREE.CanvasTexture(cColor);
    colorTex.encoding = THREE.sRGBEncoding;
    colorTex.anisotropy = 8;

    const bumpTex = new THREE.CanvasTexture(cBump);
    bumpTex.anisotropy = 4;
    return { colorTex, bumpTex };
  }

  // ==================== 创建深夜爵士清吧 PMREM 环境光反射（暖琥珀吊灯 × 深夜冷月反差） ====================
  function createStudioEnvironment(renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x14100e);

    const addPanel = (color, w, h, pos, rot) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
      );
      m.position.set(...pos);
      m.rotation.set(...rot);
      envScene.add(m);
    };

    // 顶前侧 2700K 暖黄铜吧台吊灯柔光箱（温和不泛白，给木质与金边镀上威士忌暖光）
    addPanel(0xffe1b8, 12, 8, [2.5, 11.5, 4.5], [Math.PI / 2, 0, 0]);
    // 左侧琥珀威士忌壁灯光带（拉出胡桃木左缘与频闪金属质感）
    addPanel(0xffa95a, 11, 6, [-11, 4.2, 5.5], [0, Math.PI / 2.6, 0]);
    // 右侧微暖香槟反光屏（照亮 S 型金属唱臂铬管高光）
    addPanel(0xffe7c8, 10, 6.5, [11, 4.8, 5.2], [0, -Math.PI / 2.6, 0]);
    // 右后方一缕极克制的深夜冷蓝窗光（冷暖对撞，金属轮廓立体感封神！）
    addPanel(0x6e8fb8, 12, 3.2, [8.5, 2.8, -9.5], [0.1, -0.5, 0]);
    // 左后方暖金吧台酒柜微辉光点缀
    addPanel(0xd48742, 6, 4.5, [-9.5, 2.2, -7.5], [0, Math.PI / 3.4, 0]);
    // 正后深邃夜色吸光幕（确保平放唱片封面绝无死白反光）
    addPanel(0x090706, 22, 10, [0, 3.0, -10.5], [0, 0, 0]);

    const rt = pmrem.fromScene(envScene, 0.032);
    pmrem.dispose();
    return rt.texture;
  }

  // ==================== Three.js 渲染器与清吧电影灯光初始化 ====================
  const canvas = $("#vinylCanvas");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = null;
  scene.environment = createStudioEnvironment(renderer);

  // 32° 经典工业产品微长焦镜头
  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 6.0, 7.6);

  // 清吧氛围布光：2700K 暖钨丝吊灯聚光 + 暖琥珀补光 + 深夜窗边冷月轮廓光
  scene.add(new THREE.HemisphereLight(0xffe0ba, 0x1a120d, 0.62));

  // 主吊灯暖钨丝光（温暖香槟色，精准避开唱片全反射盲区）
  const keyLight = new THREE.DirectionalLight(0xffdcb0, 1.48);
  keyLight.position.set(6.8, 7.8, 5.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 24;
  keyLight.shadow.camera.left = -5.5;
  keyLight.shadow.camera.right = 5.5;
  keyLight.shadow.camera.top = 5.5;
  keyLight.shadow.camera.bottom = -5.5;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.radius = 3.6;
  scene.add(keyLight);

  // 左侧琥珀吧台暖光辅照
  const fillLight = new THREE.DirectionalLight(0xffb470, 0.56);
  fillLight.position.set(-7.4, 4.2, 5.4);
  scene.add(fillLight);

  // 后侧深夜月蓝微冷轮廓光（在深炭铝面板、S 臂与频闪铝盘边拉出高级冷暖对比）
  const rimLight = new THREE.DirectionalLight(0x88acd8, 0.62);
  rimLight.position.set(-5.8, 3.2, -8.8);
  scene.add(rimLight);

  // 吧台暖光氛围顶聚点光（给唱机中心温柔笼上一圈清吧桌灯光晕）
  const barPoolLight = new THREE.PointLight(0xffb974, 0.72, 16, 1.6);
  barPoolLight.position.set(0.4, 4.8, 2.2);
  scene.add(barPoolLight);

  // 共享程序化 PBR 纹理
  const walnutPair = createWalnutTexturePair();
  const anodizedPlateTex = createAnodizedPlateTexture();
  const strobePair = createStrobeRimTextures();
  const slipmatTex = createSlipmatTextures();
  const brushedTex = createBrushedMetalTexture();
  const armScaleTex = createArmBaseScaleTexture();
  const faderScaleTex = createFaderScaleTexture();
  const grooveBumpTex = createGrooveBumpTexture();
  const butterflySheenTex = createVinylButterflySheenTexture();
  const shadowTex = createContactShadowTexture();
  const classicVinylTex = createClassicBlackVinylTexture();
  const chromeTexPair = createLiquidChromeTextures();

  const recordTextures = DATA.records.map((rec, i) =>
    i === 0 ? classicVinylTex : createProjectPictureDiscTexture(rec)
  );

  // ==================== 辅助几何工具（圆角倒角体） ====================
  function createRoundedRectShape(width, height, radius) {
    const s = new THREE.Shape();
    const x = -width / 2, y = -height / 2;
    const r = Math.min(radius, width / 2, height / 2);
    s.moveTo(x + r, y);
    s.lineTo(x + width - r, y);
    s.quadraticCurveTo(x + width, y, x + width, y + r);
    s.lineTo(x + width, y + height - r);
    s.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    s.lineTo(x + r, y + height);
    s.quadraticCurveTo(x, y + height, x, y + height - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function createBeveledSlab(width, depth, height, radius, bevel = 0.04, normalizeBoxUV = false) {
    const shape = createRoundedRectShape(width - bevel * 2, depth - bevel * 2, Math.max(0.02, radius - bevel));
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.01, height - bevel * 2),
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: bevel,
      bevelThickness: bevel,
      curveSegments: 20,
    });
    // 将挤出方向从 Z 转向 Y，居中于原点
    geo.rotateX(-Math.PI / 2);
    geo.center();

    if (normalizeBoxUV) {
      // 三平面盒式连续归一化 UV：让胡桃木实木纹理水平连续环绕机身，彻底告别竖直拼接缝！
      const pos = geo.attributes.position;
      const norm = geo.attributes.normal;
      const uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        const pz = pos.getZ(i);
        const nx = Math.abs(norm.getX(i));
        const ny = Math.abs(norm.getY(i));
        const nz = Math.abs(norm.getZ(i));
        if (ny >= nx && ny >= nz) {
          uv.setXY(i, (px + width / 2) / width, (pz + depth / 2) / depth);
        } else if (nz >= nx) {
          uv.setXY(i, (px + width / 2) / width, (py + height / 2) / (height * 2.2));
        } else {
          uv.setXY(i, (pz + depth / 2) / depth, (py + height / 2) / (height * 2.2));
        }
      }
      uv.needsUpdate = true;
    }
    return geo;
  }

  // ==================== 构建 3D 卧式发烧级胡桃木黑胶唱片机 ====================
  const turntableRoot = new THREE.Group();
  scene.add(turntableRoot);

  const turntableRig = new THREE.Group();
  turntableRoot.add(turntableRig);

  const clickableMeshes = [];

  // 材质库
  const matWalnut = new THREE.MeshStandardMaterial({
    map: walnutPair.map,
    roughnessMap: walnutPair.roughMap,
    bumpMap: walnutPair.roughMap,
    bumpScale: 0.0022,
    roughness: 0.44,
    metalness: 0.03,
    envMapIntensity: 0.48,
  });

  const matAnodizedPlate = new THREE.MeshStandardMaterial({
    map: anodizedPlateTex,
    roughness: 0.48,
    metalness: 0.58,
    envMapIntensity: 0.48,
  });

  const matGunmetal = new THREE.MeshStandardMaterial({
    color: 0x2d313a,
    roughness: 0.28,
    metalness: 0.86,
    envMapIntensity: 0.85,
  });

  const matDarkAnodized = new THREE.MeshStandardMaterial({
    color: 0x16181e,
    roughness: 0.3,
    metalness: 0.78,
    envMapIntensity: 0.75,
  });

  const matMatteBlack = new THREE.MeshStandardMaterial({
    color: 0x101115,
    roughness: 0.62,
    metalness: 0.25,
    envMapIntensity: 0.35,
  });

  const matAluminum = new THREE.MeshStandardMaterial({
    color: 0xd9dee6,
    roughness: 0.22,
    metalness: 0.92,
    envMapIntensity: 1.05,
  });

  const matBrushedAlu = new THREE.MeshStandardMaterial({
    map: brushedTex,
    color: 0xd0d6df,
    roughness: 0.24,
    metalness: 0.9,
    envMapIntensity: 0.96,
  });

  const matChrome = new THREE.MeshStandardMaterial({
    color: 0xeef2f7,
    roughness: 0.09,
    metalness: 0.98,
    envMapIntensity: 1.25,
  });

  const matChampagneGold = new THREE.MeshStandardMaterial({
    color: 0xd2b483,
    roughness: 0.24,
    metalness: 0.9,
    envMapIntensity: 1.0,
  });

  const matCartridgeRed = new THREE.MeshStandardMaterial({
    color: 0xb62822,
    roughness: 0.26,
    metalness: 0.35,
    envMapIntensity: 0.75,
  });

  const matRubber = new THREE.MeshStandardMaterial({
    color: 0x0f1014,
    roughness: 0.88,
    metalness: 0.04,
    envMapIntensity: 0.2,
  });

  const matStrobeRim = new THREE.MeshStandardMaterial({
    map: strobePair.map,
    bumpMap: strobePair.bumpMap,
    bumpScale: 0.012,
    roughness: 0.26,
    metalness: 0.88,
    envMapIntensity: 1.05,
  });

  const matSlipmat = new THREE.MeshStandardMaterial({
    map: slipmatTex,
    roughness: 0.86,
    metalness: 0.05,
    envMapIntensity: 0.22,
  });

  const matAmberLED = new THREE.MeshStandardMaterial({
    color: 0xff6200,
    emissive: new THREE.Color(0xff5200),
    emissiveIntensity: 2.6,
    roughness: 0.18,
    metalness: 0.08,
  });

  const matSpeedLED33 = new THREE.MeshStandardMaterial({
    color: 0xff6a00,
    emissive: new THREE.Color(0xff5500),
    emissiveIntensity: 2.8,
    roughness: 0.2,
  });

  const matSpeedLED45 = new THREE.MeshStandardMaterial({
    color: 0x3b2c20,
    emissive: new THREE.Color(0xff5500),
    emissiveIntensity: 0.04,
    roughness: 0.3,
  });

  // 关键机械尺寸常量（精准对齐，绝无 1mm 穿模！）
  const deckW = 6.24;
  const deckD = 4.92;
  const deckH = 0.68;
  const topY = deckH / 2; // +0.34
  const plateTopY = topY + 0.045; // +0.385（拉丝深空灰铝面板顶面）

  const platterX = -0.66;
  const platterZ = 0.04;
  const platterR = 2.0;
  const platterH = 0.26;
  const platterBaseY = plateTopY; // 0.385
  const slipmatTopY = platterBaseY + platterH + 0.028; // 0.673（唱片静置落座表面！）
  const discR = 1.9;
  const discThickness = 0.036;
  const discRestY = slipmatTopY + discThickness / 2 + 0.002; // 0.693（落座时唱片中心 Y）
  const discTopY = discRestY + discThickness / 2; // 0.711（唱片顶面 Y，唱针精准落点！）

  // 1. 清吧桌面暖光承接池 + 柔和接触 AO 阴影 + 实时阴影接收面（位于脚钉底部）
  const floorY = -deckH / 2 - 0.235;

  // 清吧桌面微光池（极克制的暖琥珀桌面散射光斑，让胡桃木唱机稳稳落在暖灯吧台上）
  const poolCanvas = document.createElement("canvas");
  poolCanvas.width = 512;
  poolCanvas.height = 512;
  const ptx = poolCanvas.getContext("2d");
  const pg = ptx.createRadialGradient(256, 256, 36, 256, 256, 250);
  pg.addColorStop(0, "rgba(255, 192, 128, 0.14)");
  pg.addColorStop(0.42, "rgba(218, 144, 78, 0.06)");
  pg.addColorStop(0.75, "rgba(130, 78, 42, 0.018)");
  pg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ptx.fillStyle = pg;
  ptx.fillRect(0, 0, 512, 512);
  const tableGlowPool = new THREE.Mesh(
    new THREE.PlaneGeometry(13.5, 11.5),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(poolCanvas),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  tableGlowPool.rotation.x = -Math.PI / 2;
  tableGlowPool.position.set(0, floorY - 0.002, 0.1);
  turntableRig.add(tableGlowPool);

  const aoShadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(8.8, 7.4),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.96,
    })
  );
  aoShadowPlane.rotation.x = -Math.PI / 2;
  aoShadowPlane.position.set(0, floorY + 0.002, 0.08);
  turntableRig.add(aoShadowPlane);

  const shadowReceiver = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ opacity: 0.34 })
  );
  shadowReceiver.rotation.x = -Math.PI / 2;
  shadowReceiver.position.set(0, floorY, 0);
  shadowReceiver.receiveShadow = true;
  turntableRig.add(shadowReceiver);

  // 2. 三明治实木胡桃木倒角底盘 + 香槟金腰线 + 哑光底板
  const walnutPlinth = new THREE.Mesh(
    createBeveledSlab(deckW, deckD, deckH, 0.16, 0.045, true),
    matWalnut
  );
  walnutPlinth.castShadow = true;
  walnutPlinth.receiveShadow = true;
  turntableRig.add(walnutPlinth);

  // 底部高刚性黑钢底托
  const subChassisBase = new THREE.Mesh(
    createBeveledSlab(deckW - 0.22, deckD - 0.22, 0.09, 0.12, 0.015),
    matDarkAnodized
  );
  subChassisBase.position.y = -deckH / 2 - 0.035;
  subChassisBase.castShadow = true;
  turntableRig.add(subChassisBase);

  // 顶面镶嵌香槟金精密装饰框
  const goldInlayTrim = new THREE.Mesh(
    createBeveledSlab(deckW - 0.34, deckD - 0.34, 0.055, 0.11, 0.012),
    matChampagneGold
  );
  goldInlayTrim.position.y = topY + 0.01;
  goldInlayTrim.receiveShadow = true;
  turntableRig.add(goldInlayTrim);

  // 顶面拉丝深空灰 CNC 铝合金主面板
  const topMetalPlate = new THREE.Mesh(
    new THREE.BoxGeometry(deckW - 0.42, 0.055, deckD - 0.42),
    matAnodizedPlate
  );
  topMetalPlate.position.y = plateTopY - 0.0275;
  topMetalPlate.receiveShadow = true;
  turntableRig.add(topMetalPlate);

  // 4 只发烧级三段式 CNC 避震脚钉（LatheGeometry）
  const footPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.30, 0.0),
    new THREE.Vector2(0.32, 0.04),
    new THREE.Vector2(0.28, 0.09),
    new THREE.Vector2(0.33, 0.12),
    new THREE.Vector2(0.33, 0.18),
    new THREE.Vector2(0.26, 0.22),
    new THREE.Vector2(0.0, 0.22),
  ];
  const footGeo = new THREE.LatheGeometry(footPoints, 36);
  const footRingGeo = new THREE.TorusGeometry(0.325, 0.016, 12, 36);
  footRingGeo.rotateX(Math.PI / 2);

  [
    [-2.42, 1.82],
    [2.42, 1.82],
    [-2.42, -1.82],
    [2.42, -1.82],
  ].forEach(([fx, fz]) => {
    const fg = new THREE.Group();
    fg.position.set(fx, floorY, fz);
    const body = new THREE.Mesh(footGeo, matDarkAnodized);
    body.castShadow = true;
    fg.add(body);
    const ring = new THREE.Mesh(footRingGeo, matChampagneGold);
    ring.position.y = 0.145;
    fg.add(ring);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.29, 0.025, 28), matRubber);
    pad.position.y = 0.012;
    fg.add(pad);
    turntableRig.add(fg);
  });

  // 背面精致工业彩蛋：双亚克力防尘盖金属铰链座 + 镀金 RCA 输出端子 & 接地旋钮（360° 拖到背面惊喜！）
  [-1.95, 1.95].forEach((hx) => {
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.12), matDarkAnodized);
    hinge.position.set(hx, topY - 0.04, -deckD / 2 - 0.04);
    turntableRig.add(hinge);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 14), matChrome);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(hx, topY + 0.07, -deckD / 2 - 0.05);
    turntableRig.add(pin);
  });

  // 背面镀金 RCA 莲花口（左白 / 右红 + GND 金属旋柱）
  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.34, 0.04), matDarkAnodized);
  rearPlate.position.set(0.35, -0.02, -deckD / 2 - 0.01);
  turntableRig.add(rearPlate);
  [
    { x: 0.05, col: 0xf0f0f0 },
    { x: 0.36, col: 0xc92b24 },
  ].forEach((rca) => {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.11, 20), matChampagneGold);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(rca.x, -0.02, -deckD / 2 - 0.06);
    turntableRig.add(barrel);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.056, 0.014, 10, 24),
      new THREE.MeshStandardMaterial({ color: rca.col, roughness: 0.3 })
    );
    ring.position.set(rca.x, -0.02, -deckD / 2 - 0.08);
    turntableRig.add(ring);
  });
  const gndPost = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 16), matChrome);
  gndPost.rotation.x = Math.PI / 2;
  gndPost.position.set(0.72, -0.02, -deckD / 2 - 0.06);
  turntableRig.add(gndPost);

  // 3. CNC 铝合金重型转盘 + 频闪点阵边 + 橡胶防静电垫 + 镀铬锥顶主轴
  const platterWellRing = new THREE.Mesh(
    new THREE.TorusGeometry(platterR + 0.05, 0.025, 16, 80),
    matDarkAnodized
  );
  platterWellRing.rotation.x = Math.PI / 2;
  platterWellRing.position.set(platterX, plateTopY + 0.01, platterZ);
  turntableRig.add(platterWellRing);

  const platterGroup = new THREE.Group();
  platterGroup.position.set(platterX, platterBaseY, platterZ);
  turntableRig.add(platterGroup);

  // 主转盘：侧面贴频闪点阵，顶面为精密车削铝
  const platterGeo = new THREE.CylinderGeometry(platterR - 0.04, platterR + 0.03, platterH, 96, 1, false);
  const platterMesh = new THREE.Mesh(platterGeo, [matStrobeRim, matAluminum, matDarkAnodized]);
  platterMesh.position.y = platterH / 2;
  platterMesh.castShadow = true;
  platterMesh.receiveShadow = true;
  platterGroup.add(platterMesh);

  // 转盘上缘精车镀铬亮边倒角
  const platterTopBevel = new THREE.Mesh(
    new THREE.TorusGeometry(platterR - 0.04, 0.014, 14, 96),
    matChrome
  );
  platterTopBevel.rotation.x = Math.PI / 2;
  platterTopBevel.position.y = platterH;
  platterGroup.add(platterTopBevel);

  // 防静电黑色橡胶转盘垫（无唱片或换片瞬间清晰可见）
  const slipmatMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(discR + 0.015, discR + 0.02, 0.028, 84),
    [matRubber, matSlipmat, matRubber]
  );
  slipmatMesh.position.y = platterH + 0.014;
  slipmatMesh.receiveShadow = true;
  platterGroup.add(slipmatMesh);

  // 精密不锈钢中心主轴底座 + 锥顶轴杆（唱片落下时精准穿孔套入！）
  const spindleCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 0.025, 32),
    matBrushedAlu
  );
  spindleCollar.position.y = platterH + 0.036;
  platterGroup.add(spindleCollar);

  const spindlePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.048, 0.0),
    new THREE.Vector2(0.048, 0.25),
    new THREE.Vector2(0.042, 0.30),
    new THREE.Vector2(0.022, 0.34),
    new THREE.Vector2(0.0, 0.355),
  ];
  const spindleMesh = new THREE.Mesh(new THREE.LatheGeometry(spindlePts, 28), matChrome);
  spindleMesh.position.y = platterH + 0.035;
  spindleMesh.castShadow = true;
  platterGroup.add(spindleMesh);

  // 4. 左侧发烧级控制区：琥珀频闪灯塔 + START/STOP 物理微动按键 + 33/45 RPM 切换键
  // 4a. 电子频闪灯塔（含电源旋钮 + 暖橙光学棱镜）
  const strobeTower = new THREE.Group();
  strobeTower.position.set(-2.48, plateTopY, 1.38);
  strobeTower.rotation.y = 0.64; // 正对转盘频闪侧边
  turntableRig.add(strobeTower);

  const towerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.16, 32), matDarkAnodized);
  towerBase.position.y = 0.08;
  towerBase.castShadow = true;
  strobeTower.add(towerBase);

  const powerDial = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.14, 32), matBrushedAlu);
  powerDial.position.y = 0.21;
  powerDial.userData = { action: "togglePlay" };
  strobeTower.add(powerDial);
  clickableMeshes.push(powerDial);

  const powerKnobBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.24), matChrome);
  powerKnobBar.position.set(0, 0.29, 0);
  strobeTower.add(powerKnobBar);

  // 面向转盘方向的暖橙频闪光窗 + 精工琥珀透光灯环
  const strobePrism = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.10), matAmberLED);
  strobePrism.position.set(0.17, 0.14, 0.0);
  strobeTower.add(strobePrism);

  const strobeRingLed = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.014, 10, 32), matAmberLED);
  strobeRingLed.rotation.x = Math.PI / 2;
  strobeRingLed.position.y = 0.155;
  strobeTower.add(strobeRingLed);

  // 局部暖橙频闪补光（清吧暗调下把转盘频闪测速点阵映得金光粼粼！）
  const strobePointLight = new THREE.PointLight(0xff781c, 3.2, 3.4, 1.5);
  strobePointLight.position.set(-2.08, plateTopY + 0.26, 1.15);
  turntableRig.add(strobePointLight);

  // 4b. START / STOP 铝合金物理微动大键（点击物理下压并切换启停！）
  const startBtnGroup = new THREE.Group();
  startBtnGroup.position.set(-2.46, plateTopY, 1.92);
  turntableRig.add(startBtnGroup);

  const startBezel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.44), matMatteBlack);
  startBezel.position.y = 0.0175;
  startBtnGroup.add(startBezel);

  const startKeyMesh = new THREE.Mesh(
    createBeveledSlab(0.54, 0.36, 0.085, 0.04, 0.015),
    matBrushedAlu
  );
  startKeyMesh.position.y = 0.055;
  startKeyMesh.castShadow = true;
  startKeyMesh.userData = { action: "togglePlay" };
  startBtnGroup.add(startKeyMesh);
  clickableMeshes.push(startKeyMesh);

  // START/STOP 按键上的微型状态灯条
  const startLedBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.028), matAmberLED);
  startLedBar.position.set(0, 0.1, 0.1);
  startBtnGroup.add(startLedBar);

  // 4c. 33 / 45 RPM 双速金属切换键（真的可切换唱片转速！）
  const speed33Btn = new THREE.Mesh(createBeveledSlab(0.24, 0.16, 0.06, 0.02, 0.008), matDarkAnodized);
  speed33Btn.position.set(-1.92, plateTopY + 0.03, 2.02);
  speed33Btn.userData = { action: "speed33" };
  turntableRig.add(speed33Btn);
  clickableMeshes.push(speed33Btn);

  const speed33Led = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.025), matSpeedLED33);
  speed33Led.position.set(-1.92, plateTopY + 0.064, 1.98);
  turntableRig.add(speed33Led);

  const speed45Btn = new THREE.Mesh(createBeveledSlab(0.24, 0.16, 0.06, 0.02, 0.008), matDarkAnodized);
  speed45Btn.position.set(-1.62, plateTopY + 0.03, 2.02);
  speed45Btn.userData = { action: "speed45" };
  turntableRig.add(speed45Btn);
  clickableMeshes.push(speed45Btn);

  const speed45Led = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.025), matSpeedLED45);
  speed45Led.position.set(-1.62, plateTopY + 0.064, 1.98);
  turntableRig.add(speed45Led);

  // 5. 右侧精密音量推子（Pitch / Volume Fader — 点击滑块真实滑动调音量！）
  const faderGroup = new THREE.Group();
  faderGroup.position.set(2.58, plateTopY, 0.88);
  turntableRig.add(faderGroup);

  const faderPlateMat = new THREE.MeshStandardMaterial({
    map: faderScaleTex,
    roughness: 0.36,
    metalness: 0.65,
  });
  const faderPlate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.025, 1.56), faderPlateMat);
  faderPlate.position.y = 0.0125;
  faderPlate.userData = { action: "volume" };
  faderGroup.add(faderPlate);
  clickableMeshes.push(faderPlate);

  const faderCapGroup = new THREE.Group();
  faderCapGroup.position.set(0, 0.08, 0);
  faderGroup.add(faderCapGroup);

  const faderKnob = new THREE.Mesh(createBeveledSlab(0.24, 0.32, 0.12, 0.03, 0.015), matBrushedAlu);
  faderKnob.castShadow = true;
  faderKnob.userData = { action: "volume" };
  faderCapGroup.add(faderKnob);
  clickableMeshes.push(faderKnob);

  const faderNotch = new THREE.Mesh(new THREE.BoxGeometry(0.245, 0.02, 0.03), matDarkAnodized);
  faderNotch.position.y = 0.056;
  faderCapGroup.add(faderNotch);

  // 6. 右侧发烧级 S 型金属唱臂总成（整机最核心的工业机械灵魂！）
  const armBaseX = 2.08;
  const armBaseZ = -1.24;
  const armBaseGroup = new THREE.Group();
  armBaseGroup.position.set(armBaseX, plateTopY, armBaseZ);
  turntableRig.add(armBaseGroup);

  // VTA 高度刻度基座大圆盘
  const armScaleMat = new THREE.MeshStandardMaterial({
    map: armScaleTex,
    roughness: 0.34,
    metalness: 0.72,
  });
  const armBasePlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.66, 0.70, 0.075, 48),
    [matDarkAnodized, armScaleMat, matDarkAnodized]
  );
  armBasePlinth.position.y = 0.0375;
  armBasePlinth.receiveShadow = true;
  armBasePlinth.castShadow = true;
  armBaseGroup.add(armBasePlinth);

  // CNC 滚花锁定铝环
  const armKnurlRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.50, 0.52, 0.14, 48),
    matBrushedAlu
  );
  armKnurlRing.position.y = 0.14;
  armKnurlRing.castShadow = true;
  armBaseGroup.add(armKnurlRing);

  // 黑色精密内座筒
  const armInnerPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.40, 0.24, 36),
    matDarkAnodized
  );
  armInnerPedestal.position.y = 0.28;
  armInnerPedestal.castShadow = true;
  armBaseGroup.add(armInnerPedestal);

  // 侧方抗滑力刻度旋钮（Anti-Skate Dial — 独立错开布置在右后台阶，带底座刻度圈，绝不与液压杆打架）
  const antiSkateGroup = new THREE.Group();
  antiSkateGroup.position.set(0.49, 0.075, -0.08);
  armBaseGroup.add(antiSkateGroup);
  const antiSkateBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, 0.045, 28), matDarkAnodized);
  antiSkateBezel.position.y = 0.0225;
  antiSkateGroup.add(antiSkateBezel);
  const antiSkateKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.112, 0.11, 28), matBrushedAlu);
  antiSkateKnob.position.y = 0.095;
  antiSkateKnob.castShadow = true;
  antiSkateGroup.add(antiSkateKnob);
  const antiSkateDot = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 12), matCartridgeRed);
  antiSkateDot.position.set(0.048, 0.152, 0.045);
  antiSkateGroup.add(antiSkateDot);

  // 实体 CNC 液压拨杆枢纽座 + 可联动液压升降杆（Cue Lever — 严丝合缝嵌在基座上，绝不悬空！）
  const cueBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.092, 0.25, 24), matDarkAnodized);
  cueBlock.position.set(0.25, 0.20, 0.34);
  cueBlock.castShadow = true;
  armBaseGroup.add(cueBlock);

  const cueHub = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.12, 20), matGunmetal);
  cueHub.rotation.z = Math.PI / 2;
  cueHub.position.set(0.31, 0.285, 0.34);
  armBaseGroup.add(cueHub);

  const cueLeverPivot = new THREE.Group();
  cueLeverPivot.position.set(0.32, 0.285, 0.34);
  armBaseGroup.add(cueLeverPivot);

  const cuePivotPin = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 16), matChrome);
  cueLeverPivot.add(cuePivotPin);
  const cueShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.30, 16), matChrome);
  cueShaft.rotation.z = -Math.PI / 2;
  cueShaft.position.x = 0.15;
  cueShaft.castShadow = true;
  cueLeverPivot.add(cueShaft);
  const cueTipMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.029, 0.095, 18), matDarkAnodized);
  cueTipMesh.rotation.z = -Math.PI / 2;
  cueTipMesh.position.x = 0.31;
  cueLeverPivot.add(cueTipMesh);
  const cueTipCap = new THREE.Mesh(new THREE.SphereGeometry(0.033, 14, 14), matDarkAnodized);
  cueTipCap.position.x = 0.355;
  cueLeverPivot.add(cueTipCap);

  // 真实可升降弯月形液压托臂机构（Cueing Lifter — 带底部液压导筒 + 伸缩镀铬顶杆 + 实心封口弧形橡胶托条！）
  const lifterX = -0.144;
  const lifterZ = 0.520;
  const lifterHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.27, 24), matDarkAnodized);
  lifterHousing.position.set(lifterX, 0.21, lifterZ);
  lifterHousing.castShadow = true;
  armBaseGroup.add(lifterHousing);

  const lifterSeal = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.010, 10, 24), matChrome);
  lifterSeal.rotation.x = Math.PI / 2;
  lifterSeal.position.set(lifterX, 0.345, lifterZ);
  armBaseGroup.add(lifterSeal);

  // 随液压杆真实上下伸缩的活塞顶杆 + 弯月弧形托条
  const lifterHeadGroup = new THREE.Group();
  armBaseGroup.add(lifterHeadGroup);

  const lifterPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 18), matChrome);
  lifterPiston.position.set(lifterX, 0.335, lifterZ);
  lifterPiston.castShadow = true;
  lifterHeadGroup.add(lifterPiston);

  const lifterSaddle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.032, 18), matDarkAnodized);
  lifterSaddle.position.set(lifterX, 0.435, lifterZ);
  lifterHeadGroup.add(lifterSaddle);

  // 沿枢轴中心半径 R=0.54 的真实弯月形橡胶托条（贴合唱臂扫描扇区，两端实心球帽封口！）
  const lifterArcPts = [];
  const liftRadius = 0.54;
  const liftAngStart = -0.64;
  const liftAngEnd = 0.10;
  for (let i = 0; i <= 14; i++) {
    const a = lerp(liftAngStart, liftAngEnd, i / 14);
    lifterArcPts.push(new THREE.Vector3(Math.sin(a) * liftRadius, 0.448, Math.cos(a) * liftRadius));
  }
  const lifterArcCurve = new THREE.CatmullRomCurve3(lifterArcPts);
  const lifterBar = new THREE.Mesh(new THREE.TubeGeometry(lifterArcCurve, 28, 0.017, 12, false), matRubber);
  lifterBar.castShadow = true;
  lifterHeadGroup.add(lifterBar);

  // 弯月托条两端实心封口球帽
  [lifterArcPts[0], lifterArcPts[lifterArcPts.length - 1]].forEach((pt) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 12), matRubber);
    cap.position.copy(pt);
    lifterHeadGroup.add(cap);
  });

  // 右侧停靠臂架立柱（Armrest Post — 带底部法兰盘、柱顶精准外切托叉底面零穿插、托叉两端圆帽封口！）
  const armrestGroup = new THREE.Group();
  armrestGroup.position.set(0.039, 0, 0.96);
  armBaseGroup.add(armrestGroup);

  const armrestFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.094, 0.032, 24), matDarkAnodized);
  armrestFlange.position.y = 0.016;
  armrestGroup.add(armrestFlange);

  const armrestFlangeRing = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.007, 10, 24), matGunmetal);
  armrestFlangeRing.rotation.x = Math.PI / 2;
  armrestFlangeRing.position.y = 0.032;
  armrestGroup.add(armrestFlangeRing);

  // U 型托叉中心在 y=0.530（与停靠臂管中心对齐），环半径 0.048 管径 0.013 -> 环底外沿在 y = 0.469
  const armrestPost = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.044, 0.442, 20), matDarkAnodized);
  armrestPost.position.y = 0.032 + 0.221;
  armrestPost.castShadow = true;
  armrestGroup.add(armrestPost);

  const armrestNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.022, 18), matGunmetal);
  armrestNeck.position.y = 0.468;
  armrestGroup.add(armrestNeck);

  const armrestFork = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.013, 12, 24, Math.PI), matDarkAnodized);
  armrestFork.rotation.z = Math.PI;
  armrestFork.position.y = 0.530;
  armrestGroup.add(armrestFork);

  [-0.048, 0.048].forEach((ex) => {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 12), matDarkAnodized);
    cap.position.set(ex, 0.530, 0);
    armrestGroup.add(cap);
  });

  // 双轴万向节云台（随唱臂水平 Yaw 同步旋转）
  const armPivotY = 0.52; // 局部 Y 相对 plateTopY -> 世界 Y = 0.385 + 0.52 = 0.905
  const armYawPivot = new THREE.Group();
  armYawPivot.position.set(0, armPivotY, 0);
  armBaseGroup.add(armYawPivot);

  // U 型纤细枪灰阳极金属双轴云台拱桥（Gimbal Bridge — 更精致利落，不显厚重）
  const gimbalLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.28, 18), matGunmetal);
  gimbalLeft.position.set(-0.185, 0.02, 0);
  gimbalLeft.castShadow = true;
  armYawPivot.add(gimbalLeft);

  const gimbalRight = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.28, 18), matGunmetal);
  gimbalRight.position.set(0.185, 0.02, 0);
  gimbalRight.castShadow = true;
  armYawPivot.add(gimbalRight);

  const gimbalArch = new THREE.Mesh(createBeveledSlab(0.44, 0.13, 0.055, 0.04, 0.012), matGunmetal);
  gimbalArch.position.set(0, 0.165, 0);
  gimbalArch.castShadow = true;
  armYawPivot.add(gimbalArch);

  const gimbalTopCap = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.045, 24), matChrome);
  gimbalTopCap.position.set(0, 0.205, 0);
  armYawPivot.add(gimbalTopCap);

  const gimbalTopScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.055, 16), matChampagneGold);
  gimbalTopScrew.position.set(0, 0.212, 0);
  armYawPivot.add(gimbalTopScrew);

  // 内部可俯仰唱臂枢轴（绕局部 X 轴抬臂/落针：负 X 旋转抬起前端，0 精确贴合唱片！）
  const armPitchPivot = new THREE.Group();
  armYawPivot.add(armPitchPivot);

  // 万向节中心圆柱轴承套筒 + S 臂根部精密过渡套环
  const pivotDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 24), matDarkAnodized);
  pivotDrum.rotation.z = Math.PI / 2;
  armPitchPivot.add(pivotDrum);

  const armRootCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.08, 20), matGunmetal);
  armRootCollar.rotation.x = Math.PI / 2;
  armRootCollar.position.set(0, 0, 0.11);
  armPitchPivot.add(armRootCollar);

  // 尾端可调金属配重锤（Counterweight）
  const rearStub = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.82, 18), matChrome);
  rearStub.rotation.x = Math.PI / 2;
  rearStub.position.set(0, 0, -0.41);
  rearStub.castShadow = true;
  armPitchPivot.add(rearStub);

  const counterweight = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.34, 32), matBrushedAlu);
  counterweight.rotation.x = Math.PI / 2;
  counterweight.position.set(0, 0, -0.56);
  counterweight.castShadow = true;
  armPitchPivot.add(counterweight);

  const cwDialRing = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.065, 32), matDarkAnodized);
  cwDialRing.rotation.x = Math.PI / 2;
  cwDialRing.position.set(0, 0, -0.39);
  armPitchPivot.add(cwDialRing);

  const cwGoldBand = new THREE.Mesh(new THREE.TorusGeometry(0.146, 0.008, 10, 32), matChampagneGold);
  cwGoldBand.position.set(0, 0, -0.71);
  armPitchPivot.add(cwGoldBand);

  // 真实 3D 优雅弯曲的 S 型抛光镀铬唱臂管（精确数学拟合，前端自然切向黑胶沟槽！）
  // 局部坐标系中，唱臂停靠时大致沿 +Z 延伸；末端 (x=-0.30, y=-0.04, z=2.70)
  // 当 armYawPivot.rotation.y = -0.51 rad (顺时针向内摆动，旋转后 x' = x*cos - z*sin? 注意 Three.js 绕 Y 正转把 +Z 转往 +X，负转把 +Z 转往 -X！)
  // 验算：绕 Y 转 angle = -0.56 rad -> 原 (x=-0.26, z=2.66) 变为：
  //   wx = armBaseX + x*cos(a) + z*sin(a) = 2.08 + (-0.26)*0.847 + 2.66*(-0.531) = 2.08 - 0.22 - 1.41 = 0.45
  //   wz = armBaseZ - x*sin(a) + z*cos(a) = -1.24 - (-0.26)*(-0.531) + 2.66*0.847 = -1.24 - 0.14 + 2.25 = 0.87
  //   距离转盘中心 (-0.66, 0.04)：dx = 1.11, dz = 0.83 -> r = sqrt(1.11^2 + 0.83^2) = 1.386（刚好稳稳落在唱片外中圈沟槽 r ∈ [1.15, 1.78]！）
  // 验算外圈开播点（r ≈ 1.72）：angle = -0.435 rad ->
  //   wx = 2.08 - 0.26*0.907 + 2.66*(-0.421) = 2.08 - 0.236 - 1.12 = 0.724
  //   wz = -1.24 - (-0.26)*(-0.421) + 2.66*0.907 = -1.24 - 0.11 + 2.41 = 1.06
  //   dx = 0.724 - (-0.66) = 1.384, dz = 1.06 - 0.04 = 1.02 -> r = sqrt(1.384^2 + 1.02^2) = 1.719 !! 毫米级精准落入导音槽！！
  const sCurvePoints = [
    new THREE.Vector3(0.0, 0.0, 0.08),
    new THREE.Vector3(0.01, -0.005, 0.92),
    new THREE.Vector3(0.11, -0.015, 1.66),
    new THREE.Vector3(0.02, -0.025, 2.16),
    new THREE.Vector3(-0.18, -0.032, 2.48),
  ];
  const sCurve = new THREE.CatmullRomCurve3(sCurvePoints);
  const sArmTube = new THREE.Mesh(new THREE.TubeGeometry(sCurve, 44, 0.032, 16, false), matChrome);
  sArmTube.castShadow = true;
  sArmTube.userData = { action: "togglePlay" };
  armPitchPivot.add(sArmTube);
  clickableMeshes.push(sArmTube);

  // 唱头固定锁紧螺母（精密双段滚花 Collar，严丝合缝包裹 S 臂末端）
  const headshellMount = new THREE.Group();
  headshellMount.position.set(-0.18, -0.032, 2.48);
  headshellMount.rotation.y = -0.52; // 匹配 S 弯末端精确切线角
  armPitchPivot.add(headshellMount);

  const collarMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.046, 0.11, 24), matDarkAnodized);
  collarMesh.rotation.x = Math.PI / 2;
  headshellMount.add(collarMesh);

  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.007, 10, 24), matChrome);
  collarRing.position.z = -0.042;
  headshellMount.add(collarRing);

  const headshellNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.08, 18), matGunmetal);
  headshellNeck.rotation.x = Math.PI / 2;
  headshellNeck.position.z = 0.065;
  headshellMount.add(headshellNeck);

  // 阳极氧化黑铝倒角唱头壳（Headshell）
  const headshellBody = new THREE.Mesh(createBeveledSlab(0.195, 0.44, 0.048, 0.032, 0.010), matDarkAnodized);
  headshellBody.position.set(0, 0.01, 0.25);
  headshellBody.castShadow = true;
  headshellBody.userData = { action: "togglePlay" };
  headshellMount.add(headshellBody);
  clickableMeshes.push(headshellBody);

  // 唱头壳顶面双金色带垫圈固定螺丝
  [-0.046, 0.046].forEach((sx) => {
    const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 16), matGunmetal);
    washer.position.set(sx, 0.036, 0.30);
    headshellMount.add(washer);
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.018, 16), matChampagneGold);
    screw.position.set(sx, 0.044, 0.30);
    headshellMount.add(screw);
  });

  // 侧面优雅弯翘镀铬指抬柄（Finger Lift — 带安装耳座 + 实心圆润扁球指托封口，彻底杜绝空心管口黑洞！）
  const liftTab = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.022, 0.056), matGunmetal);
  liftTab.position.set(0.098, 0.008, 0.28);
  headshellMount.add(liftTab);

  const liftPts = [
    new THREE.Vector3(0.102, 0.008, 0.28),
    new THREE.Vector3(0.195, 0.018, 0.305),
    new THREE.Vector3(0.245, 0.058, 0.345),
  ];
  const fingerLift = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(liftPts), 18, 0.011, 12, false),
    matChrome
  );
  fingerLift.castShadow = true;
  headshellMount.add(fingerLift);

  const fingerLiftTip = new THREE.Mesh(new THREE.SphereGeometry(0.0155, 16, 16), matChrome);
  fingerLiftTip.scale.set(1.25, 0.72, 1.0);
  fingerLiftTip.position.copy(liftPts[2]);
  headshellMount.add(fingerLiftTip);

  // 经典酒红发烧级动磁唱头（Red MM Cartridge）+ 内收流线针座 + 精准钻石唱针
  // 高度精确核算：armPivot 世界 Y = 0.905，headshellMount 局部 Y = -0.032 -> 世界 Y = 0.873
  // 唱片顶面 discTopY = 0.711 -> 差值 = 0.162！针尖精确位于 y = -0.160 且优雅内收在唱头前缘正下方！
  const cartridgeMesh = new THREE.Mesh(createBeveledSlab(0.152, 0.28, 0.104, 0.022, 0.010), matCartridgeRed);
  cartridgeMesh.position.set(0, -0.062, 0.255);
  cartridgeMesh.castShadow = true;
  cartridgeMesh.userData = { action: "togglePlay" };
  headshellMount.add(cartridgeMesh);
  clickableMeshes.push(cartridgeMesh);

  const stylusHousing = new THREE.Mesh(createBeveledSlab(0.132, 0.14, 0.044, 0.016, 0.006), matDarkAnodized);
  stylusHousing.position.set(0, -0.114, 0.295);
  headshellMount.add(stylusHousing);

  const cantilever = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.004, 0.062, 10), matChrome);
  cantilever.rotation.x = 0.62;
  cantilever.position.set(0, -0.140, 0.326);
  headshellMount.add(cantilever);

  const diamondTip = new THREE.Mesh(new THREE.ConeGeometry(0.0085, 0.018, 10), matChrome);
  diamondTip.rotation.x = Math.PI;
  diamondTip.position.set(0, -0.158, 0.344);
  headshellMount.add(diamondTip);

  // ==================== 创建平放唱片实例工厂（主唱片 + 退场旧唱片双实例，实现零穿模换碟！） ====================
  const vinylSideMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c10,
    roughness: 0.22,
    metalness: 0.18,
  });

  const vinylBackMat = new THREE.MeshStandardMaterial({
    map: classicVinylTex,
    bumpMap: grooveBumpTex,
    bumpScale: 0.007,
    roughness: 0.24,
    metalness: 0.12,
    envMapIntensity: 0.65,
  });

  // 平放黑胶圆盘几何（顶面朝 +Y，校准 rotateY(Math.PI / 2) 使封面标题与人物 100% 正立朝前！）
  const flatDiscGeo = new THREE.CylinderGeometry(discR, discR, discThickness, 96);
  flatDiscGeo.rotateY(Math.PI / 2);

  function createVinylDiscAssembly(initialTex, interactive) {
    const holder = new THREE.Group();
    const spinNode = new THREE.Group();
    holder.add(spinNode);

    const topMat = new THREE.MeshStandardMaterial({
      map: initialTex,
      bumpMap: grooveBumpTex,
      bumpScale: 0.002,
      roughness: 0.44,
      metalness: 0.02,
      envMapIntensity: 0.28,
    });

    const mesh = new THREE.Mesh(flatDiscGeo, [vinylSideMat, topMat, vinylBackMat]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (interactive) {
      mesh.userData = { action: "openProjects" };
      clickableMeshes.push(mesh);
    }
    spinNode.add(mesh);

    // 唱片中心孔极细镀铬金属环（提升微距精致度，绝不遮文字）
    const holeRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.009, 10, 32), matChrome);
    holeRing.rotation.x = Math.PI / 2;
    holeRing.position.y = discThickness / 2 + 0.002;
    spinNode.add(holeRing);

    // 非旋转的克制棚拍“黑胶蝴蝶光泽层”（固定于 holder 不随 spinNode 旋转，丝绸般高级反光不发白）
    const sheenMat = new THREE.MeshBasicMaterial({
      map: butterflySheenTex,
      transparent: true,
      opacity: 0.13,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sheenMesh = new THREE.Mesh(new THREE.CircleGeometry(discR - 0.01, 72), sheenMat);
    sheenMesh.rotation.x = -Math.PI / 2;
    sheenMesh.position.y = discThickness / 2 + 0.0025;
    holder.add(sheenMesh);

    return { holder, spinNode, topMat, mesh, sheenMat };
  }

  // 主装机唱片 + 独立退场旧唱片（换碟时两张真实实体黑胶同屏交替，毫不瞬间闪切！）
  const activeDisc = createVinylDiscAssembly(recordTextures[0], true);
  activeDisc.holder.position.set(platterX, discRestY, platterZ);
  turntableRig.add(activeDisc.holder);

  const outgoingDisc = createVinylDiscAssembly(recordTextures[0], false);
  outgoingDisc.holder.visible = false;
  turntableRig.add(outgoingDisc.holder);

  // ==================== 构建 3D 横向彩胶唱片架（#projects 视图） ====================
  const carouselRoot = new THREE.Group();
  carouselRoot.visible = false;
  scene.add(carouselRoot);

  // 唱片架沿用竖直正对镜头的圆盘几何，封面完美正立呈现
  const shelfDiscGeo = new THREE.CylinderGeometry(1.92, 1.92, 0.048, 84);
  shelfDiscGeo.rotateX(Math.PI / 2);
  shelfDiscGeo.rotateZ(Math.PI / 2);

  const carouselDiscs = [];
  const carouselClickables = [];

  DATA.records.forEach((rec, idx) => {
    const g = new THREE.Group();
    const frontMat = new THREE.MeshStandardMaterial({
      map: recordTextures[idx],
      bumpMap: grooveBumpTex,
      bumpScale: 0.006,
      roughness: 0.24,
      metalness: 0.1,
      envMapIntensity: 0.68,
    });
    const mesh = new THREE.Mesh(shelfDiscGeo, [vinylSideMat, frontMat, vinylBackMat]);
    mesh.userData = { action: "selectCarousel", index: idx };
    g.add(mesh);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 10, 30), matChrome);
    ring.position.z = 0.026;
    g.add(ring);

    carouselRoot.add(g);
    carouselDiscs.push(g);
    carouselClickables.push(mesh);
  });

  // ==================== 构建 About / Contact 页 3D 液态铬金属圆盘 ====================
  const chromeDiscGroup = new THREE.Group();
  chromeDiscGroup.visible = false;
  scene.add(chromeDiscGroup);

  const chromeMat = new THREE.MeshStandardMaterial({
    map: chromeTexPair.colorTex,
    metalness: 0.78,
    roughness: 0.14,
    bumpMap: chromeTexPair.bumpTex,
    bumpScale: 0.14,
    envMapIntensity: 0.95,
  });

  const chromeDiscGeo = new THREE.CylinderGeometry(2.35, 2.35, 0.1, 80);
  chromeDiscGeo.rotateX(Math.PI / 2);
  const chromeDiscMesh = new THREE.Mesh(chromeDiscGeo, chromeMat);
  chromeDiscGroup.add(chromeDiscMesh);

  const chromeCenterHole = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 36), matDarkAnodized);
  chromeCenterHole.rotation.x = Math.PI / 2;
  chromeDiscGroup.add(chromeCenterHole);

  // ==================== 确定性 5 阶段物理放片仪式动画状态机 ====================
  // 阶段常量（清晰、干脆、富有重量感与机械韵律）
  const ARM_PARK_YAW = 0.025;        // 唱臂停靠在右侧托架的角度
  const ARM_OUTER_YAW = -0.435;      // 唱针精准落入唱片外圈导音槽的角度
  const ARM_INNER_YAW = -0.58;       // 播放渐进内圈角度
  const ARM_LIFT_PITCH = -0.145;     // 抬起唱头悬空高度（绕局部 X 负转抬起 +Z 前端！）
  const ARM_PARK_PITCH = -0.02;      // 搭在托架上时的微小仰角
  const ARM_PLAY_PITCH = 0.0;        // 唱针尖精准轻触黑胶沟槽！

  const loadAnim = {
    active: false,
    t: 0,
    hasOutgoing: false,
    ejectDur: 0.68,    // 若已有旧片在盘上，先退针 + 竖直拔轴 + 弧线离场
    approachEnd: 0.80, // 新片沿高抛三维弧线滑入主轴正上方并调平
    aimEnd: 0.94,      // 主轴尖端极短对准悬停（Anticipation）
    dropEnd: 1.18,     // 重力套轴下落至接触橡胶垫
    settleEnd: 1.32,   // 微阻尼落定
    cueInStart: 1.24,  // 与落定末尾重叠：按键下压 / 频闪亮起 / 马达扭矩加速 / 液压抬臂
    armSwingStart: 1.40,
    armSwingEnd: 1.92, // S 臂优雅弧线摆入外圈导音槽上方
    needleDropEnd: 2.30, // 液压缓降温柔落针
    totalDur: 2.38,
    // 一次性音效触发标记（防止重复触发）
    firedDropSfx: false,
    firedSwitchSfx: false,
    firedNeedleSfx: false,
    // 退场旧唱片初始状态快照
    outStartSpin: 0,
    outStartArmYaw: ARM_OUTER_YAW,
    outStartArmPitch: ARM_PLAY_PITCH,
    // 当前驱动出的机械输出（每帧确定性求值）
    currentSpinVel: 0,
    startBtnPress: 0,
    strobeGlow: 1.0,
    cueLeverAngle: 0,
    armYaw: ARM_PARK_YAW,
    armPitch: ARM_PARK_PITCH,
  };

  function updateLoadPhaseBadge(text, visible) {
    const badge = $("#loadPhaseBadge");
    if (!badge) return;
    if (text) badge.textContent = text;
    badge.classList.toggle("visible", !!visible);
  }

  function startLoadCeremony(newIndex, options = {}) {
    const {
      withEject = false,
      instantSettled = false,
      previousIndex = state.mountedIndex,
    } = options;

    state.mountedIndex = newIndex;
    state.isPlaying = true;

    activeDisc.topMat.map = recordTextures[newIndex];
    // 纯黑经典黑胶光泽更浓郁，彩胶哑光保真不泛白
    activeDisc.topMat.roughness = newIndex === 0 ? 0.30 : 0.46;
    activeDisc.topMat.envMapIntensity = newIndex === 0 ? 0.45 : 0.24;
    activeDisc.sheenMat.opacity = newIndex === 0 ? 0.18 : 0.08;
    activeDisc.topMat.needsUpdate = true;

    const targetRec = DATA.records[newIndex];
    const customAudioFile = targetRec && targetRec.audioFile ? targetRec.audioFile : null;

    if (instantSettled) {
      loadAnim.active = false;
      loadAnim.t = loadAnim.totalDur;
      loadAnim.hasOutgoing = false;
      outgoingDisc.holder.visible = false;
      activeDisc.holder.visible = true;
      activeDisc.holder.position.set(platterX, discRestY, platterZ);
      activeDisc.holder.rotation.set(0, 0, 0);
      activeDisc.holder.scale.set(1, 1, 1);
      loadAnim.currentSpinVel = state.rpm45 ? 1.48 : 1.08;
      loadAnim.armYaw = ARM_OUTER_YAW - 0.03;
      loadAnim.armPitch = ARM_PLAY_PITCH;
      loadAnim.cueLeverAngle = 0;
      loadAnim.strobeGlow = 1.0;
      loadAnim.startBtnPress = 0;
      updateLoadPhaseBadge("", false);
      // 若仍是同一张唱片且正在播（如详情页返回唱机全景），保持音乐无缝续播不断音！
      const keepSameAudio = newIndex === previousIndex && audio.trackIndex === newIndex && audio.playing && audio.needleOnDisc;
      if (!keepSameAudio) {
        audio.setTrack(newIndex, customAudioFile);
        audio.startNeedlePlayback(0.55);
      }
      return;
    }

    loadAnim.active = true;
    loadAnim.t = 0;
    loadAnim.hasOutgoing = !!withEject;
    loadAnim.firedDropSfx = false;
    loadAnim.firedSwitchSfx = false;
    loadAnim.firedNeedleSfx = false;
    loadAnim.outStartSpin = activeDisc.spinNode.rotation.y;
    loadAnim.outStartArmYaw = loadAnim.armYaw;
    loadAnim.outStartArmPitch = loadAnim.armPitch;

    if (withEject) {
      outgoingDisc.topMat.map = recordTextures[previousIndex];
      outgoingDisc.topMat.needsUpdate = true;
      outgoingDisc.holder.visible = true;
      outgoingDisc.holder.position.set(platterX, discRestY, platterZ);
      outgoingDisc.holder.rotation.set(0, 0, 0);
      outgoingDisc.holder.scale.set(1, 1, 1);
      outgoingDisc.spinNode.rotation.y = loadAnim.outStartSpin;
      activeDisc.holder.visible = false;
      // 抬臂退片瞬间带真实黑胶刹车降调停转！
      audio.triggerSpinDownStop();
      audio.setTrack(newIndex, customAudioFile);
    } else {
      outgoingDisc.holder.visible = false;
      activeDisc.holder.visible = true;
      loadAnim.currentSpinVel = 0;
      loadAnim.armYaw = ARM_PARK_YAW;
      loadAnim.armPitch = ARM_PARK_PITCH;
      loadAnim.cueLeverAngle = 0;
      loadAnim.strobeGlow = 0.25;
      audio.setPlaying(false, false);
      audio.setTrack(newIndex, customAudioFile);
    }
    // 立即求值第 0 帧，防止出现 1 帧位置跳变
    evaluateLoadCeremony(0, 0);
  }

  // 纯确定性放片动画求值器（Disney 12 原则：Anticipation / Arcs / Slow-in-out / Overlap / Follow-through）
  function evaluateLoadCeremony(rawT, dt) {
    const ejectOffset = loadAnim.hasOutgoing ? loadAnim.ejectDur : 0;
    const total = ejectOffset + loadAnim.totalDur;

    // 阶段 0：退针归位 + 垂直拔轴 + 弧线退场旧片
    if (loadAnim.hasOutgoing) {
      if (rawT < loadAnim.ejectDur) {
        updateLoadPhaseBadge("抬臂退片中 · EJECTING RECORD", true);
        // 0 ~ 0.16s：液压杆抬起 + 唱臂上抬
        const pLift = invLerp(0, 0.16, rawT);
        // 0.12 ~ 0.44s：唱臂弧线退回托架
        const pReturn = invLerp(0.12, 0.44, rawT);
        // 0.36 ~ 0.48s：落稳在托架上
        const pRest = invLerp(0.36, 0.48, rawT);

        loadAnim.cueLeverAngle = lerp(0, 0.56, easeOutCubic(pLift)) * (1 - easeInOutCubic(pRest));
        loadAnim.armYaw = lerp(loadAnim.outStartArmYaw, ARM_PARK_YAW, easeInOutCubic(pReturn));
        if (rawT < 0.36) {
          loadAnim.armPitch = lerp(loadAnim.outStartArmPitch, ARM_LIFT_PITCH, easeOutCubic(pLift));
        } else {
          loadAnim.armPitch = lerp(ARM_LIFT_PITCH, ARM_PARK_PITCH, easeInOutCubic(pRest));
        }

        // 转盘快速优雅刹车减速 + 频闪柔和转暗
        const pBrake = invLerp(0, 0.28, rawT);
        const baseVel = state.rpm45 ? 1.48 : 1.08;
        loadAnim.currentSpinVel = baseVel * (1 - easeOutCubic(pBrake));
        loadAnim.strobeGlow = lerp(1.0, 0.22, easeOutQuad(pBrake));
        loadAnim.startBtnPress = rawT < 0.12 ? Math.sin((rawT / 0.12) * Math.PI) : 0;

        // 0.22 ~ 0.68s：旧唱片先垂直拔离不锈钢主轴（防穿模！），再优雅左斜弧线飞离
        outgoingDisc.holder.visible = true;
        if (rawT < 0.22) {
          outgoingDisc.holder.position.set(platterX, discRestY, platterZ);
          outgoingDisc.holder.rotation.set(0, 0, 0);
        } else {
          const pUp = invLerp(0.22, 0.40, rawT);
          const pFly = invLerp(0.34, 0.68, rawT);
          const liftY = easeOutCubic(pUp) * 0.58 + easeInCubic(pFly) * 1.45;
          const flyX = -easeInCubic(pFly) * 4.9;
          const flyZ = -easeInQuad(pFly) * 1.65;
          outgoingDisc.holder.position.set(platterX + flyX, discRestY + liftY, platterZ + flyZ);
          outgoingDisc.holder.rotation.set(
            -easeInOutCubic(pFly) * 0.22,
            easeInQuad(pFly) * 0.45,
            easeInOutCubic(pFly) * 0.32
          );
          const sc = 1 - easeInCubic(pFly) * 0.22;
          outgoingDisc.holder.scale.set(sc, sc, sc);
        }
        activeDisc.holder.visible = false;
        return;
      } else {
        outgoingDisc.holder.visible = false;
      }
    }

    // 进入新片入场时间轴（lt ∈ [0, totalDur]）
    const lt = rawT - ejectOffset;
    activeDisc.holder.visible = true;
    const targetSpeed = state.rpm45 ? 1.48 : 1.08;

    // 阶段 1：高抛三维抛物弧线入场（从右侧优雅旋入主轴正上方，末尾缓慢调平）
    if (lt < loadAnim.approachEnd) {
      updateLoadPhaseBadge("装载黑胶 · LOADING RECORD", true);
      const u = invLerp(0, loadAnim.approachEnd, lt);
      const easeU = easeOutCubic(u);
      // 略滞后 0.08s 的姿态调平（Follow-through：模拟人手端着黑胶轻放时的自然摆平）
      const tiltU = easeOutQuint(invLerp(0.06, loadAnim.approachEnd, lt));

      // 二次贝塞尔高抛弧线（优雅贴合唱机空间，绝不碰触顶部导航栏与状态胶囊！）
      const startX = platterX + 4.8;
      const startY = discRestY + 1.32;
      const startZ = platterZ - 0.95;
      const ctrlX = platterX + 1.55;
      const ctrlY = discRestY + 1.72;
      const ctrlZ = platterZ + 0.38;
      const endX = platterX;
      const endY = discRestY + 0.72;
      const endZ = platterZ;

      const om = 1 - easeU;
      const px = om * om * startX + 2 * om * easeU * ctrlX + easeU * easeU * endX;
      const py = om * om * startY + 2 * om * easeU * ctrlY + easeU * easeU * endY;
      const pz = om * om * startZ + 2 * om * easeU * ctrlZ + easeU * easeU * endZ;

      activeDisc.holder.position.set(px, py, pz);
      activeDisc.holder.rotation.set(
        lerp(0.28, 0.025, tiltU),
        0,
        lerp(-0.36, -0.02, tiltU)
      );
      // 进场途中缓缓转到正立朝前，方便看清封面
      activeDisc.spinNode.rotation.y = lerp(-0.55, 0.0, easeOutCubic(u));
      const sc = lerp(0.86, 1.0, easeOutCubic(u));
      activeDisc.holder.scale.set(sc, sc, sc);

      loadAnim.currentSpinVel = 0;
      loadAnim.armYaw = ARM_PARK_YAW;
      loadAnim.armPitch = ARM_PARK_PITCH;
      loadAnim.cueLeverAngle = 0;
      loadAnim.strobeGlow = 0.25;
      loadAnim.startBtnPress = 0;
      return;
    }

    // 阶段 2A：主轴正上方短暂精准对准悬停（Anticipation）
    if (lt < loadAnim.aimEnd) {
      updateLoadPhaseBadge("对准主轴 · ALIGNING SPINDLE", true);
      const u = invLerp(loadAnim.approachEnd, loadAnim.aimEnd, lt);
      const y = lerp(discRestY + 0.72, discRestY + 0.66, easeInOutCubic(u));
      activeDisc.holder.position.set(platterX, y, platterZ);
      activeDisc.holder.rotation.set(lerp(0.025, 0, u), 0, lerp(-0.02, 0, u));
      activeDisc.holder.scale.set(1, 1, 1);
      activeDisc.spinNode.rotation.y = 0;
      loadAnim.currentSpinVel = 0;
      return;
    }

    // 阶段 2B：重力加速度穿过不锈钢主轴落盘 + 橡胶微阻尼落定
    if (lt < loadAnim.dropEnd) {
      updateLoadPhaseBadge("套轴落盘 · DROPPING ON PLATTER", true);
      const u = invLerp(loadAnim.aimEnd, loadAnim.dropEnd, lt);
      const y = lerp(discRestY + 0.66, discRestY, easeInQuad(u));
      activeDisc.holder.position.set(platterX, y, platterZ);
      activeDisc.holder.rotation.set(0, 0, 0);
      activeDisc.holder.scale.set(1, 1, 1);
      loadAnim.currentSpinVel = 0;
      return;
    }

    // 触垫瞬间触发物理共鸣音效
    if (!loadAnim.firedDropSfx) {
      loadAnim.firedDropSfx = true;
      audio.playDiscDrop();
    }

    // 微阻尼触垫回弹（0.016 极克制重量感落定）
    if (lt < loadAnim.settleEnd) {
      const u = invLerp(loadAnim.dropEnd, loadAnim.settleEnd, lt);
      const damped = Math.sin(u * Math.PI * 1.5) * Math.exp(-u * 4.5) * 0.018;
      activeDisc.holder.position.set(platterX, discRestY + Math.max(0, damped), platterZ);
      activeDisc.holder.rotation.set(0, 0, 0);
    } else {
      activeDisc.holder.position.set(platterX, discRestY, platterZ);
      activeDisc.holder.rotation.set(0, 0, 0);
    }

    // 阶段 3（Overlapping）：START/STOP 键物理按下 + 琥珀频闪灯亮起 + 马达扭矩加速
    if (lt >= loadAnim.cueInStart) {
      if (!loadAnim.firedSwitchSfx) {
        loadAnim.firedSwitchSfx = true;
        audio.click(580);
      }
      const pBtn = invLerp(loadAnim.cueInStart, loadAnim.cueInStart + 0.16, lt);
      loadAnim.startBtnPress = pBtn < 1 ? Math.sin(pBtn * Math.PI) : 0;

      const pGlow = invLerp(loadAnim.cueInStart, loadAnim.cueInStart + 0.24, lt);
      loadAnim.strobeGlow = lerp(0.25, 1.0, easeOutCubic(pGlow));

      // 马达扭矩真实惯性加速曲线
      const pSpin = invLerp(loadAnim.cueInStart + 0.04, loadAnim.armSwingEnd + 0.08, lt);
      loadAnim.currentSpinVel = targetSpeed * easeInOutCubic(pSpin);
    }

    // 阶段 3B & 4：液压抬臂 → S 臂弧线摆入外圈导音槽 → 液压缓降落针！
    if (lt < loadAnim.armSwingStart) {
      updateLoadPhaseBadge("启动转盘 · SPINNING UP", true);
      const pLift = invLerp(loadAnim.cueInStart + 0.04, loadAnim.armSwingStart, lt);
      loadAnim.cueLeverAngle = lerp(0, 0.58, easeOutCubic(pLift));
      loadAnim.armPitch = lerp(ARM_PARK_PITCH, ARM_LIFT_PITCH, easeOutCubic(pLift));
      loadAnim.armYaw = ARM_PARK_YAW;
    } else if (lt < loadAnim.armSwingEnd) {
      updateLoadPhaseBadge("唱臂入轨 · CUEING TONEARM", true);
      const pSwing = invLerp(loadAnim.armSwingStart, loadAnim.armSwingEnd, lt);
      loadAnim.cueLeverAngle = 0.58;
      loadAnim.armPitch = ARM_LIFT_PITCH;
      loadAnim.armYaw = lerp(ARM_PARK_YAW, ARM_OUTER_YAW, easeInOutCubic(pSwing));
    } else if (lt < loadAnim.needleDropEnd) {
      updateLoadPhaseBadge("温柔落针 · NEEDLE DROP", true);
      const pDrop = invLerp(loadAnim.armSwingEnd, loadAnim.needleDropEnd, lt);
      loadAnim.cueLeverAngle = lerp(0.58, 0, easeInOutCubic(pDrop));
      loadAnim.armPitch = lerp(ARM_LIFT_PITCH, ARM_PLAY_PITCH, easeInOutCubic(pDrop));
      loadAnim.armYaw = ARM_OUTER_YAW;
    } else {
      // 落针触槽！触发经典黑胶落针暖嘶声 + 对应曲目清吧爵士温柔渐入
      if (!loadAnim.firedNeedleSfx) {
        loadAnim.firedNeedleSfx = true;
        audio.playNeedleTouch();
        audio.startNeedlePlayback(0.65);
      }
      const pSettle = invLerp(loadAnim.needleDropEnd, loadAnim.totalDur, lt);
      const microDrop = Math.sin(pSettle * Math.PI) * -0.004 * (1 - pSettle);
      loadAnim.armPitch = ARM_PLAY_PITCH + microDrop;
      loadAnim.armYaw = ARM_OUTER_YAW;
      loadAnim.cueLeverAngle = 0;
      loadAnim.strobeGlow = 1.0;
      loadAnim.currentSpinVel = targetSpeed;
    }

    if (rawT >= total) {
      loadAnim.active = false;
      loadAnim.currentSpinVel = targetSpeed;
      loadAnim.armYaw = ARM_OUTER_YAW;
      loadAnim.armPitch = ARM_PLAY_PITCH;
      loadAnim.cueLeverAngle = 0;
      loadAnim.strobeGlow = 1.0;
      updateLoadPhaseBadge("", false);
    }
  }

  // ==================== 全局路由与交互状态 ====================
  const state = {
    route: "home", // home | projects | record | project | about | contact
    mountedIndex: 0, // 0 = About 经典黑胶, 1..8 = Project 01..08
    carouselTarget: 1,
    carouselCurrent: 1,
    isPlaying: true,
    rpm45: false,
    playElapsed: 0,
    // 卧式唱机默认黄金 3/4 视角（略偏左下方俯视，S 臂与平放唱片画面均极佳！）
    orbitYaw: -0.14,
    orbitPitch: 0.0,
    targetYaw: -0.14,
    targetPitch: 0.0,
    manualBtnBounce: 0,
    pointerNDC: new THREE.Vector2(9, 9),
    dragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartYaw: 0,
    dragStartPitch: 0,
    dragStartCarousel: 1,
  };

  function getProjectByRecordIndex(idx) {
    const rec = DATA.records[idx];
    return rec && rec.type === "project" ? rec : null;
  }

  function syncRecordHUD(idx) {
    const rec = DATA.records[idx];
    if (!rec) return;
    $("#mountedNo").textContent = rec.recordTitle;
    $("#mountedTitle").textContent = rec.title || rec.recordTitle;
    $("#mountedSub").textContent = rec.subtitle || "";
  }

  function setRoute(route, paramIndex, options = {}) {
    const prevRoute = state.route;
    const prevMounted = state.mountedIndex;
    state.route = route;
    document.body.setAttribute("data-route", route);

    document.querySelectorAll(".nav-pill").forEach((btn) => {
      const n = btn.getAttribute("data-nav");
      const active =
        (n === "home" && route === "home") ||
        (n === "projects" && (route === "projects" || route === "record" || route === "project")) ||
        (n === "about" && route === "about");
      btn.classList.toggle("active", active);
    });

    $("#hudHome").classList.toggle("active", route === "home");
    $("#hudProjects").classList.toggle("active", route === "projects");
    $("#hudRecord").classList.toggle("active", route === "record");
    $("#pageProject").classList.toggle("active", route === "project");
    $("#pageAbout").classList.toggle("active", route === "about");
    $("#pageContact").classList.toggle("active", route === "contact");

    if (route === "home") {
      state.targetYaw = -0.14;
      state.targetPitch = 0.0;
      const shouldEject = (prevRoute === "record" || prevRoute === "project") && prevMounted !== 0;
      startLoadCeremony(0, {
        withEject: shouldEject,
        previousIndex: prevMounted,
        instantSettled: !!options.instantSettled,
      });
      history.replaceState(null, "", "#home");
    } else if (route === "projects") {
      updateLoadPhaseBadge("", false);
      if (typeof paramIndex === "number") {
        state.carouselTarget = paramIndex;
      } else if (state.mountedIndex > 0) {
        state.carouselTarget = state.mountedIndex;
      }
      updateCarouselHUD();
      history.replaceState(null, "", "#projects");
    } else if (route === "record") {
      const idx = typeof paramIndex === "number" ? paramIndex : Math.max(1, Math.round(state.carouselTarget));
      state.targetYaw = -0.12;
      state.targetPitch = 0.02;
      state.playElapsed = 0;
      syncRecordHUD(idx);

      // 每选一个作品必定上演放片动画！若本来就在唱机画面切碟，则带退旧片+放新片完整双碟交替动画
      const inPlaceSwap = (prevRoute === "record" || prevRoute === "home") && !options.fromShelf && prevMounted !== idx;
      startLoadCeremony(idx, {
        withEject: inPlaceSwap,
        previousIndex: prevMounted,
        instantSettled: !!options.instantSettled,
      });
      const rec = DATA.records[idx];
      history.replaceState(null, "", `#record/${rec.projectNo || "01"}`);
    } else if (route === "project") {
      const idx = typeof paramIndex === "number" ? paramIndex : Math.max(1, state.mountedIndex);
      if (idx !== prevMounted) {
        // 在详情页底部切作品，同样在右侧唱机实时换碟！
        startLoadCeremony(idx, {
          withEject: true,
          previousIndex: prevMounted,
          instantSettled: !!options.instantSettled,
        });
      }
      renderProjectPage(idx);
      const rec = DATA.records[idx];
      history.replaceState(null, "", `#project/${rec.projectNo || "01"}`);
    } else if (route === "about") {
      updateLoadPhaseBadge("", false);
      history.replaceState(null, "", "#about");
    } else if (route === "contact") {
      updateLoadPhaseBadge("", false);
      history.replaceState(null, "", "#contact");
    }
  }

  function updateCarouselHUD() {
    const idx = Math.max(0, Math.min(DATA.records.length - 1, Math.round(state.carouselTarget)));
    const rec = DATA.records[idx];
    $("#carouselCounter").textContent = rec.indexLabel;
    $("#carouselTitle").textContent = rec.type === "about" ? "About · Each（易趣）" : rec.shortName;
    $("#carouselSub").textContent =
      rec.type === "about" ? "原始黑胶 · 个人简介与技术方向" : `${rec.recordTitle} · ${rec.subtitle}`;
    $("#loadRecordBtn").textContent = rec.type === "about" ? "OPEN ABOUT" : "LOAD RECORD";
  }

  function stepCarousel(delta) {
    const n = DATA.records.length;
    state.carouselTarget = (Math.round(state.carouselTarget) + delta + n) % n;
    audio.click(520 + (delta > 0 ? 70 : -40));
    updateCarouselHUD();
  }

  function stepMountedProject(delta) {
    const total = DATA.records.length; // 0 is about, 1..8 are projects
    const cur = state.mountedIndex < 1 ? 1 : state.mountedIndex;
    let next = cur + delta;
    if (next < 1) next = total - 1;
    if (next >= total) next = 1;
    audio.click(delta > 0 ? 600 : 480);
    setRoute("record", next, { fromShelf: false });
  }

  function loadCenteredRecord() {
    const idx = Math.max(0, Math.min(DATA.records.length - 1, Math.round(state.carouselTarget)));
    const rec = DATA.records[idx];
    audio.click(640);
    if (rec.type === "about") {
      setRoute("about");
    } else {
      setRoute("record", idx, { fromShelf: true });
    }
  }

  // ==================== 渲染项目详情页 & About 页 ====================
  function renderProjectPage(recordIndex) {
    const rec = getProjectByRecordIndex(recordIndex);
    if (!rec) return;

    const totalProjects = DATA.records.length - 1;
    $("#projIdx").textContent = `${rec.projectNo} / 0${totalProjects}`;
    $("#projKicker").textContent = `${rec.recordTitle} · ${rec.year}`;
    $("#projTitle").textContent = rec.title;
    $("#projRole").textContent = rec.role;

    $("#projTags").innerHTML = rec.tags
      .map((t) => `<span class="proj-tag">${esc(t)}</span>`)
      .join("");

    $("#projLinks").innerHTML = rec.links
      .map(
        (l) =>
          `<a class="${l.primary ? "dark-pill lg" : "glass-pill lg"}" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`
      )
      .join("");

    $("#projMetrics").innerHTML = rec.metrics
      .map(
        (m) => `
        <div>
          <div class="pm-val">${esc(m.val)}</div>
          <div class="pm-lbl">${esc(m.lbl)}</div>
        </div>`
      )
      .join("");

    $("#projGallery").innerHTML = rec.gallery
      .map(
        (img) => `
        <figure class="pg-figure" data-src="${esc(img.src)}" data-cap="${esc(img.caption)}">
          <img src="${esc(img.src)}" alt="${esc(img.caption)}" loading="lazy" />
          <figcaption>${esc(img.caption)}</figcaption>
        </figure>`
      )
      .join("");

    $("#projGallery").querySelectorAll(".pg-figure").forEach((fig) => {
      fig.addEventListener("click", () => {
        openLightbox(fig.getAttribute("data-src"), fig.getAttribute("data-cap"));
      });
    });

    $("#narrIdea").textContent = rec.story.idea;
    $("#narrBuild").textContent = rec.story.build;
    $("#narrResult").textContent = rec.story.result;

    const prevIdx = recordIndex > 1 ? recordIndex - 1 : DATA.records.length - 1;
    const nextIdx = recordIndex < DATA.records.length - 1 ? recordIndex + 1 : 1;
    $("#projPrevBtn").textContent = `← ${DATA.records[prevIdx].shortName}`;
    $("#projNextBtn").textContent = `${DATA.records[nextIdx].shortName} →`;
    $("#projPrevBtn").onclick = () => {
      audio.click(480);
      setRoute("project", prevIdx);
    };
    $("#projNextBtn").onclick = () => {
      audio.click(620);
      setRoute("project", nextIdx);
    };

    $("#projectScroll").scrollTop = 0;
  }

  function renderAboutStatic() {
    $("#aboutPillars").innerHTML = DATA.profile.pillars
      .map(
        (p) => `
        <div class="pillar-row">
          <b>${esc(p.title)}</b>
          <span>${esc(p.desc)}</span>
        </div>`
      )
      .join("");

    if ($("#aboutToolkit") && DATA.profile.toolkit) {
      $("#aboutToolkit").innerHTML = DATA.profile.toolkit
        .map((t) => `<span class="proj-tag">${esc(t)}</span>`)
        .join("");
    }

    if ($("#aboutHobbies") && DATA.profile.hobbies) {
      $("#aboutHobbies").innerHTML = DATA.profile.hobbies
        .map(
          (h) => `
          <div class="hobby-card">
            <b>${esc(h.title)}</b>
            <p>${esc(h.desc)}</p>
          </div>`
        )
        .join("");
    }

    $("#aboutFpsBars").innerHTML = DATA.profile.fpsGames
      .map(
        (g) => `
        <div>
          <div class="fps-item-top">
            <span>${esc(g.name)}</span>
            <span>${esc(g.hours)}</span>
          </div>
          <div class="fps-track"><div class="fps-fill" style="width:${g.pct}%"></div></div>
        </div>`
      )
      .join("");
  }

  // ==================== 高清图灯箱 ====================
  function openLightbox(src, cap) {
    $("#lightboxImg").src = src;
    $("#lightboxCap").textContent = cap || "";
    $("#lightbox").classList.add("open");
    $("#lightbox").setAttribute("aria-hidden", "false");
  }
  function closeLightbox() {
    $("#lightbox").classList.remove("open");
    $("#lightbox").setAttribute("aria-hidden", "true");
  }
  $("#lightbox").addEventListener("click", closeLightbox);

  // ==================== Raycasting & 360° 轨道拖拽交互 ====================
  const raycaster = new THREE.Raycaster();

  function updatePointer(e) {
    const rect = canvas.getBoundingClientRect();
    state.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    state.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function getHit() {
    raycaster.setFromCamera(state.pointerNDC, camera);
    if (state.route === "home" || state.route === "record") {
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      return hits[0] || null;
    }
    if (state.route === "projects") {
      const hits = raycaster.intersectObjects(carouselClickables, false);
      return hits[0] || null;
    }
    return null;
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (state.route === "about" || state.route === "contact") return;
    if (state.route === "project") {
      // 在详情页直接点右侧露出的 3D 唱机，一键丝滑返回居中唱机视图（音乐无缝续播）
      audio.click(520);
      setRoute("record", state.mountedIndex, { instantSettled: true });
      return;
    }
    updatePointer(e);
    state.dragging = true;
    state.dragMoved = false;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    state.dragStartYaw = state.targetYaw;
    state.dragStartPitch = state.targetPitch;
    state.dragStartCarousel = state.carouselTarget;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    updatePointer(e);
    if (state.dragging) {
      const dx = e.clientX - state.dragStartX;
      const dy = e.clientY - state.dragStartY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) state.dragMoved = true;

      if (state.route === "home" || state.route === "record") {
        state.targetYaw = state.dragStartYaw + dx * 0.0082;
        // 允许自由从极低微距仰视（-0.46）顺滑拉高到近正俯视看全圆封面（+0.68）！
        state.targetPitch = clamp(state.dragStartPitch + dy * 0.0046, -0.46, 0.68);
      } else if (state.route === "projects") {
        const next = state.dragStartCarousel - dx * 0.0042;
        state.carouselTarget = clamp(next, 0, DATA.records.length - 1);
        updateCarouselHUD();
      }
      canvas.style.cursor = "grabbing";
      return;
    }

    const hit = getHit();
    if (hit) {
      canvas.style.cursor = "pointer";
    } else if (state.route === "project") {
      canvas.style.cursor = "pointer";
    } else if (state.route === "home" || state.route === "record" || state.route === "projects") {
      canvas.style.cursor = "grab";
    } else {
      canvas.style.cursor = "default";
    }
  });

  canvas.addEventListener("pointerup", (e) => {
    if (!state.dragging) return;
    state.dragging = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {}

    if (state.route === "projects" && state.dragMoved) {
      state.carouselTarget = clamp(Math.round(state.carouselTarget), 0, DATA.records.length - 1);
      updateCarouselHUD();
      return;
    }

    if (!state.dragMoved) {
      updatePointer(e);
      const hit = getHit();
      if (!hit) return;
      const act = hit.object.userData.action;
      if (act === "togglePlay") {
        if (loadAnim.active) return; // 放片动画进行中防误触
        state.isPlaying = !state.isPlaying;
        state.manualBtnBounce = 1.0;
        if (state.isPlaying) {
          audio.click(600);
          audio.playNeedleTouch();
          audio.setPlaying(true);
        } else {
          audio.click(380);
          audio.setPlaying(false, true);
        }
        showToast(state.isPlaying ? "唱针已落轨播放" : "已抬臂刹车暂停");
      } else if (act === "speed33") {
        state.rpm45 = false;
        audio.setRpmMode(false);
        audio.click(500);
        showToast("已切换至 33⅓ RPM 标准黑胶转速");
      } else if (act === "speed45") {
        state.rpm45 = true;
        audio.setRpmMode(true);
        audio.click(660);
        showToast("已切换至 45 RPM 高速单曲（真实变速变调）");
      } else if (act === "volume") {
        const v = audio.cycleVolume();
        showToast(`音量 ${Math.round(v * 100)}%`);
      } else if (act === "openProjects") {
        if (loadAnim.active) return;
        audio.click(560);
        if (state.route === "record") {
          setRoute("project", state.mountedIndex);
        } else {
          setRoute("projects", 1);
        }
      } else if (act === "selectCarousel") {
        const idx = hit.object.userData.index;
        if (Math.round(state.carouselTarget) === idx) {
          loadCenteredRecord();
        } else {
          state.carouselTarget = idx;
          audio.click(540);
          updateCarouselHUD();
        }
      }
    }
  });

  // 滚轮交互
  let wheelLock = 0;
  window.addEventListener(
    "wheel",
    (e) => {
      if (state.route === "project" || state.route === "about" || state.route === "contact") return;
      const now = performance.now();
      if (now - wheelLock < 260) return;

      if (state.route === "home" && e.deltaY > 24) {
        wheelLock = now;
        audio.click(560);
        setRoute("projects", 1);
      } else if (state.route === "projects") {
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(d) > 16) {
          wheelLock = now;
          stepCarousel(d > 0 ? 1 : -1);
        }
      }
    },
    { passive: true }
  );

  // ==================== 按钮与键盘绑定 ====================
  document.querySelectorAll(".nav-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.click(540);
      const nav = btn.getAttribute("data-nav");
      if (nav === "projects") setRoute("projects", Math.max(1, state.mountedIndex || 1));
      else setRoute(nav);
    });
  });

  $("#brandLogo").addEventListener("click", (e) => {
    e.preventDefault();
    audio.click(500);
    setRoute("home");
  });

  $("#contactNavBtn").addEventListener("click", () => {
    audio.click(560);
    setRoute("contact");
  });

  $("#soundBtn").addEventListener("click", () => {
    if (!audio.unlocked) {
      audio.unlockFromGesture();
      audio.setMuted(false, true);
      if (state.isPlaying && !loadAnim.active) {
        audio.startNeedlePlayback(0.55);
      }
      showToast("黑胶唱片音乐已开启");
      return;
    }
    const nextMuted = !audio.muted;
    audio.setMuted(nextMuted, true);
    if (!nextMuted && state.isPlaying && !loadAnim.active) {
      audio.startNeedlePlayback(0.4);
    }
    showToast(nextMuted ? "已静音" : "已开启黑胶音乐");
  });

  $("#exploreBtn").addEventListener("click", () => {
    audio.click(560);
    setRoute("projects", 1);
  });

  $("#prevRecordBtn").addEventListener("click", () => stepCarousel(-1));
  $("#nextRecordBtn").addEventListener("click", () => stepCarousel(1));
  $("#loadRecordBtn").addEventListener("click", loadCenteredRecord);

  // 上机视角快捷切碟（原地演绎“退旧片 → 放新片 → 落针”全套动画！）
  if ($("#recPrevBtn")) {
    $("#recPrevBtn").addEventListener("click", () => stepMountedProject(-1));
  }
  if ($("#recNextBtn")) {
    $("#recNextBtn").addEventListener("click", () => stepMountedProject(1));
  }
  if ($("#replayLoadBtn")) {
    $("#replayLoadBtn").addEventListener("click", () => {
      audio.click(580);
      startLoadCeremony(state.mountedIndex, { withEject: false, instantSettled: false });
    });
  }

  $("#backToShelfBtn").addEventListener("click", () => {
    audio.click(480);
    setRoute("projects", state.mountedIndex);
  });
  $("#viewProjectBtn").addEventListener("click", () => {
    audio.click(640);
    setRoute("project", state.mountedIndex);
  });
  if ($("#projBackRecordBtn")) {
    $("#projBackRecordBtn").addEventListener("click", () => {
      audio.click(500);
      setRoute("record", state.mountedIndex, { instantSettled: true });
    });
  }
  if ($("#projRecordBtn")) {
    $("#projRecordBtn").addEventListener("click", () => {
      audio.click(500);
      setRoute("record", state.mountedIndex, { instantSettled: true });
    });
  }
  $("#projBackBtn").addEventListener("click", () => {
    audio.click(480);
    setRoute("projects", state.mountedIndex);
  });
  $("#projShelfBtn").addEventListener("click", () => {
    audio.click(480);
    setRoute("projects", state.mountedIndex);
  });

  document.querySelectorAll("[data-back-home]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.click(480);
      setRoute("home");
    });
  });

  $("#aboutToProjects").addEventListener("click", () => {
    audio.click(560);
    setRoute("projects", 1);
  });
  $("#aboutToContact").addEventListener("click", () => {
    audio.click(560);
    setRoute("contact");
  });
  $("#contactToProjects").addEventListener("click", () => {
    audio.click(560);
    setRoute("projects", 1);
  });
  $("#copyEmailCard").addEventListener("click", () => copyText(DATA.profile.email, "邮箱"));
  $("#copyPhoneCard").addEventListener("click", () => copyText(DATA.profile.phone, "电话"));

  // 键盘无障碍控制
  document.addEventListener("keydown", (e) => {
    if ($("#lightbox").classList.contains("open")) {
      if (e.key === "Escape") closeLightbox();
      return;
    }
    if (e.key === "Escape") {
      if (state.route === "project") setRoute("record", state.mountedIndex, { instantSettled: true });
      else if (state.route !== "home") setRoute("home");
    } else if (state.route === "projects") {
      if (e.key === "ArrowLeft") stepCarousel(-1);
      else if (e.key === "ArrowRight") stepCarousel(1);
      else if (e.key === "Enter") loadCenteredRecord();
    } else if (state.route === "home") {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!loadAnim.active) {
          state.isPlaying = !state.isPlaying;
          state.manualBtnBounce = 1.0;
          if (state.isPlaying) {
            audio.playNeedleTouch();
            audio.setPlaying(true);
          } else {
            audio.setPlaying(false, true);
          }
        }
      } else if (e.key === "PageDown" || e.key === "ArrowDown") {
        setRoute("projects", 1);
      }
    } else if (state.route === "record") {
      if (e.key === "Enter") setRoute("project", state.mountedIndex);
      else if (e.key === "ArrowLeft") stepMountedProject(-1);
      else if (e.key === "ArrowRight") stepMountedProject(1);
      else if (e.key === " ") {
        e.preventDefault();
        if (!loadAnim.active) {
          state.isPlaying = !state.isPlaying;
          state.manualBtnBounce = 1.0;
          if (state.isPlaying) {
            audio.playNeedleTouch();
            audio.setPlaying(true);
          } else {
            audio.setPlaying(false, true);
          }
        }
      }
    }
  });

  // ==================== 响应式 Resize ====================
  window.addEventListener("resize", () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // ==================== 主渲染与物理动画循环 ====================
  const clock = new THREE.Clock();
  const camTargetCur = new THREE.Vector3(0, 0.2, 0.1);
  const camTargetGoal = new THREE.Vector3(0, 0.2, 0.1);

  // 允许通过 URL 查询参数（如 ?phase=0.55&yaw=-0.35&pitch=0.1 或 ?closeup=base|headshell）精确冻结某帧用于微距 QA 验收
  const urlParams = new URLSearchParams(location.search);
  const frozenPhaseParam = urlParams.has("phase") ? parseFloat(urlParams.get("phase")) : null;
  const frozenEjectParam = urlParams.get("eject") === "1";
  const closeupParam = urlParams.get("closeup");

  function stepFrame(dt) {
    const damp = 1 - Math.exp(-7.5 * dt);
    const targetSpeed = state.rpm45 ? 1.48 : 1.08;

    // 1. 驱动放片仪式状态机 OR 正常播放/暂停机械反馈
    if (loadAnim.active) {
      if (frozenPhaseParam === null) {
        loadAnim.t += dt;
      } else {
        loadAnim.t = frozenPhaseParam;
      }
      evaluateLoadCeremony(loadAnim.t, dt);
    } else {
      const wantSpeed = state.isPlaying ? targetSpeed : 0;
      loadAnim.currentSpinVel = lerp(loadAnim.currentSpinVel, wantSpeed, 1 - Math.exp(-4.8 * dt));
      loadAnim.strobeGlow = lerp(loadAnim.strobeGlow, state.isPlaying ? 1.0 : 0.18, damp);

      if (state.isPlaying) {
        state.playElapsed += dt;
        // 随着音乐播放，唱臂极其缓慢地向内圈推进，并叠加微不可察的真实沟槽呼吸感
        const grooveProgress = (Math.sin(state.playElapsed * 0.045) * 0.5 + 0.5);
        const goalYaw = lerp(ARM_OUTER_YAW, ARM_INNER_YAW, grooveProgress * 0.45);
        loadAnim.armYaw = lerp(loadAnim.armYaw, goalYaw, damp * 0.65);
        loadAnim.armPitch = lerp(loadAnim.armPitch, ARM_PLAY_PITCH, damp * 0.85);
        loadAnim.cueLeverAngle = lerp(loadAnim.cueLeverAngle, 0, damp);
      } else {
        // 暂停时先抬臂，再平稳退回右侧托架
        loadAnim.cueLeverAngle = lerp(loadAnim.cueLeverAngle, 0.42, damp);
        const needLiftFirst = Math.abs(loadAnim.armYaw - ARM_PARK_YAW) > 0.04;
        const goalPitch = needLiftFirst ? ARM_LIFT_PITCH : ARM_PARK_PITCH;
        loadAnim.armPitch = lerp(loadAnim.armPitch, goalPitch, damp * 1.15);
        if (loadAnim.armPitch < -0.07 || !needLiftFirst) {
          loadAnim.armYaw = lerp(loadAnim.armYaw, ARM_PARK_YAW, damp * 0.9);
        }
      }
    }

    // 2. 应用机械零件真实运动（转盘 / 唱片 / S 型唱臂 / 液压杆 / 频闪灯 / 物理按键 / 音量推子）
    if (loadAnim.currentSpinVel > 0.001) {
      platterGroup.rotation.y -= loadAnim.currentSpinVel * dt;
      if (activeDisc.holder.visible && (!loadAnim.active || loadAnim.t >= (loadAnim.hasOutgoing ? loadAnim.ejectDur : 0) + loadAnim.dropEnd)) {
        activeDisc.spinNode.rotation.y -= loadAnim.currentSpinVel * dt;
      }
    }

    armYawPivot.rotation.y = loadAnim.armYaw;
    armPitchPivot.rotation.x = loadAnim.armPitch;
    cueLeverPivot.rotation.z = loadAnim.cueLeverAngle;
    // 弯月形液压托臂架随液压拨杆真实上下垂直升降！
    lifterHeadGroup.position.y = loadAnim.cueLeverAngle * 0.11;

    // 手动按 START/STOP 键的物理回弹
    if (state.manualBtnBounce > 0.001) {
      state.manualBtnBounce = Math.max(0, state.manualBtnBounce - dt * 5.2);
    }
    const btnPressAmt = Math.max(loadAnim.startBtnPress, Math.sin(state.manualBtnBounce * Math.PI));
    startKeyMesh.position.y = 0.055 - btnPressAmt * 0.028;
    startLedBar.position.y = 0.1 - btnPressAmt * 0.028;

    // 琥珀频闪灯与 33/45 RPM LED 状态（清吧夜光氛围下极具机械高级感）
    matAmberLED.emissiveIntensity = 0.35 + loadAnim.strobeGlow * 2.85;
    strobePointLight.intensity = loadAnim.strobeGlow * 2.9;
    matSpeedLED33.emissiveIntensity = !state.rpm45 ? 2.9 : 0.06;
    matSpeedLED45.emissiveIntensity = state.rpm45 ? 2.9 : 0.06;

    // 音量推子帽随音量平滑滑动（0.25 -> 前端 +0.46，1.0 -> 后端 -0.46）
    const goalFaderZ = lerp(0.46, -0.46, clamp((audio.volume - 0.25) / 0.75, 0, 1));
    faderCapGroup.position.z = lerp(faderCapGroup.position.z, goalFaderZ, damp);

    // 3. 按路由平滑运镜（优雅画廊四周留白，唱机完整呈现、与上下 HUD 100% 零遮挡！）
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const isNarrow = aspect < 0.95;

    let camX = 0, camY = 7.05, camZ = isNarrow ? 12.2 : 9.15;
    let lookX = 0, lookY = 0.08, lookZ = 0.05;
    let ttX = 0, ttY = 0.08, ttZ = 0, ttScale = 1.0;

    if (state.route === "home" || state.route === "record") {
      turntableRoot.visible = true;
      carouselRoot.visible = false;
      chromeDiscGroup.visible = false;
      if (state.route === "record") {
        camY = 7.35;
        camZ = isNarrow ? 11.4 : 8.45;
        lookY = 0.12;
        lookZ = 0.02;
        ttY = 0.14;
      }
    } else if (state.route === "projects") {
      turntableRoot.visible = false;
      carouselRoot.visible = true;
      chromeDiscGroup.visible = false;
      camX = 0;
      camY = 0.16;
      camZ = isNarrow ? 12.2 : 9.8;
      lookX = 0;
      lookY = 0.16;
      lookZ = 0;
    } else if (state.route === "project") {
      turntableRoot.visible = !isNarrow;
      carouselRoot.visible = false;
      chromeDiscGroup.visible = false;
      camX = 0;
      camY = 6.3;
      camZ = 7.4;
      lookX = 0;
      lookY = 0.2;
      lookZ = 0;
      ttX = 3.15;
      ttY = 0.05;
      ttZ = 0.25;
      ttScale = 0.96;
      state.targetYaw = -0.36;
      state.targetPitch = 0.12;
    } else if (state.route === "about" || state.route === "contact") {
      turntableRoot.visible = false;
      carouselRoot.visible = false;
      chromeDiscGroup.visible = !isNarrow;
      camX = 0;
      camY = 0.18;
      camZ = 11.4;
      lookX = 0;
      lookY = 0.14;
      lookZ = 0;
    }

    if (closeupParam === "base") {
      camX = 0.9; camY = 2.45; camZ = 1.65;
      lookX = 1.95; lookY = 0.65; lookZ = -0.82;
      ttY = 0.0;
    } else if (closeupParam === "headshell") {
      camX = 0.85; camY = 2.35; camZ = 2.35;
      lookX = 0.68; lookY = 0.78; lookZ = 0.98;
      ttY = 0.0;
    }

    camera.position.x = lerp(camera.position.x, camX, damp);
    camera.position.y = lerp(camera.position.y, camY, damp);
    camera.position.z = lerp(camera.position.z, camZ, damp);

    camTargetGoal.set(lookX, lookY, lookZ);
    camTargetCur.lerp(camTargetGoal, damp);
    camera.lookAt(camTargetCur);

    turntableRoot.position.x = lerp(turntableRoot.position.x, ttX, damp);
    turntableRoot.position.y = lerp(turntableRoot.position.y, ttY, damp);
    turntableRoot.position.z = lerp(turntableRoot.position.z, ttZ, damp);
    const sc = lerp(turntableRoot.scale.x, ttScale, damp);
    turntableRoot.scale.set(sc, sc, sc);

    state.orbitYaw = lerp(state.orbitYaw, state.targetYaw, damp);
    state.orbitPitch = lerp(state.orbitPitch, state.targetPitch, damp);
    turntableRig.rotation.y = state.orbitYaw;
    turntableRig.rotation.x = state.orbitPitch;

    // 4. 3D 弧形唱片架（#projects）
    if (carouselRoot.visible) {
      state.carouselCurrent = lerp(state.carouselCurrent, state.carouselTarget, damp * 1.15);
      carouselDiscs.forEach((disc, i) => {
        const rel = i - state.carouselCurrent;
        const absRel = Math.abs(rel);
        disc.position.x = rel * 4.25;
        disc.position.y = 0.22 - Math.min(absRel, 2) * 0.14;
        disc.position.z = 1.15 - Math.min(absRel, 2.5) * 1.35;
        disc.rotation.y = -clamp(rel * 0.26, -0.42, 0.42);
        const dsc = Math.max(0.76, 1.04 - absRel * 0.16);
        disc.scale.set(dsc, dsc, dsc);
        disc.visible = absRel < 2.9;
        if (absRel < 0.4) {
          disc.rotation.z -= 0.45 * dt;
        }
      });
    }

    // 5. About / Contact 液态铬金属圆盘
    if (chromeDiscGroup.visible) {
      chromeDiscGroup.position.x = lerp(chromeDiscGroup.position.x, 3.45, damp);
      chromeDiscGroup.position.y = lerp(chromeDiscGroup.position.y, 0.08, damp);
      chromeDiscGroup.position.z = lerp(chromeDiscGroup.position.z, 0.85, damp);
      chromeDiscGroup.rotation.z -= 0.24 * dt;
      chromeDiscGroup.rotation.y = -0.22 + Math.sin(clock.elapsedTime * 0.6) * 0.08;
    }

    renderer.render(scene, camera);
  }

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    stepFrame(dt);
  }

  // ==================== 启动初始化与 Hash 路由恢复 ====================
  renderAboutStatic();

  function syncFromHash() {
    const h = (location.hash || "#home").replace(/^#/, "");
    const snapSettled = urlParams.get("snap") === "settled";
    if (h === "projects") {
      setRoute("projects", 1);
    } else if (h === "about") {
      setRoute("about");
    } else if (h === "contact") {
      setRoute("contact");
    } else if (h.startsWith("record/")) {
      const no = h.split("/")[1];
      const idx = DATA.records.findIndex((r) => r.projectNo === no);
      const targetIdx = idx > 0 ? idx : 1;
      setRoute("record", targetIdx, {
        fromShelf: !frozenEjectParam,
        instantSettled: snapSettled,
      });
      if (frozenEjectParam) {
        startLoadCeremony(targetIdx, { withEject: true, previousIndex: targetIdx > 1 ? targetIdx - 1 : 2 });
      }
    } else if (h.startsWith("project/")) {
      const no = h.split("/")[1];
      const idx = DATA.records.findIndex((r) => r.projectNo === no);
      setRoute("project", idx > 0 ? idx : 1, { instantSettled: true });
    } else {
      setRoute("home", 0, { instantSettled: snapSettled });
    }
  }

  syncFromHash();

  // 允许通过 URL 参数指定任意观测角（用于多角度验收与微距检查）
  if (urlParams.has("yaw")) {
    const yv = parseFloat(urlParams.get("yaw"));
    if (!Number.isNaN(yv)) state.orbitYaw = state.targetYaw = yv;
  }
  if (urlParams.has("pitch")) {
    const pv = parseFloat(urlParams.get("pitch"));
    if (!Number.isNaN(pv)) state.orbitPitch = state.targetPitch = pv;
  }
  if (frozenPhaseParam !== null && !Number.isNaN(frozenPhaseParam)) {
    loadAnim.active = true;
    loadAnim.t = frozenPhaseParam;
    evaluateLoadCeremony(frozenPhaseParam, 0);
  }

  // 首帧直接锁定目标相机位置，零加载闪烁
  if (closeupParam === "base") {
    camera.position.set(0.9, 2.45, 1.65);
    camTargetCur.set(1.95, 0.65, -0.82);
  } else if (closeupParam === "headshell") {
    camera.position.set(0.85, 2.35, 2.35);
    camTargetCur.set(0.68, 0.78, 0.98);
  } else if (state.route === "projects") {
    camera.position.set(0, 0.16, 9.8);
    camTargetCur.set(0, 0.16, 0);
  } else if (state.route === "about" || state.route === "contact") {
    camera.position.set(0, 0.18, 11.4);
    camTargetCur.set(0, 0.14, 0);
  } else if (state.route === "record") {
    camera.position.set(0, 7.35, 8.45);
    camTargetCur.set(0, 0.12, 0.02);
  } else {
    camera.position.set(0, 7.05, 9.15);
    camTargetCur.set(0, 0.08, 0.05);
  }
  camera.lookAt(camTargetCur);

  turntableRoot.position.set(
    state.route === "project" ? 3.15 : 0,
    state.route === "project" ? 0.05 : (state.route === "record" ? 0.14 : 0.08),
    state.route === "project" ? 0.25 : 0
  );
  turntableRig.rotation.y = state.orbitYaw;
  turntableRig.rotation.x = state.orbitPitch;
  chromeDiscGroup.position.set(3.45, 0.08, 0.85);

  $("#loadingScreen").style.display = "none";

  // 暴露干净调试接口
  window.__VINYL_DECK__ = {
    state,
    loadAnim,
    audio,
    startLoadCeremony,
    setRoute,
  };

  animate();
})();
