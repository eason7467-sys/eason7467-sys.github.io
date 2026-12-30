/**
 * =====================================================================
 *  EACH RECORDS — 深夜爵士清吧黑胶声学引擎 (Web Audio + 本地 MP3 混合架构)
 *  - 9 首纯正深夜清吧 Jazz 曲目（Track 01–09），每首独立调式、BPM、和声进行与即兴乐句：
 *    温暖 Fender Rhodes 电钢（立体声颤音 + 柱式扫弦 + 克制高音即兴）
 *    + 拨弦木质立式贝斯 Upright Bass（Walking / Two-feel 贝斯线）
 *    + 轻爵士扫刷鼓 Brush Kit（真实 0.62 Swing 摇摆 Ride + 2/4 拍鼓刷沙沙声 + 轻羽底鼓）
 *    + 程序化清吧实木小空间混响 + 温暖模拟母带染色 + 真实黑胶炒豆底噪
 *  - 真实黑胶物理声学联动：
 *    · 33⅓ ↔ 45 RPM 实时物理变速变调（精确 1.35× 转速比，Web Audio 与 MP3 均支持！）
 *    · 抬臂暂停 / 切碟退片时的黑胶减速滑音停转（Pitch-down Spin-down）
 *    · 落盘低频木箱共鸣 · 金属按键微动声 · 唱针落槽暖嘶声
 *  - 本地自定义 MP3 无缝接管：
 *    只需把 MP3 放入 ./assets/audio/ 并在 portfolio-data.js 对应唱片填写 audioFile 路径即可。
 * =====================================================================
 */
(() => {
  // MIDI 音高转 Hz（支持连续黑胶转速倍率 pitchRatio）
  const midiToHz = (m, ratio = 1) => 440 * Math.pow(2, (m - 69) / 12) * ratio;

  // 9 首纯正清吧深夜 Jazz 专辑曲目表（与 DATA.records[0..8] 一一对应）
  const JAZZ_ALBUM = [
    {
      // 00: #home / About 经典红绿黑胶
      name: "Midnight Walnut",
      bpm: 74,
      swing: 0.62,
      chords: [
        { bass: 39, walk: 43, notes: [55, 58, 62, 65] }, // Ebmaj9
        { bass: 36, walk: 38, notes: [55, 58, 62, 63] }, // Cm9
        { bass: 41, walk: 44, notes: [56, 60, 63, 67] }, // Fm9
        { bass: 46, walk: 41, notes: [56, 62, 65, 67] }, // Bb13
      ],
      scale: [63, 65, 67, 70, 72, 74, 75, 77],
      motif: [3, null, 4, 2, null, 1, 0, null, 5, null, 3, 2, null, 4, null, 1],
    },
    {
      // 01: UE 5.8 写实雨天系统 — Bill Evans 温柔忧郁小调爵士
      name: "Rain on Warm Glass",
      bpm: 68,
      swing: 0.61,
      chords: [
        { bass: 38, walk: 41, notes: [53, 57, 60, 64] }, // Dm9
        { bass: 43, walk: 41, notes: [53, 58, 62, 65] }, // Gm9
        { bass: 36, walk: 40, notes: [52, 58, 62, 69] }, // C13
        { bass: 41, walk: 45, notes: [52, 57, 60, 64] }, // Fmaj9
      ],
      scale: [62, 64, 65, 69, 72, 74, 76, 77],
      motif: [5, null, 4, null, 3, 2, null, 0, null, 4, 3, null, 2, null, 1, null],
    },
    {
      // 02: 随课 StudyLeaf 4.0 — 深夜书房宁静爵士钢琴
      name: "Blue Library Lamp",
      bpm: 78,
      swing: 0.60,
      chords: [
        { bass: 41, walk: 45, notes: [57, 60, 64, 67] }, // Fmaj9
        { bass: 38, walk: 42, notes: [54, 60, 63, 66] }, // D7b9
        { bass: 43, walk: 46, notes: [58, 62, 65, 69] }, // Gm9
        { bass: 36, walk: 39, notes: [58, 62, 64, 69] }, // C13
      ],
      scale: [65, 67, 69, 72, 74, 76, 77, 79],
      motif: [2, null, 3, 4, null, 5, null, 3, 1, null, 2, null, 4, 3, null, 0],
    },
    {
      // 03: B2UE Bridge 3.1.2 — 干练优雅的 Cool Jazz
      name: "Midnight Pipeline",
      bpm: 84,
      swing: 0.63,
      chords: [
        { bass: 43, walk: 46, notes: [58, 62, 65, 69] }, // Gm9
        { bass: 36, walk: 40, notes: [58, 62, 64, 69] }, // C13
        { bass: 39, walk: 43, notes: [55, 58, 62, 65] }, // Ebmaj9
        { bass: 38, walk: 42, notes: [54, 60, 63, 65] }, // D7#9
      ],
      scale: [67, 69, 70, 74, 77, 79, 81, 82],
      motif: [0, null, 2, 3, null, 4, 2, null, 5, null, 4, 3, 2, null, 1, null],
    },
    {
      // 04: 《牌面之下》 — 轻快微醺酒廊摇摆爵士
      name: "Velvet Poker",
      bpm: 86,
      swing: 0.64,
      chords: [
        { bass: 36, walk: 40, notes: [52, 55, 59, 62] }, // Cmaj9
        { bass: 45, walk: 43, notes: [55, 59, 61, 65] }, // A7b13
        { bass: 38, walk: 41, notes: [53, 57, 60, 64] }, // Dm9
        { bass: 43, walk: 38, notes: [53, 57, 59, 64] }, // G13
      ],
      scale: [64, 67, 69, 71, 72, 74, 76, 79],
      motif: [4, null, 5, 6, null, 4, 2, null, 3, 4, null, 5, null, 2, 1, null],
    },
    {
      // 05: Vespa 硬表面 PBR — 意式慵懒晚风清吧爵士
      name: "Mint Espresso",
      bpm: 80,
      swing: 0.59,
      chords: [
        { bass: 45, walk: 49, notes: [56, 61, 64, 68] }, // Amaj9
        { bass: 42, walk: 45, notes: [56, 61, 64, 69] }, // F#m9
        { bass: 35, walk: 38, notes: [57, 61, 62, 66] }, // Bm9
        { bass: 40, walk: 44, notes: [56, 61, 62, 66] }, // E13
      ],
      scale: [68, 69, 71, 73, 76, 78, 80, 81],
      motif: [3, null, 4, null, 5, 4, 3, null, 2, null, 1, 2, null, 4, null, 0],
    },
    {
      // 06: 风格化三渲二《大黄蜂》 — 深邃暗调蓝调小调爵士
      name: "Ember & Silk",
      bpm: 72,
      swing: 0.62,
      chords: [
        { bass: 40, walk: 43, notes: [55, 59, 62, 66] }, // Em9
        { bass: 45, walk: 43, notes: [55, 60, 64, 67] }, // Am9
        { bass: 35, walk: 39, notes: [57, 60, 63, 66] }, // B7b9
        { bass: 36, walk: 40, notes: [55, 59, 64, 66] }, // Cmaj7#11
      ],
      scale: [64, 66, 67, 71, 74, 76, 78, 79],
      motif: [5, null, 3, null, 4, 2, null, 1, 0, null, 3, 2, null, 1, null, null],
    },
    {
      // 07: 几何节点牡丹 — 舒缓诗意慢爵士
      name: "Driftwood Bloom",
      bpm: 70,
      swing: 0.60,
      chords: [
        { bass: 46, walk: 41, notes: [53, 57, 60, 62] }, // Bbmaj9
        { bass: 43, walk: 46, notes: [53, 58, 62, 65] }, // Gm9
        { bass: 36, walk: 39, notes: [55, 58, 62, 63] }, // Cm9
        { bass: 41, walk: 45, notes: [56, 58, 62, 65] }, // F13sus4
      ],
      scale: [62, 65, 67, 70, 72, 74, 77, 79],
      motif: [4, null, null, 5, 3, null, 2, null, 6, null, 4, 3, null, 2, 0, null],
    },
    {
      // 08: 1:1 写实宿舍 — 凌晨两点暖台灯慢板爵士
      name: "Desk Lamp 2 A.M.",
      bpm: 66,
      swing: 0.61,
      chords: [
        { bass: 44, walk: 48, notes: [55, 58, 60, 63] }, // Abmaj9
        { bass: 41, walk: 44, notes: [55, 56, 60, 63] }, // Fm9
        { bass: 46, walk: 41, notes: [56, 60, 61, 65] }, // Bbm9
        { bass: 39, walk: 43, notes: [55, 58, 61, 65] }, // Eb13
      ],
      scale: [63, 65, 67, 68, 72, 75, 77, 79],
      motif: [2, null, 4, null, 3, 1, null, 0, null, 5, 4, null, 2, null, 1, null],
    },
  ];

  // 程序生成柔和模拟软削波曲线（赋予黑胶与电子管温暖厚重感）
  function makeWarmSaturationCurve(amount = 14) {
    const n = 1024;
    const curve = new Float32Array(n);
    const k = amount;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  }

  // 程序生成深夜清吧实木房间卷积脉冲响应（1.35s 温暖低通衰减，零澡堂金属味）
  function createWarmBarReverbIR(ctx) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 1.35);
    const buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 2.75) * (1 - Math.exp(-i / (sr * 0.014)));
        const white = Math.random() * 2 - 1;
        // 单极低通模拟木质与绒布吸音
        lp = lp * 0.84 + white * 0.16;
        d[i] = lp * env * 0.65;
      }
    }
    return buf;
  }

  class JazzVinylAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.crackleGain = null;
      this.dryBus = null;
      this.reverbSend = null;
      this.tremoloGain = null;
      this.tremoloLfo = null;
      this.noiseBuf = null;
      this.crackleNode = null;

      this.unlocked = false;
      this.userMuted = false; // 记录用户是否主动点击过静音，绝不违背意愿强行开声
      this.muted = false;
      this.volume = 0.62;
      this.playing = false;
      this.needleOnDisc = false;
      this.trackIndex = 0;
      this.rpmRatio = 1.0;       // 1.0 (33⅓ RPM) 或 1.35 (45 RPM)
      this.targetRpmRatio = 1.0;

      // 实时追踪发声节点，用于 33/45 实时变调与停转刹车降调 Spin-down！
      this.activeVoices = new Set();

      // Web Audio 前瞻精准节拍调度器（Lookahead Scheduler，比 setInterval 准 10 倍，无卡顿抖动）
      this.schedulerTimer = null;
      this.nextStepTime = 0;
      this.stepIndex = 0; // 每小节 8 个八分音符（含 Swing 偏移），4 小节循环 = 32 步

      // 混合路线：真实 MP3 播放器（优先播放 9 首高质量精选纯音乐，零 CORS 兼容 file:// 与 GitHub Pages）
      this.mp3El = null;
      this.mp3Mode = false;
      this.currentAudioFile = null;
      this.spinDownTimer = null;
      this.fadeTimer = null;
      this.mp3BaseGain = 0.78;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
        return;
      }
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        const ctx = new Ctx();
        this.ctx = ctx;

        // 温暖母带总线：软削波 -> 模拟暖化低通(5.2kHz) -> 主音量
        const warmFilter = ctx.createBiquadFilter();
        warmFilter.type = "lowpass";
        warmFilter.frequency.value = 5200;
        warmFilter.Q.value = 0.65;

        const lowShelf = ctx.createBiquadFilter();
        lowShelf.type = "lowshelf";
        lowShelf.frequency.value = 180;
        lowShelf.gain.value = 2.6;

        const shaper = ctx.createWaveShaper();
        shaper.curve = makeWarmSaturationCurve(10);
        shaper.oversample = "2x";

        this.masterGain = ctx.createGain();
        this.masterGain.gain.value = 0.0001;

        this.musicGain = ctx.createGain();
        this.musicGain.gain.value = 0.0001;

        this.crackleGain = ctx.createGain();
        this.crackleGain.gain.value = 0.0001;

        // 干声 + 实木清吧混响并行总线
        this.dryBus = ctx.createGain();
        this.dryBus.gain.value = 0.88;

        const convolver = ctx.createConvolver();
        convolver.buffer = createWarmBarReverbIR(ctx);
        this.reverbSend = ctx.createGain();
        this.reverbSend.gain.value = 0.36;

        this.dryBus.connect(this.musicGain);
        this.reverbSend.connect(convolver);
        convolver.connect(this.musicGain);

        this.musicGain.connect(shaper);
        shaper.connect(lowShelf);
        lowShelf.connect(warmFilter);
        warmFilter.connect(this.masterGain);

        this.crackleGain.connect(this.masterGain);
        this.masterGain.connect(ctx.destination);

        // Rhodes 专属经典柔缓颤音总线 (Tremolo)
        this.tremoloGain = ctx.createGain();
        this.tremoloGain.gain.value = 0.92;
        this.tremoloLfo = ctx.createOscillator();
        const lfoDepth = ctx.createGain();
        this.tremoloLfo.frequency.value = 4.1;
        lfoDepth.gain.value = 0.075;
        this.tremoloLfo.connect(lfoDepth);
        lfoDepth.connect(this.tremoloGain.gain);
        this.tremoloLfo.start();
        this.tremoloGain.connect(this.dryBus);
        this.tremoloGain.connect(this.reverbSend);

        // 预生成扫刷鼓噪声缓冲与黑胶温暖炒豆底噪
        this.createNoiseAndCrackle();
      } catch {}
    }

    createNoiseAndCrackle() {
      const ctx = this.ctx;
      const sr = ctx.sampleRate;

      // 通用 1 秒白噪声缓冲（供扫刷鼓与擦片使用）
      const nb = ctx.createBuffer(1, sr, sr);
      const nd = nb.getChannelData(0);
      for (let i = 0; i < sr; i++) nd[i] = Math.random() * 2 - 1;
      this.noiseBuf = nb;

      // 4 秒温暖黑胶底噪与极细腻炒豆噼啪声（绝不刺耳！）
      const cb = ctx.createBuffer(2, sr * 4, sr);
      for (let c = 0; c < 2; c++) {
        const d = cb.getChannelData(c);
        let pink = 0;
        for (let i = 0; i < d.length; i++) {
          const w = Math.random() * 2 - 1;
          pink = pink * 0.96 + w * 0.04;
          const r = Math.random();
          const pop = r > 0.99965 ? (Math.random() * 2 - 1) * 0.34 : 0;
          const microDust = r > 0.997 ? (Math.random() * 2 - 1) * 0.045 : 0;
          d[i] = pink * 0.065 + microDust + pop;
        }
      }
      const src = ctx.createBufferSource();
      src.buffer = cb;
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1650;
      bp.Q.value = 0.65;

      src.connect(bp);
      bp.connect(this.crackleGain);
      src.start();
      this.crackleNode = src;
    }

    // ==================== 乐器声学合成器 ====================

    // 1. Fender Rhodes 暖电钢音符（基频温暖正弦 + 柔和金属音叉泛音 Tine + 真实衰减）
    playRhodesNote(midi, time, dur, vel = 0.22, isMelody = false) {
      const ctx = this.ctx;
      if (!ctx) return;

      // 轻微黑胶机械抖晃（Wow & Flutter ±3 cents），立刻拥有黑胶老唱片温度
      const wow = 1 + Math.sin(time * 2.1) * 0.0014;
      const freq = midiToHz(midi, this.rpmRatio * wow);

      const outGain = ctx.createGain();
      const peak = vel * (isMelody ? 0.22 : 0.14);
      outGain.gain.setValueAtTime(0.0001, time);
      outGain.gain.linearRampToValueAtTime(peak, time + 0.012);
      outGain.gain.exponentialRampToValueAtTime(peak * 0.42, time + Math.min(dur * 0.45, 0.55));
      outGain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      // 主体温暖正弦 + 微弱二次暖偶次谐波
      const osc1 = ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(freq, time);

      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(freq * 2, time);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(isMelody ? 0.14 : 0.09, time);
      g2.gain.exponentialRampToValueAtTime(0.001, time + 0.26);

      // 标志性 Rhodes 音叉清脆击键泛音（Tine bell transient）
      const tine = ctx.createOscillator();
      tine.type = "sine";
      tine.frequency.setValueAtTime(freq * 4, time);
      const tineGain = ctx.createGain();
      tineGain.gain.setValueAtTime(isMelody ? 0.075 : 0.038, time);
      tineGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(isMelody ? 2800 : 1850, time);
      lp.frequency.exponentialRampToValueAtTime(920, time + dur);

      osc1.connect(lp);
      osc2.connect(g2);
      g2.connect(lp);
      tine.connect(tineGain);
      tineGain.connect(lp);
      lp.connect(outGain);
      outGain.connect(this.tremoloGain);

      const voice = { oscs: [osc1, osc2, tine], baseMults: [1, 2, 4], midi };
      this.activeVoices.add(voice);

      osc1.start(time);
      osc2.start(time);
      tine.start(time);
      const stopT = time + dur + 0.06;
      osc1.stop(stopT);
      osc2.stop(stopT);
      tine.stop(stopT);
      osc1.onended = () => this.activeVoices.delete(voice);
    }

    // 2. 温暖木质拨弦立式贝斯（Upright Jazz Bass）
    playUprightBass(midi, time, dur, vel = 0.42) {
      const ctx = this.ctx;
      if (!ctx) return;

      const freq = midiToHz(midi, this.rpmRatio);
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      // 拨弦起始瞬间有极细微的弦张力回落（+1.2% → 0）
      osc.frequency.setValueAtTime(freq * 1.012, time);
      osc.frequency.exponentialRampToValueAtTime(freq, time + 0.045);

      const sub = ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(freq, time);

      const filt = ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.setValueAtTime(520, time);
      filt.frequency.exponentialRampToValueAtTime(195, time + Math.min(dur, 0.55));
      filt.Q.value = 1.1;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vel * 0.34, time + 0.016);
      g.gain.exponentialRampToValueAtTime(vel * 0.14, time + dur * 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      osc.connect(filt);
      sub.connect(filt);
      filt.connect(g);
      g.connect(this.dryBus);

      const voice = { oscs: [osc, sub], baseMults: [1, 1], midi };
      this.activeVoices.add(voice);

      osc.start(time);
      sub.start(time);
      const stopT = time + dur + 0.05;
      osc.stop(stopT);
      sub.stop(stopT);
      osc.onended = () => this.activeVoices.delete(voice);
    }

    // 3. 轻爵士扫刷鼓与叮叮擦（Brush Snare + Ride Cymbal + Soft Feathered Kick）
    playRide(time, accent = false) {
      const ctx = this.ctx;
      if (!ctx || !this.noiseBuf) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = (accent ? 6800 : 5900) * Math.sqrt(this.rpmRatio);
      bp.Q.value = 2.6;

      const g = ctx.createGain();
      const amp = accent ? 0.042 : 0.024;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(amp, time + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, time + (accent ? 0.22 : 0.11));

      src.connect(bp);
      bp.connect(g);
      g.connect(this.dryBus);
      g.connect(this.reverbSend);
      src.start(time);
      src.stop(time + 0.25);
    }

    playBrushSwish(time) {
      const ctx = this.ctx;
      if (!ctx || !this.noiseBuf) return;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2400 * Math.sqrt(this.rpmRatio), time);
      bp.frequency.linearRampToValueAtTime(3400 * Math.sqrt(this.rpmRatio), time + 0.14);
      bp.Q.value = 1.1;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.036, time + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.21);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.dryBus);
      g.connect(this.reverbSend);
      src.start(time);
      src.stop(time + 0.24);
    }

    playSoftKick(time) {
      const ctx = this.ctx;
      if (!ctx) return;
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(92 * this.rpmRatio, time);
      osc.frequency.exponentialRampToValueAtTime(44 * this.rpmRatio, time + 0.085);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(0.16, time + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.19);

      osc.connect(g);
      g.connect(this.dryBus);
      osc.start(time);
      osc.stop(time + 0.22);
    }

    // ==================== 前瞻爵士节拍调度循环 ====================
    scheduleStep(step, time) {
      const song = JAZZ_ALBUM[this.trackIndex % JAZZ_ALBUM.length];
      const bar = Math.floor(step / 8) % song.chords.length; // 0..3 小节
      const sub = step % 8; // 每小节 8 个八分音符（0,2,4,6 为正拍 1,2,3,4；1,3,5,7 为摇摆反拍）
      const beatDur = 60 / (song.bpm * this.rpmRatio);
      const chord = song.chords[bar];

      // A. 爵士柱式电钢伴奏（第 1 拍厚实柱式扫弦 + 第 3 拍反拍轻柔切分切点，极具爵士呼吸感！）
      if (sub === 0) {
        chord.notes.forEach((n, idx) => {
          this.playRhodesNote(n, time + idx * 0.028, beatDur * 2.75, 0.22 - idx * 0.015, false);
        });
      } else if (sub === 5) {
        // 轻柔切分回声和弦
        chord.notes.slice(1).forEach((n, idx) => {
          this.playRhodesNote(n, time + idx * 0.022, beatDur * 1.45, 0.125, false);
        });
      }

      // B. 立式爵士贝斯线（Two-feel + 过渡经过音，稳重温润）
      if (sub === 0) {
        this.playUprightBass(chord.bass, time, beatDur * 1.9, 0.44);
      } else if (sub === 4) {
        this.playUprightBass(chord.walk, time, beatDur * 1.45, 0.36);
      } else if (sub === 7 && bar % 2 === 1) {
        // 小节末半音/五度引导音滑入下一和弦根音
        const nextChord = song.chords[(bar + 1) % song.chords.length];
        this.playUprightBass(nextChord.bass + 1, time, beatDur * 0.6, 0.25);
      }

      // C. 轻爵士扫刷鼓（经典“叮—叮哒—叮—叮哒”Swing 律动）
      if (sub === 0 || sub === 4) {
        this.playRide(time, true);
      } else if (sub === 2 || sub === 6) {
        this.playRide(time, false);
        this.playBrushSwish(time); // 爵士 2、4 反拍鼓刷轻扫！
      } else if (sub === 3 || sub === 7) {
        this.playRide(time, false); // 摇摆 Skip Note！
      }
      if (sub === 0) {
        this.playSoftKick(time);
      }

      // D. 克制优雅的高音 Rhodes 即兴旋律（按乐曲主题乐句 + 偶发温柔八度呼应）
      const phraseIdx = (bar * 4 + Math.floor(sub / 2)) % song.motif.length;
      const isOnBeat = sub % 2 === 0;
      const isLateSync = sub === 3 || sub === 7;
      if (isOnBeat && song.motif[phraseIdx] !== null) {
        const deg = song.motif[phraseIdx];
        const note = song.scale[deg % song.scale.length];
        // 每两遍循环略微变化一次温柔装饰音，长听不腻
        const cycle = Math.floor(step / 32);
        const shift = cycle % 3 === 2 && deg === 3 ? 1 : 0;
        const melodyNote = song.scale[(deg + shift) % song.scale.length];
        this.playRhodesNote(melodyNote, time + 0.015, beatDur * 1.65, 0.24, true);
      } else if (isLateSync && (step % 16 === 7)) {
        // 偶尔轻落一个高音尾音点缀
        const graceNote = song.scale[(bar + 2) % song.scale.length];
        this.playRhodesNote(graceNote, time, beatDur * 0.95, 0.14, true);
      }
    }

    startScheduler() {
      if (!this.ctx || this.mp3Mode) return;
      clearInterval(this.schedulerTimer);
      this.nextStepTime = this.ctx.currentTime + 0.06;
      const lookahead = 0.14;
      this.schedulerTimer = setInterval(() => {
        if (!this.ctx || !this.playing || !this.needleOnDisc || this.mp3Mode) return;
        const song = JAZZ_ALBUM[this.trackIndex % JAZZ_ALBUM.length];
        while (this.nextStepTime < this.ctx.currentTime + lookahead) {
          this.scheduleStep(this.stepIndex, this.nextStepTime);
          // 真实 Swing 八分音符不对称步长（奇数步更长、偶数步更短）
          const beatDur = 60 / (song.bpm * this.rpmRatio);
          const isEven = this.stepIndex % 2 === 0;
          const stepDur = isEven ? beatDur * song.swing : beatDur * (1 - song.swing);
          this.nextStepTime += stepDur;
          this.stepIndex++;
        }
      }, 35);
    }

    stopScheduler() {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }

    // ==================== 真实 MP3 黑胶播放器（兼容本地 file:// 与 GitHub Pages） ====================
    setupCustomAudioFile(audioUrl) {
      this.stopCustomAudio();
      if (!audioUrl) {
        this.mp3Mode = false;
        this.currentAudioFile = null;
        return;
      }
      this.currentAudioFile = audioUrl;
      this.mp3Mode = true;
      try {
        const el = new Audio();
        el.preload = "auto";
        el.src = audioUrl;
        el.loop = true;
        // 注意：不设置 crossOrigin，确保本地 file:// 双击打开 100% 零 CORS 阻断！
        // 关闭变调补偿，让 33/45 RPM 切换时 MP3 也呈现真实黑胶变调加速效果！
        el.preservesPitch = false;
        el.mozPreservesPitch = false;
        el.webkitPreservesPitch = false;
        el.playbackRate = this.rpmRatio;
        el.volume = 0;
        el.onerror = () => {
          // 若某首文件缺失，自动静默回退到内置合成音轨，永不崩溃
          this.mp3Mode = false;
          this.mp3El = null;
          if (this.playing && this.needleOnDisc) this.startScheduler();
        };
        this.mp3El = el;
      } catch {
        this.mp3Mode = false;
      }
    }

    fadeMp3Volume(targetVol, durationMs = 550) {
      clearInterval(this.fadeTimer);
      const el = this.mp3El;
      if (!el) return;
      const startVol = el.volume;
      const clampedTarget = Math.max(0, Math.min(1, targetVol));
      if (durationMs <= 20) {
        el.volume = clampedTarget;
        return;
      }
      const steps = Math.max(4, Math.round(durationMs / 25));
      let cur = 0;
      this.fadeTimer = setInterval(() => {
        if (!this.mp3El || this.mp3El !== el) {
          clearInterval(this.fadeTimer);
          return;
        }
        cur++;
        const t = cur / steps;
        el.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * t));
        if (cur >= steps) clearInterval(this.fadeTimer);
      }, 25);
    }

    stopCustomAudio() {
      clearInterval(this.spinDownTimer);
      clearInterval(this.fadeTimer);
      if (this.mp3El) {
        try {
          this.mp3El.pause();
          this.mp3El.currentTime = 0;
        } catch {}
        this.mp3El = null;
      }
      this.mp3Mode = false;
    }

    // ==================== 黑胶物理声学控制 API ====================

    // 切换当前唱片曲目（装碟前准备）
    setTrack(index, audioFile = null) {
      this.trackIndex = index;
      this.stepIndex = 0;
      this.setupCustomAudioFile(audioFile);
    }

    // 33⅓ ↔ 45 RPM 真实物理变速变调（平滑过渡，不生硬咔哒！）
    setRpmMode(is45) {
      const nextRatio = is45 ? 45 / 33.3333 : 1.0;
      this.targetRpmRatio = nextRatio;
      const oldRatio = this.rpmRatio;
      this.rpmRatio = nextRatio;

      if (this.ctx && this.ctx.state === "running") {
        const now = this.ctx.currentTime;
        // 正在延音中的所有电钢与贝斯音符实时滑音变调！
        this.activeVoices.forEach((v) => {
          v.oscs.forEach((osc, i) => {
            try {
              const targetFreq = midiToHz(v.midi, nextRatio) * v.baseMults[i];
              osc.frequency.cancelScheduledValues(now);
              osc.frequency.setTargetAtTime(targetFreq, now, 0.08);
            } catch {}
          });
        });
      }

      if (this.mp3El) {
        try {
          this.mp3El.playbackRate = nextRatio;
        } catch {}
      }
      return oldRatio !== nextRatio;
    }

    // 真实黑胶刹车停转滑音（按 START/STOP 暂停或抬臂退片时调用！）
    triggerSpinDownStop() {
      this.playing = false;
      this.needleOnDisc = false;
      this.stopScheduler();
      clearInterval(this.spinDownTimer);

      if (this.ctx && this.ctx.state === "running") {
        const now = this.ctx.currentTime;
        // 当前尾音伴随转盘刹车柔和降调（约降至 0.62× 速度并淡出，极真实！）
        this.activeVoices.forEach((v) => {
          v.oscs.forEach((osc, i) => {
            try {
              const curFreq = midiToHz(v.midi, this.rpmRatio) * v.baseMults[i];
              osc.frequency.cancelScheduledValues(now);
              osc.frequency.setValueAtTime(curFreq, now);
              osc.frequency.exponentialRampToValueAtTime(Math.max(20, curFreq * 0.62), now + 0.34);
            } catch {}
          });
        });
        if (this.musicGain) {
          this.musicGain.gain.cancelScheduledValues(now);
          this.musicGain.gain.setTargetAtTime(0.0001, now, 0.09);
        }
        if (this.crackleGain) {
          this.crackleGain.gain.cancelScheduledValues(now);
          this.crackleGain.gain.setTargetAtTime(0.0001, now, 0.06);
        }
      }

      if (this.mp3El) {
        const el = this.mp3El;
        clearInterval(this.fadeTimer);
        let rate = el.playbackRate || this.rpmRatio;
        const startVol = el.volume;
        let step = 0;
        const totalSteps = 11;
        this.spinDownTimer = setInterval(() => {
          step++;
          const u = step / totalSteps;
          rate = Math.max(0.38, (this.rpmRatio || 1) * (1 - u * 0.62));
          try {
            el.playbackRate = rate;
            el.volume = Math.max(0, startVol * (1 - u));
          } catch {}
          if (step >= totalSteps) {
            clearInterval(this.spinDownTimer);
            try {
              el.pause();
              el.volume = 0;
              el.playbackRate = this.rpmRatio;
            } catch {}
          }
        }, 32);
      }
    }

    // 唱针落入黑胶沟槽，音乐温柔淡入开播！
    startNeedlePlayback(fadeSeconds = 0.55) {
      this.playing = true;
      this.needleOnDisc = true;
      if (!this.unlocked) return; // 等用户首次交互解锁后会自动无缝接续

      this.init();
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      clearInterval(this.spinDownTimer);

      if (this.mp3Mode && this.mp3El) {
        this.stopScheduler();
        try {
          this.mp3El.preservesPitch = false;
          this.mp3El.mozPreservesPitch = false;
          this.mp3El.webkitPreservesPitch = false;
          this.mp3El.playbackRate = this.rpmRatio;
          const targetVol = this.muted ? 0 : this.volume * this.mp3BaseGain;
          if (this.mp3El.paused) this.mp3El.volume = 0;
          const p = this.mp3El.play();
          if (p && p.catch) {
            p.catch(() => {
              this.mp3Mode = false;
              this.startScheduler();
            });
          }
          this.fadeMp3Volume(targetVol, Math.round(fadeSeconds * 1000));
        } catch {
          this.mp3Mode = false;
          this.startScheduler();
        }
      } else {
        this.startScheduler();
      }

      this.syncGain(fadeSeconds);
    }

    setPlaying(on, withSpinDown = true) {
      if (on) {
        this.startNeedlePlayback(0.45);
      } else if (withSpinDown) {
        this.triggerSpinDownStop();
      } else {
        this.playing = false;
        this.needleOnDisc = false;
        this.stopScheduler();
        if (this.mp3El) {
          try { this.mp3El.pause(); } catch {}
        }
        this.syncGain(0.12);
      }
    }

    unlockFromGesture() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      this.unlocked = true;
      this.init();
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      const btn = document.querySelector("#soundBtn");
      if (btn) btn.classList.remove("needs-unlock");

      // 如果唱针已经在黑胶盘面上且用户未主动静音，则极其温柔地淡入爵士乐！
      if (this.playing && this.needleOnDisc && !this.userMuted) {
        this.startNeedlePlayback(0.85);
      }
    }

    setMuted(m, byUser = true) {
      this.muted = m;
      if (byUser) this.userMuted = m;
      const btn = document.querySelector("#soundBtn");
      if (btn) {
        btn.classList.toggle("muted", m);
        btn.classList.remove("needs-unlock");
      }
      this.syncGain(0.14);
      if (this.mp3El) {
        this.fadeMp3Volume(m ? 0 : this.volume * this.mp3BaseGain, 180);
      }
    }

    cycleVolume() {
      this.volume = this.volume >= 0.92 ? 0.25 : +(this.volume + 0.25).toFixed(2);
      if (this.muted) this.setMuted(false, true);
      this.syncGain(0.12);
      if (this.mp3El) {
        this.fadeMp3Volume(this.volume * this.mp3BaseGain, 160);
      }
      this.click(420 + this.volume * 240);
      return this.volume;
    }

    syncGain(timeConst = 0.18) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const masterTarget = this.muted ? 0.0001 : this.volume * 0.78;
      this.masterGain.gain.setTargetAtTime(masterTarget, now, timeConst);

      const on = this.playing && this.needleOnDisc && !this.muted;
      if (this.musicGain) {
        this.musicGain.gain.setTargetAtTime(on && !this.mp3Mode ? 0.95 : 0.0001, now, timeConst);
      }
      if (this.crackleGain) {
        // 真实纯音乐 MP3 播放时只叠加极细腻克制的丝绒黑胶微噪（0.14），保留高保真干净听感！
        const crackleLevel = this.mp3Mode ? 0.14 : 0.28;
        this.crackleGain.gain.setTargetAtTime(on ? crackleLevel : 0.0001, now, Math.min(0.25, timeConst));
      }
    }

    // ==================== 机械物理微音效（极克制、高质感） ====================
    click(freq = 540) {
      if (this.muted || !this.unlocked) return;
      this.init();
      if (!this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.52, now + 0.038);
      g.gain.setValueAtTime(0.055 * this.volume, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.055);
    }

    // 黑胶套轴落上橡胶垫时的扎实低频胡桃木箱共鸣声
    playDiscDrop() {
      if (this.muted || !this.unlocked) return;
      this.init();
      if (!this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
      g.gain.setValueAtTime(0.18 * this.volume, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }

    // 唱针轻触黑胶外圈导音槽瞬间的经典温暖“滋—啪”微响
    playNeedleTouch() {
      if (this.muted || !this.unlocked) return;
      this.init();
      if (!this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 0.11);
      const buf = this.ctx.createBuffer(1, len, sr);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.exp(-i / (sr * 0.026));
        const tick = i > sr * 0.018 && i < sr * 0.022 ? 0.65 : 0;
        ch[i] = ((Math.random() * 2 - 1) * 0.42 + tick) * env;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.value = 1220;
      filt.Q.value = 1.1;
      const g = this.ctx.createGain();
      g.gain.value = 0.24 * this.volume;
      src.connect(filt);
      filt.connect(g);
      g.connect(this.ctx.destination);
      src.start(now);
    }
  }

  window.JAZZ_ALBUM = JAZZ_ALBUM;
  window.JazzVinylAudio = new JazzVinylAudioEngine();
})();
