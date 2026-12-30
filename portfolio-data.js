/**
 * ============================================================
 *  EACH RECORDS · 易趣（Each）3D 卧式黑胶唱片机作品集数据
 *  共 9 张唱片：01/09 About 原始黑胶 + 02/09 ~ 09/09 共 8 张作品彩胶
 *  自定义音乐：将 MP3 放入 ./assets/audio/ 并在对应唱片填写 audioFile 路径即可自动接管
 * ============================================================
 */

window.VINYL_PORTFOLIO = {
  profile: {
    brand: "each",
    nameCn: "易趣",
    nameEn: "Each",
    tagline: "Welcome to each's portfolio 2026",
    focus: "FOCUS ON Technical Art / Real-time Rendering / Tooling / 3D",
    school: "北京科技大学（211 / 双一流）· 环境工程 2028 届本科",
    availability: "可灵活协调课表，保证每周出勤 5 天、稳定实习 6 个月以上（北京 / 深圳均可）",
    email: "3574610388@qq.com",
    phone: "177-7315-0852",
    bilibiliHome: "https://space.bilibili.com/3493142491826888",
    githubHome: "https://github.com/eason7467-sys",
    resumeUrl: "./assets/易趣_实习简历.pdf",
    pillars: [
      {
        title: "Real-time Rendering",
        desc: "UE 5.8 / 5.5 单母材质架构、HLSL / .ush、高度场视差折射与双法线水坑、正交深度遮雨、Niagara 碰撞落点涟漪、MPC/MID 天气总控及 PF_G8 脏矩形 8.2× 绘制优化。",
      },
      {
        title: "DCC–UE Pipeline & Tools",
        desc: "Blender / UE5 Python 双端自动化桥接（B2UE Bridge 3.1.2）、手性坐标转换、名称无关结构复用、防发黑 ORM 分步烘焙、UE C++ 编辑器插件与 15 项纯 Python 单元测试 + CI。",
      },
      {
        title: "Desktop App & 3D Art",
        desc: "独立设计开发 Windows 桌面应用「随课 StudyLeaf 4.0」（.NET 4.x + WebView2 仅 1.2 MB、多屏异构 DPI 截图与 64 切片黑洞吸入）；兼具硬表面 PBR、三渲二 NPR、Geometry Nodes 与 Cycles 写实布光功底。",
      },
      {
        title: "Cross-Discipline Delivery",
        desc: "48h 知乎黑客松《牌面之下》高压赛程落地模块化 3D 关卡与 4 名角色多状态动画规范导出及引擎状态机联调，兼顾技术规范与快速交付。",
      },
    ],
    toolkit: [
      "UE 5.8 / 5.5",
      "HLSL / .ush",
      "Niagara",
      "Blender Python",
      "UE5 Python",
      "UE C++",
      "C# / WebView2",
      "Blender / Geometry Nodes",
      "Substance 3D Painter",
      "NPR / Cel Shading",
      "GitHub Actions CI",
      "Photoshop",
    ],
    hobbies: [
      {
        title: "模型绘制与涂装旧化",
        desc: "长期亲手拼装并涂装实体模型，习惯细微观察真实漆面反射、金属氧化、边角磨损与色彩冷暖层次，直接反哺三维 PBR 与风格化材质直觉。",
      },
      {
        title: "吉他",
        desc: "保持细腻的节奏感、艺术氛围感知力，以及反复打磨一个细节直到顺眼的耐心定力。",
      },
      {
        title: "足球",
        desc: "场上的跑位配合与对抗节奏带来充沛精力、团队默契与高压项目下的稳定心态。",
      },
    ],
    fpsGames: [
      { name: "三角洲行动", hours: "~2000h", pct: 100 },
      { name: "THE FINALS 终极角逐", hours: "1000h+ · 红宝石", pct: 55 },
      { name: "无畏契约", hours: "700h+", pct: 40 },
      { name: "Apex 英雄", hours: "400h", pct: 25 },
      { name: "PUBG", hours: "200h", pct: 14 },
    ],
  },

  // 唱片架完整序列（索引 0 为 About 经典黑胶，索引 1~8 为 8 个作品彩胶）
  records: [
    {
      id: "about-vinyl",
      type: "about",
      indexLabel: "01 / 09",
      recordTitle: "About · Each",
      subtitle: "Technical Artist · 2026 Portfolio",
      audioFile: "./assets/audio/track_00.mp3", // Apero Hour — 清吧手风琴与轻摇摆纯音乐
      accentColor: "#c84b31",
      secondaryColor: "#2d6a4f",
    },
    {
      id: "rainy-weather",
      type: "project",
      projectNo: "01",
      audioFile: "./assets/audio/track_01.mp3", // Continue Life — 唯美钢琴与暖弦乐（雨天系统）
      indexLabel: "02 / 09",
      recordTitle: "Project 01",
      shortName: "UE 5.8 写实雨天系统",
      title: "UE 5.8 写实雨天与动态湿润系统",
      subtitle: "Rainy Weather System · Real-time Rendering",
      role: "个人主导 · 材质渲染 / HLSL / Niagara / C++ & Python",
      year: "2026",
      accentColor: "#3a7d6c",
      secondaryColor: "#142623",
      tags: ["UE 5.8", "HLSL / .ush", "双法线水坑", "Niagara 碰撞", "PF_G8", "8.2× 提速"],
      summary:
        "面向开放漫游场景的完整实时动态降雨与湿润渲染系统：在不修改原资产网格、不叠加额外水面平面的约束下，于单个 Default Lit 母材质内实现高度场视差折射、双法线水坑、正交深度逐像素遮雨与真实落点涟漪。",
      story: {
        idea: "传统雨天方案往往需要给地面额外铺设一层半透明水面网格，既增加 DrawCall，又难以跟起伏青石板与各种材质做自然衔接。我希望从零做一套“零额外水面网格、且物理过渡可信”的单母材质动态雨湿架构。",
        build: "在 Default Lit 母材质内结合 HLSL 线性高度场采样与视差水深 UV 偏移，将水底折射偏移的原法线与顶层水平/涟漪法线分层混合；利用正交深度捕获图集做逐像素屋檐遮雨，并为半透明玻璃/雨棚定制“仅捕获可见”深度代理防漏雨；同时通过 Niagara 雨滴碰撞回调写入定长 RippleBatch 图集，实现落点、解析涟漪与小水花一一对应，并修复停雨渐弱期在途雨滴反馈丢失问题。",
        result: "通过全局 MPC + 局部 MID 统一驱动渐湿、积水、停雨渐干全生命周期，并落地 6 款配套 UE 编辑器插件。UV 水坑遮罩采用单通道 PF_G8 线性格式（省 75% 显存），并对 2048 笔刷实施局部脏矩形重绘优化，将 CPU 单笔耗时从 42.9ms 压至 5.25ms（连笔 86.3ms → 10.4ms，提速约 8.2×）。",
      },
      metrics: [
        { val: "0 额外", lbl: "水面网格 / DrawCall" },
        { val: "8.2×", lbl: "2048 笔刷 CPU 提速" },
        { val: "6 款", lbl: "配套 UE 编辑器插件" },
      ],
      gallery: [
        { src: "./assets/cover_rain.jpg", caption: "单母材质双法线水坑 · 青石板漫游实机画面" },
        { src: "./assets/rain_bd_shelter.jpg", caption: "正交深度图集 · 逐像素屋檐干燥与积水分界（1024/2048 分档）" },
        { src: "./assets/rain_bd_roam.jpg", caption: "第三人称连续漫游 · Niagara 真实落点解析涟漪与水花" },
      ],
      links: [
        { label: "观看 B 站 3:53 实机演示", url: "https://www.bilibili.com/video/BV1FaUKzxEXA", primary: true },
      ],
    },
    {
      id: "studyleaf",
      type: "project",
      projectNo: "02",
      audioFile: "./assets/audio/track_02.mp3", // Chill Wave — 现代书房 Lo-Fi 节奏纯音（随课 4.0）
      indexLabel: "03 / 09",
      recordTitle: "Project 02",
      shortName: "随课 StudyLeaf 4.0",
      title: "随课 StudyLeaf 4.0 · AI 学习笔记工作台",
      subtitle: "Windows Desktop App · WebView2 + .NET 4.x",
      role: "独立产品设计 & 全栈开发 · C# / WinForms / WebView2 / 前端动效",
      year: "2026",
      accentColor: "#6c72ff",
      secondaryColor: "#141628",
      tags: ["Windows 桌面", "C# / WebView2", "多屏异构 DPI", "64 切片黑洞动效", "离线 KaTeX", "MIT 开源"],
      summary:
        "轻量、优雅、面向 Windows 的 AI 学习笔记与复习工作台。仅 1.2 MB 体积、零大型运行时依赖，融合桌面悬浮球无感采图、64 切片黑洞曲面吸入动效、视觉模型公式还原与离线 KaTeX 数学排版。",
      story: {
        idea: "听网课、刷图形学/专业课视频时，频繁切窗口截图、贴进笔记软件再手敲 LaTeX 公式非常打断心流。我希望做一个“只占桌面一颗悬浮球、随手一框一拖就能把板书公式变成结构化讲义”的极致轻量化桌面工具。",
        build: "底层基于 Windows 原生 .NET Framework 4.x + WebView2 宿主桥接（无需 VS 或 Node 即可 3 秒构建），手写多屏异构 DPI 截图引擎（原生适配 125% + 250% 混搭屏幕）与无边框待收浮卡；拖向桌面悬浮球时触发 64 切片曲面漏斗黑洞吸入动效；在线调用视觉模型直出公式，离线静默降级 Windows 原生 OCR，内置完整离线 KaTeX 排版、左侧刻度定位幅条、拖拽排序与一键自测。",
        result: "完整迭代至 v4.0.0 并在 GitHub 以 MIT 协议开源发布单文件安装程序（仅 ~1.2 MB），全部笔记原图与录音本地持久化存储、API 密钥经 Windows DPAPI 加密保护，兼顾审美细节、交互手感与工程可靠性。",
      },
      metrics: [
        { val: "1.2 MB", lbl: "单文件安装包体积" },
        { val: "64 切片", lbl: "曲面黑洞吸入特效" },
        { val: "MIT", lbl: "GitHub 开源发布" },
      ],
      gallery: [
        { src: "./assets/studyleaf_cg_postcard.jpg", caption: "随课开机 CG 视觉 · 白蓝氰版手绘明信片美学" },
        { src: "./assets/studyleaf_dark.png", caption: "Linear 质感深色复习工作台 × 离线 KaTeX 数学公式排版" },
        { src: "./assets/studyleaf_light.png", caption: "Craft 暖纸浅色主题 · 自由缩放字号与画幅" },
        { src: "./assets/studyleaf_vortex.png", caption: "极简待收浮卡拖入桌面悬浮球 · 64 切片黑洞吸入三连帧" },
        { src: "./assets/studyleaf_outline.png", caption: "左侧极简刻度定位幅条 · 悬停目录与滚轮逐格跳转" },
        { src: "./assets/studyleaf_pending.png", caption: "全局 Ctrl+Alt+S 多屏异构 DPI 框选截图待收浮卡" },
      ],
      links: [
        { label: "访问 GitHub 开源仓库", url: "https://github.com/eason7467-sys/StudyLeaf", primary: true },
        { label: "下载 v4.0.0 安装包", url: "https://github.com/eason7467-sys/StudyLeaf/releases/latest" },
      ],
    },
    {
      id: "b2ue-bridge",
      type: "project",
      projectNo: "03",
      audioFile: "./assets/audio/track_03.mp3", // Chill — 极简科技感 Downtempo 电子纯音（B2UE Bridge）
      indexLabel: "04 / 09",
      recordTitle: "Project 03",
      shortName: "B2UE Bridge 3.1.2",
      title: "B2UE Bridge 3.1.2 & ChildActor 刷新工具",
      subtitle: "Blender–UE5 Asset Pipeline · Python & UE C++",
      role: "个人主导 · 双端管线架构 / UE C++ 编辑器插件 / CI 回归测试",
      year: "2026",
      accentColor: "#c8a464",
      secondaryColor: "#141822",
      tags: ["Blender Python", "UE5 Python", "UE C++", "嵌套 ChildActor", "ORM 烘焙", "15 项单测"],
      summary:
        "针对美术资产从 Blender 导入 UE5 时的坐标错位、层级丢失、资产冗余与复杂节点材质重写痛点，迭代至 v3.1.2 的自动化双端桥接管线与配套 C++ 关卡刷新插件。",
      story: {
        idea: "大型模块化室内/关卡场景在 Blender 搭好后直接导 FBX 进 UE5，经常出现局部原点漂移、同名重复资产翻倍爆炸、复杂程序化材质失效或浅色金属烘焙发黑等工程痛点。",
        build: "设计 Manifest Schema 0.5.0 协议打通双端：Blender 端自动预检缩放/UV/UCX 碰撞体，按几何与材质槽特征生成名称无关的结构签名自动折叠复用组，并三级分流材质（纯色常数 / 直连贴图 / 低卡顿 ORM 分步烘焙，解耦金属漫反射解决发黑）；UE 端按 BP_ 依赖图拓扑排序组装多级 ChildActor 蓝图并拦截环路；配套 C++ 插件 ChildActorRefreshTools 解决关卡嵌套实例刷新滞后，支持单次 Ctrl+Z 事务撤销。",
        result: "将核心规则层（manifest.py / rules.py）完全解耦于引擎 API，编写 15 项纯 Python 单元测试、UE C++ Automation Tests 并接入 GitHub Actions CI 持续回归验证，已在 GitHub 完整开源。",
      },
      metrics: [
        { val: "v3.1.2", lbl: "持续工程迭代版本" },
        { val: "15 项", lbl: "纯 Python 单元测试 + CI" },
        { val: "C++", lbl: "SafeRefresh / ForceRebuild" },
      ],
      gallery: [
        { src: "./assets/cover_b2ue.svg", caption: "B2UE Bridge 3.1.2 端到端双端自动化资产管线架构图" },
      ],
      links: [
        { label: "查看 GitHub 源码与架构文档", url: "https://github.com/eason7467-sys/B2UE-Bridge", primary: true },
      ],
    },
    {
      id: "paimian",
      type: "project",
      projectNo: "04",
      audioFile: "./assets/audio/track_04.mp3", // BossaBossa — 明快俏皮拉丁木吉他与钢琴（牌面之下）
      indexLabel: "05 / 09",
      recordTitle: "Project 04",
      shortName: "《牌面之下》48h 黑客松",
      title: "《牌面之下》— 48h 黑客松实机交付",
      subtitle: "Beneath The Cards · 3D Level & Character Animation",
      role: "3D 主关卡场景搭建 / 4 角色多状态动画规范导出与引擎联调",
      year: "2026",
      accentColor: "#e27d60",
      secondaryColor: "#1b1d2b",
      tags: ["48h 黑客松", "3D 关卡", "4 角色多状态动画", "状态机联调", "Blender"],
      summary:
        "在 48 小时知乎黑客松限时高压赛程中与程序深度协作交付的完整可玩 3D 游戏原型，负责模块化主大厅关卡搭建及 4 名原创角色的多状态动画导出与引擎联调。",
      story: {
        idea: "48 小时极限开发最致命的不是美术精度不够，而是美术导出规范与程序状态机对不上导致联调卡死。我们在立项第一小时就先对齐了世界比例、局部原点和命名协议。",
        build: "在 Blender 内快速完成主大厅模块化空间、机关门可动结构与 4 名原创角色（刘看山、北极熊、海燕小姐、路鹅甲）的待机、移动、交互、淘汰多状态动画，按统一骨骼与坐标规范导出并协助程序跑通状态机切换。",
        result: "在 48 小时截止前成功交付完整可玩版本并录制 16 分钟全流程实机演示，积累了高压跨职能协作与美术资产快速落地的实战经验。",
      },
      metrics: [
        { val: "48h", lbl: "限时完整可玩交付" },
        { val: "4 角色", lbl: "待机/移动/交互/淘汰动画" },
        { val: "16 min", lbl: "完整实机演示录像" },
      ],
      gallery: [
        { src: "./assets/cover_paimian.jpg", caption: "《牌面之下（Beneath The Cards）》官方主视觉海报" },
        { src: "./assets/paimian_gameplay.jpg", caption: "主大厅 3D 模块化场景与 4 名角色实机运行画面" },
      ],
      links: [
        { label: "观看 B 站 16 分钟完整实机", url: "https://www.bilibili.com/video/BV1Y5y6zcEE2", primary: true },
      ],
    },
    {
      id: "vespa",
      type: "project",
      projectNo: "05",
      audioFile: "./assets/audio/track_05.mp3", // Bossa Antigua — 意式慵懒晚风复古纯音（Vespa PBR）
      indexLabel: "06 / 09",
      recordTitle: "Project 05",
      shortName: "Vespa 硬表面 PBR",
      title: "Vespa 复古小摩托 · 硬表面建模与 PBR",
      subtitle: "Hard-Surface Modeling · Blender & Substance 3D Painter",
      role: "独立建模 / 卡线拓扑 / UV 拆分 / SP 6 通道 PBR 绘制",
      year: "2026",
      accentColor: "#78b89f",
      secondaryColor: "#1a2422",
      tags: ["硬表面建模", "65 精密部件", "68w 高模", "卡线拓扑", "SP 6 通道 PBR"],
      summary:
        "完整走通工业级硬表面资产生产流程：在 Blender 中独立完成 65 个精密部件曲面卡线与整洁 UV 拆分（高模 68w 面），并在 Substance 3D Painter 分部件绘制 6 通道 PBR 贴图。",
      story: {
        idea: "作为偏渲染与材质的 TA，扎实理解工业级硬表面布线、倒角高光过渡与真实 PBR 贴图制作，才能在引擎里准确判断资产问题并写出贴合美术直觉的材质球。",
        build: "拆解复古 Vespa 踏板车的车壳流线、前叉减震弹簧、镀铬轮毂、散热格栅、灯罩仪表盘与防滑脚垫等 65 个零件，严格把控倒角卡线光影与 UV 利用率；随后在 SP 中输出 BaseColor / Normal / Metallic / Roughness / Height / Emissive 全套贴图。",
        result: "精准拉开薄荷绿烤漆、高光镀铬金属、哑光磨砂橡胶与半透明灯罩之间的粗糙度与金属度层次，在特写镜头下仍具备经得起推敲的结构与材质细节。",
      },
      metrics: [
        { val: "65 件", lbl: "独立精密零部件" },
        { val: "68w", lbl: "高模卡线拓扑面数" },
        { val: "6 通道", lbl: "SP 全套 PBR 贴图" },
      ],
      gallery: [
        { src: "./assets/cover_vespa.jpg", caption: "Vespa 整车曲面造型与薄荷绿金属烤漆质感" },
        { src: "./assets/vespa_wheel_detail.jpg", caption: "前轮镀铬轮毂、轮胎纹路与红色减震弹簧结构特写" },
      ],
      links: [
        { label: "观看 B 站旋转展示视频", url: "https://www.bilibili.com/video/BV1sVyrzDEHL", primary: true },
      ],
    },
    {
      id: "npr",
      type: "project",
      projectNo: "06",
      audioFile: "./assets/audio/track_06.mp3", // Atlantean Twilight — 空灵孤傲钢琴与弦乐（大黄蜂三渲二）
      indexLabel: "07 / 09",
      recordTitle: "Project 06",
      shortName: "风格化三渲二 NPR",
      title: "风格化三渲二（大黄蜂 / 化石 / 油画材质）",
      subtitle: "Stylized NPR · Cel Shading & Painterly LookDev",
      role: "独立造型建模 / 三渲二着色节点 / 程序化油画笔触材质",
      year: "2026",
      accentColor: "#c93b3b",
      secondaryColor: "#241313",
      tags: ["三渲二 NPR", "Cel Shading", "轮廓描边", "油画笔触材质", "LookDev"],
      summary:
        "聚焦非真实感渲染（NPR）的系列探索：涵盖《空洞骑士》大黄蜂 21:9 宽银幕三渲二、生物骸骨化石微景观以及 Blender 程序化厚涂油画笔触着色材质。",
      story: {
        idea: "风格化项目对 TA 审美与数学抽象的要求丝毫不亚于写实渲染——如何在保持三维空间立体感的同时，精准控制剪影辨识度、明暗色阶与二维绘画笔触，是本次系列作品的核心命题。",
        build: "独立完成大黄蜂与生物骸骨化石微景观建模，在 Blender 搭建可控明暗交界线、边缘轮廓光与手绘感描边着色器；进一步通过节点扰动法线与色阶量化，制作出明快浓郁的二维厚涂油画笔触材质。",
        result: "输出 21:9 电影感大黄蜂动态成片、骸骨化石三渲二微场景与油画风格化着色研究，沉淀面向风格化游戏 LookDev 的着色器设计与色彩控制经验。",
      },
      metrics: [
        { val: "21:9", lbl: "宽银幕风格化构图" },
        { val: "3 套", lbl: "Cel / 描边 / 油画着色" },
        { val: "NPR", lbl: "完整风格化 LookDev" },
      ],
      gallery: [
        { src: "./assets/cover_hornet.jpg", caption: "《空洞骑士》大黄蜂 21:9 三渲二成片与色散丝线光效" },
        { src: "./assets/fossil_npr.jpg", caption: "生物骸骨化石三渲二微景观与手绘感轮廓描边" },
        { src: "./assets/oil_painting_npr.jpg", caption: "Blender 程序化油画笔触风格化着色材质展示" },
      ],
      links: [
        { label: "观看大黄蜂三渲二视频", url: "https://www.bilibili.com/video/BV1sGyrzHE2u", primary: true },
        { label: "观看骸骨化石微场景", url: "https://www.bilibili.com/video/BV1PVyrzDEUW" },
      ],
    },
    {
      id: "peony",
      type: "project",
      projectNo: "07",
      audioFile: "./assets/audio/track_07.mp3", // Evening Fall (Harp) — 清雅脱俗空灵竖琴独奏（枯木牡丹）
      indexLabel: "08 / 09",
      recordTitle: "Project 07",
      shortName: "枯木芍药花 · 几何节点",
      title: "Geometry Nodes · 枯木生花程序化绽放",
      subtitle: "Procedural Generation (PCG) · Blender Geometry Nodes",
      role: "独立程序化节点架构 / 向量与数学曲线动画驱动",
      year: "2026",
      accentColor: "#d98ca4",
      secondaryColor: "#251c20",
      tags: ["Geometry Nodes", "黄金角阵列", "向量与坐标变换", "PCG 程序化"],
      summary:
        "运用 Blender Geometry Nodes 基于向量、坐标变换与黄金角旋转阵列，参数化构建内外层花瓣、弯曲弧度与花蕊展开动画，无需逐片手 K 即可丝滑驱动从花苞到盛开。",
      story: {
        idea: "自然植物的多层花瓣排布极难手工逐片调整和 K 帧，而用数学与程序化节点抽象后，只需要暴露少数参数即可生成无限形态并实时控制生长绽放。",
        build: "基于黄金角（137.5°）构建花瓣螺旋排布，用插值曲线分别控制外层花萼、中层舒展瓣与内层紧抱花心的弯曲弧度与法线朝向，并联动花蕊与枯木附着点坐标。",
        result: "实现一条进度曲线驱动整朵芍药花从含苞到盛开的自然动态绽放，打通面向游戏场景程序化生成（PCG）的向量数学与节点抽象思维。",
      },
      metrics: [
        { val: "137.5°", lbl: "黄金角螺旋阵列排布" },
        { val: "100%", lbl: "非破坏性节点参数驱动" },
        { val: "PCG", lbl: "可复用程序化资产思维" },
      ],
      gallery: [
        { src: "./assets/peony_bloom.jpg", caption: "枯木芍药花 · 几何节点程序化盛开效果" },
        { src: "./assets/peony_stage1.jpg", caption: "参数化生长阶段与枯木底座结构细节" },
      ],
      links: [
        { label: "观看 B 站程序化开花视频", url: "https://www.bilibili.com/video/BV1PVyrzDEdf", primary: true },
      ],
    },
    {
      id: "dorm",
      type: "project",
      projectNo: "08",
      audioFile: "./assets/audio/track_08.mp3", // Angel Share — 深夜治愈原声木吉他指弹（1:1 写实寝室）
      indexLabel: "09 / 09",
      recordTitle: "Project 08",
      shortName: "1:1 写实寝室场景",
      title: "1:1 写实寝室室内场景 · Cycles 氛围布光",
      subtitle: "Realistic Environment · Lighting & PBR Material Study",
      role: "独立室内场景建模 / 生活化 PBR 材质 / 冷暖氛围布光与漫游",
      year: "2026",
      accentColor: "#d69454",
      secondaryColor: "#211b16",
      tags: ["写实室内", "Cycles 布光", "冷暖光对比", "PBR 磨损", "场景构图"],
      summary:
        "以真实大学寝室为蓝本 1:1 搭建的高密度生活化写实环境：覆盖木吉他、机械键盘、数位板、织物床帘褶皱与铁架掉漆磨损等道具，精细把控台灯暖主光与屏幕冷补光的氛围层次。",
      story: {
        idea: "越是日常熟悉的空间，一点点比例、材质粗糙度或光照衰减不自然就会立刻“一眼假”。通过 1:1 复刻自己每天生活的寝室，逼迫自己把观察力落到每一个微小细节。",
        build: "独立搭建空间结构与数十件高频生活道具，重点调校木吉他漆面、塑料饮品瓶折射、床帘柔光织物与床架边缘掉漆磨损的粗糙度差异，并以台灯暖光、笔记本屏幕冷光与环境漫反射拉开层次。",
        result: "完成多镜头 Cycles 室内漫游成片，锻炼了扎实的环境构图、光源调度与写实 PBR 材质粗糙度控制力。",
      },
      metrics: [
        { val: "1:1", lbl: "真实空间比例还原" },
        { val: "Cycles", lbl: "冷暖双色温氛围布光" },
        { val: "多材质", lbl: "木/漆/织物/塑料粗糙度" },
      ],
      gallery: [
        { src: "./assets/cover_dorm.jpg", caption: "1:1 写实寝室书桌全景 · 台灯暖光与屏幕冷光氛围层次" },
        { src: "./assets/dorm_angle2.jpg", caption: "生活道具特写 · 木吉他、键鼠桌面与铁架材质细节" },
      ],
      links: [
        { label: "观看 B 站室内漫游视频", url: "https://www.bilibili.com/video/BV1q6DFBXETc", primary: true },
      ],
    },
  ],
};
