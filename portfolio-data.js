/**
 * ============================================================
 *  易趣（YI QU）个人作品集网站 · 全站数据配置中心
 * ============================================================
 *  【傻瓜式修改指南】
 *  1. 填 B 站视频：把对应项目的 bilibiliBvid 改成你的 BV 号（例如 "BV1xx411c7mD"），
 *     网站会自动渲染高清 B 站内嵌播放器；若想用本地/图床 mp4，填 videoMp4 字段即可。
 *  2. 换封面图 / 加拆解图：把截图放到 assets/ 文件夹里，改 coverImage 或 breakdown 数组。
 *  3. 加源码或策划案链接：在 links 数组里把 url 改成你的 GitHub / 飞书 / PDF 链接。
 * ============================================================
 */

window.PORTFOLIO_CONFIG = {
  profile: {
    nameCn: "易趣",
    nameEn: "YI QU",
    roleBadge: "Technical Artist & Game Designer Intern",
    headline: "用技术美术打通渲染管线，以玩家视角构建玩法闭环。",
    subheadline:
      "北京科技大学（211/双一流）2028 届本科 · 可实习 3 个月。聚焦 UE5 材质渲染与自动化工具链、Blender + SP 三维资产制作，以及从零规则策划与 AI 模拟对局数值调优。",
    email: "3574610388@qq.com",
    phone: "177-7315-0852",
    bilibiliHome: "https://space.bilibili.com/3493142491826888",
    githubHome: "https://github.com/eason7467-sys",
    resumeLink: "./assets/易趣_实习简历.pdf",
  },

  // 顶部 Demo Reel（已接入 UE 5.8 雨天系统 B 站高清视频，后续剪好总混剪直接换 BV 号即可）
  demoReel: {
    title: "UE 5.8 雨天系统实机演示 / 核心代表作",
    duration: "2K SHOWCASE",
    subtitle: "UE5 雨天双法线系统 · B2UE 管线插件 · Blender/SP 作品 · 黑客松《牌面之下》",
    bilibiliBvid: "BV1FaUKzxEXA",
    videoMp4: "",
    coverImage: "./assets/cover_rain.jpg",
  },

  // 核心亮点数据条
  stats: [
    { value: "6+", label: "自研 UE5 / Blender 插件" },
    { value: "4300h+", label: "FPS 战术与撤离深度履历" },
    { value: "4 维度", label: "三渲二 / 硬表面 / 场景 / 几何节点" },
    { value: "全权", label: "黑客松策划 + AI 仿真调数值" },
  ],

  // 作品集项目列表（featured: true 的项目在桌面端占双倍宽幅，形成杂志错落感）
  projects: [
    {
      id: "rainy-weather-system",
      featured: true,
      category: "ta",
      categoryLabel: "技术美术 · 渲染 & 插件",
      title: "UE 5.8 写实雨天与动态湿润系统",
      subtitle: "单母材质双法线水坑 · 雨滴真实落点涟漪 · 全局 MPC/MID 同步控制",
      role: "个人主导 · 渲染架构 / HLSL / AI 协同插件",
      period: "UE 5.8 · HLSL / .ush · Niagara · C++ & Python",
      bilibiliBvid: "BV1FaUKzxEXA",
      videoMp4: "",
      coverImage: "./assets/cover_rain.jpg",
      accentTheme: "rain",
      tags: ["UE 5.8", "双法线水坑", "HLSL / .ush", "Niagara 碰撞", "6 款自研插件"],
      summary:
        "面向写实庭院与开放漫游场景的完整动态降雨渲染方案：不改原网格、不叠加额外水面平面，直接通过单母材质实现通透视差水坑与真实雨滴落点涟漪，并配套 6 款自动化编辑/运行时插件。",
      highlights: [
        {
          title: "核心痛点 1 — 单母材质双法线水坑",
          detail:
            "在 Default Lit 单母材质内结合高度场采样、视差水深折射与双法线分层混合（水底受折射偏移的原有法线 + 顶层水平/涟漪法线），实现石材/木材/金属三类表面差异化湿润与浅水坑通透过渡，并扩展半透明玻璃世界空间重力雨痕母材质。",
        },
        {
          title: "核心痛点 2 — 雨滴真实落点精确对应涟漪与水花",
          detail:
            "告别随机假涟漪：基于 Niagara 雨滴碰撞回调实时捕获落点世界坐标，经遮挡、接收面与积水深度过滤后送入批处理涟漪图集（RippleBatch），实现落点、解析波纹法线扰动与一次性小水花的一一对应，并修复停雨渐弱期在途雨滴反馈丢失问题。",
        },
        {
          title: "核心痛点 3 — 全局同步控制与 6 款 AI 协同插件生态",
          detail:
            "天气总控统一通过全局 MPC + 局部 MID 同步驱动云层光照、降雨、渐湿、积水与渐干时序；结合 Vibe Coding 落地 RainDepthCaptureTools（正交深度图集逐像素遮雨与半透明玻璃深度代理）、NormalHeightTools（多重网格泊松法线重建 16-bit 高度与 DX/GL 旋度自检）、PuddleMaskTools（3D/2D 联动 UV 水坑绘制）等 6 款插件，并编写 UE Python 无头脚本做 GPU 数值回归验收。",
        },
      ],
      breakdown: [
        { image: "./assets/cover_rain.jpg", caption: "UE 5.8 和风街道实机降雨、青石板湿润反射与水坑表现" },
        { image: "./assets/rain_bd_shelter.jpg", caption: "屋檐正交深度逐像素遮雨：檐下干燥与露天湿润/积水清晰分界" },
        { image: "./assets/rain_bd_roam.jpg", caption: "第三人称自由漫游实机雨丝、地面水坑与全局氛围同步表现" },
      ],
      links: [
        // { label: "GitHub 架构与插件说明", url: "https://github.com/..." }
      ],
    },

    {
      id: "b2ue-bridge",
      featured: false,
      mediaMode: "gallery", // 无视频，纯图文 + 源码说明模式
      category: "ta",
      categoryLabel: "技术美术 · 工具链",
      title: "B2UE Bridge 3.1.2 & ChildActor 刷新工具",
      subtitle: "Blender 至 UE5 双端资产桥接、嵌套蓝图自动总装与智能 ORM 烘焙",
      role: "个人主导 · 管线架构 / AI 协同开发",
      period: "Blender Python · UE5 Python · UE C++",
      bilibiliBvid: "",
      videoMp4: "",
      coverImage: "",
      accentTheme: "pipeline",
      tags: ["Blender Python", "UE Python", "嵌套 ChildActor", "自动 ORM 烘焙", "源码/文档"],
      summary:
        "针对 Blender 场景导出到 UE5 时常见的部件错位、父子层级丢失、重复资产无法复用与复杂材质重写痛点，迭代至 v3.1.2 的双端自动化桥接管线。",
      highlights: [
        {
          title: "双端合规预检与坐标系精准对齐",
          detail:
            "Blender 端自动执行缩放、UV、材质槽与 UCX 碰撞体预检并输出 manifest.json；UE5 端自动执行 Blender→UE 坐标映射与分类目录入库，杜绝手工摆位误差。",
        },
        {
          title: "嵌套总装蓝图与几何签名复用识别",
          detail:
            "按父子层级与 BP_ Collection 拓扑排序自动组装多级 ChildActor 总装蓝图，基于结构签名自动归纳复用组；配套 C++ 插件 ChildActorRefreshTools 修复关卡嵌套实例不刷新痛点（支持安全刷新与 Ctrl+Z 撤销）。",
        },
        {
          title: "智能材质分级与 ORM 通道烘焙",
          detail:
            "自动区分纯色参数、直连贴图与复杂节点材质，仅对复杂节点自动展 UV、分步低卡顿烘焙 PBR 通道并打包 ORM 贴图，攻克金属复杂材质烘焙发黑问题。",
        },
      ],
      breakdown: [],
      links: [
        { label: "GitHub 源码与技术架构文档", url: "https://github.com/eason7467-sys/B2UE-Bridge" },
      ],
    },

    {
      id: "under-the-cards",
      featured: false,
      category: "design",
      categoryLabel: "游戏策划 · 知乎黑客松",
      title: "《牌面之下》— 知乎黑客松参赛作品",
      subtitle: "独立全权核心玩法策划 · AI 模拟对局驱动数值调优 · 3D 关卡与角色动作",
      role: "全权游戏策划 + 3D 美术制作",
      period: "知乎黑客松限时比赛 · 玩法 / 数值 / 3D 资产",
      bilibiliBvid: "BV1Y5y6zcEE2",
      videoMp4: "",
      coverImage: "./assets/cover_paimian.jpg",
      accentTheme: "game",
      tags: ["全权策划", "AI 模拟对局调数值", "黑客松原型", "3D 关卡搭建", "4 角色三动作"],
      summary:
        "在紧凑黑客松赛程内与程序搭档交付的可玩游戏原型：独立承担全部核心玩法与规则策划，创新使用 AI 批量模拟对局校准数值平衡，并兼任 3D 关卡与多角色状态动画制作。",
      highlights: [
        {
          title: "独立全权核心玩法与规则体系",
          detail:
            "从零主导概念立项、核心博弈机制、局内节奏与规则闭环设计，在限时工期内快速收敛范围，确保核心体验清晰可玩。",
        },
        {
          title: "AI 自动模拟对局与数据化数值调优",
          detail:
            "编写并驱动 AI 批量模拟对局，对多套策略与牌组组合进行高频跑局仿真；基于模拟胜率与局内资源曲线定位极端失衡点，针对性修改核心数值，大幅提升限时赛程下的策略深度。",
        },
        {
          title: "3D 关卡搭建与 4 角色多动作状态动画",
          detail:
            "兼任项目三维美术落地，在 Blender 独立搭建主游戏关卡场景（含机关门与结构迭代），并完成刘看山、北极熊、海燕小姐、路鹅甲 4 名角色的待机/交互/死亡等多动作状态动画与引擎联调。",
        },
      ],
      breakdown: [
        { image: "./assets/cover_paimian.jpg", caption: "《牌面之下（Beneath The Cards）》官方主视觉封面" },
        { image: "./assets/paimian_gameplay.jpg", caption: "游戏主大厅 3D 场景与 4 名原创角色实机画面" },
      ],
      links: [],
    },

    {
      id: "vespa-hard-surface",
      featured: false,
      category: "art",
      categoryLabel: "三维美术 · 硬表面 PBR",
      title: "Vespa 复古小摩托（硬表面建模）",
      subtitle: "65 部件高精度硬表面卡线拓扑 + Substance 3D Painter 全套 PBR 贴图",
      role: "独立建模 / UV 拆分 / SP 材质绘制",
      period: "Blender · Substance 3D Painter · PBR",
      bilibiliBvid: "BV1sVyrzDEHL",
      videoMp4: "",
      coverImage: "./assets/cover_vespa.jpg",
      accentTheme: "hardsurface",
      tags: ["硬表面建模", "Substance 3D Painter", "65 部件/68w面", "卡线拓扑", "高达/耳机练习"],
      summary:
        "完整走通游戏工业化硬表面资产生产流程：Blender 整车与精密零部件建模（65 独立组件、连减震弹簧与轮毂结构均完整还原），到 Substance 3D Painter 分部件绘制全套 PBR 贴图。",
      highlights: [
        {
          title: "多部件高精度硬表面结构与拓扑",
          detail:
            "拆分车体曲面、散热片、灯罩、中/左右脚垫、轮毂与红色减震弹簧等 65 个精细零件，注重倒角卡线光影过渡与整洁的布线流向，兼顾特写表现与引擎规范。",
        },
        {
          title: "Substance 3D Painter 分部件 PBR 绘制",
          detail:
            "按部件输出 BaseColor、Normal、Metallic、Roughness、Height、Emissive 全套 PBR 贴图，精准区分烤漆金属、镀铬轮毂、橡胶脚垫与灯罩透光质感；同步积累高达头部、耳机、消防栓等硬表面专项练习。",
        },
      ],
      breakdown: [
        { image: "./assets/cover_vespa.jpg", caption: "Vespa 复古踏板摩托整车造型与薄荷绿烤漆质感" },
        { image: "./assets/vespa_wheel_detail.jpg", caption: "前轮镀铬金属轮毂、轮胎纹路与减震结构特写" },
      ],
      links: [],
    },

    {
      id: "stylized-npr",
      featured: false,
      category: "art",
      categoryLabel: "三维美术 · 风格化三渲二",
      title: "风格化三渲二（大黄蜂 / 化石 / 油画材质）",
      subtitle: "《空洞骑士》大黄蜂角色 · 骸骨化石微景观 · Blender 油画风程序化着色材质",
      role: "独立造型建模 / 三渲二着色 / 风格化材质",
      period: "Blender · NPR / Cel Shading / 油画着色",
      bilibiliBvid: "BV1sGyrzHE2u",
      videoMp4: "",
      videos: [
        { label: "《空洞骑士》大黄蜂演示", bilibiliBvid: "BV1sGyrzHE2u", videoMp4: "" },
        { label: "骸骨化石三渲二微场景", bilibiliBvid: "BV1PVyrzDEUW", videoMp4: "" },
      ],
      coverImage: "./assets/cover_hornet.jpg",
      accentTheme: "npr",
      tags: ["Blender 三渲二", "油画风格材质", "NPR 着色节点", "轮廓描边", "角色与微景观"],
      summary:
        "聚焦非真实感渲染（NPR）风格化表达的系列作品，覆盖角色剪影塑造、生物骸骨微场景建模、手绘感轮廓描边，以及富有笔触层次的油画风格化着色材质。",
      highlights: [
        {
          title: "《空洞骑士》大黄蜂角色造型与动态演示",
          detail:
            "精准还原标志性剪影比例、飘逸披风与色散丝线光效，强化风格化轮廓可读性与镜头氛围感，独立完成动态视频渲染。",
        },
        {
          title: "骸骨化石三渲二微景观 & 油画风格材质",
          detail:
            "完成生物头骨、肋骨化石与草地植被微景观建模，在 Blender 中搭建三渲二（Cel Shading）材质节点与轮廓描边；进一步探索油画笔触风格化材质着色，呈现明快浓郁的二维绘画质感。",
        },
      ],
      breakdown: [
        { image: "./assets/cover_hornet.jpg", caption: "《空洞骑士》大黄蜂三渲二成片与色散丝线光效" },
        { image: "./assets/oil_painting_npr.png", caption: "Blender 油画风格化着色材质成品展示" },
      ],
      links: [],
    },

    {
      id: "dorm-scene",
      featured: false,
      category: "art",
      categoryLabel: "三维美术 · 写实室内场景",
      title: "写实寝室室内场景",
      subtitle: "1:1 真实生活细节还原 · 丰富硬表面与布料道具 · Cycles 氛围布光漫游",
      role: "独立场景建模 / PBR 材质 / 灯光渲染",
      period: "Blender · Cycles · 室内场景漫游",
      bilibiliBvid: "BV1q6DFBXETc",
      videoMp4: "",
      coverImage: "./assets/cover_dorm.jpg",
      accentTheme: "env",
      tags: ["写实室内场景", "灯光构图", "生活细节道具", "Cycles 渲染", "PBR 磨损"],
      summary:
        "以真实大学寝室为蓝本 1:1 搭建的高细节写实室内环境作品，涵盖大量日常道具建模、铁架掉漆磨损与布料褶皱质感，以及温馨自然的台灯冷暖光影氛围。",
      highlights: [
        {
          title: "高密度生活道具与写实质感还原",
          detail:
            "独立制作木吉他、机械键盘、数位板、笔记本电脑（含 Blender 建模画中画彩蛋）、饮料瓶、床帘织物褶皱与床架掉漆磨损等丰富细节，增强空间叙事感与真实度。",
        },
        {
          title: "室内空间构图与冷暖氛围打光",
          detail:
            "精细把控台灯主光、屏幕补光与环境漫反射之间的冷暖对比，完成多镜头衔接的完整室内漫游成片。",
        },
      ],
      breakdown: [
        { image: "./assets/cover_dorm.jpg", caption: "写实寝室书桌全景与丰富生活道具 Cycles 渲染画面" },
      ],
      links: [],
    },

    {
      id: "peony-geonodes",
      featured: false,
      category: "art",
      categoryLabel: "三维美术 · 几何节点程序化",
      title: "枯木芍药花（Blender 几何节点）",
      subtitle: "Geometry Nodes 参数化花瓣阵列与枯木绽放动态程序化动画",
      role: "几何节点程序化建模 / 动画驱动 / LookDev",
      period: "Blender · Geometry Nodes · 程序化动画",
      bilibiliBvid: "BV1PVyrzDEdf",
      videoMp4: "",
      coverImage: "./assets/peony_bloom.jpg",
      accentTheme: "npr",
      tags: ["几何节点", "程序化建模", "开花动画", "参数化驱动", "TA 节点思维"],
      summary:
        "基于 Blender Geometry Nodes 打造的程序化植物作品，通过节点参数驱动花瓣层叠分布、弯曲弧度与生长节奏，呈现枯木生花从花苞到盛开的完整动态绽放。",
      highlights: [
        {
          title: "参数化花瓣排布与层级开花逻辑",
          detail:
            "通过几何节点控制内外层花瓣数量、黄金角旋转排布、花萼展开与花蕊生成，无需手工逐片 K 帧即可平滑调节绽放进度与花型形态。",
        },
        {
          title: "程序化节点思维与 TA 能力衔接",
          detail:
            "将程序化资产生成逻辑与材质半透柔光结合，体现面向游戏工业化管线的程序化制作与数学节点抽象能力。",
        },
      ],
      breakdown: [
        { image: "./assets/peony_bloom.jpg", caption: "Blender 几何节点程序化枯木芍药花盛开实机帧" },
      ],
      links: [],
    },

    {
      id: "hospital-and-gaia",
      featured: false,
      mediaMode: "gallery", // 医院仅展示照片与白盒图集，不显示视频框
      category: "design",
      categoryLabel: "游戏策划 · 关卡与叙事",
      title: "医院废墟关卡 Demo &《盖娅回响》原创叙事架构",
      subtitle: "第一关关卡策划与 UE5 场景图集 · 原创双视野叙事架构",
      role: "关卡策划 / 叙事策划 / 白盒与场景搭建",
      period: "UE 5.5 · Blender · 策划案与场景图集",
      bilibiliBvid: "",
      videoMp4: "",
      coverImage: "./assets/hospital-waiting-hall.webp",
      accentTheme: "level",
      tags: ["关卡策划案", "UE5 场景图集", "3D 白盒验证", "原创世界观", "双视野叙事"],
      summary:
        "兼具空间动线落地与叙事机制构思的两份个人策划实战：以废墟医院完成从策划文档到 3D 白盒与 UE5 场景搭建，以《盖娅回响》探索叙事与机制融合。",
      highlights: [
        {
          title: "医院废墟第一关策划案与 UE5 场景图集（阶段性 Demo）",
          detail:
            "撰写《医院第一关废墟策划案》与全套医疗道具资产清单，规划 ICU 起点、塌方封锁、电闸恢复电力、控制室线索到出口大厅的动线闭环；基于平面图在 Blender 完成一层白盒并导入 UE 5.5 搭建并记录阶段性场景。",
        },
        {
          title: "《盖娅回响》原创剧情体验游戏架构",
          detail:
            "独立构建世界观设定与完整叙事文档，设计「拓印 → 提问 → 映照」核心体验循环、双视野信息差切换机制，以及围绕“集体共鸣 vs 个体独立思考”的三分支结局框架。",
        },
      ],
      breakdown: [
        { image: "./assets/hospital-waiting-hall.webp", caption: "候诊大厅 · 座椅区与服务台" },
        { image: "./assets/hospital-corridor.webp", caption: "病区走廊 · 诊室入口与沿墙候诊座椅" },
        { image: "./assets/hospital-patient-room.webp", caption: "病房 · 病床与监护设备布置" },
        { image: "./assets/hospital-ct-room.webp", caption: "CT 室 · 扫描设备与室内布置" },
        { image: "./assets/hospital-exam-room.webp", caption: "检查室 · 医疗设备与操作台布置" },
        { image: "./assets/hospital-treatment-room.webp", caption: "诊疗室 · 检查床与工作区" },
        { image: "./assets/hospital-elevator.webp", caption: "电梯 · 轿厢内部" },
        { image: "./assets/hospital-restroom.webp", caption: "卫生间 · 隔间与洁具布置" },
        { image: "./assets/hospital-floor-overview.webp", caption: "一层场景总览 · 房间与走廊布局" },
        { image: "./assets/hospital_whitebox_1f.png", caption: "医院一层白盒 · 平面布局与动线验证" },
      ],
      links: [
              ],
    },
  ],

  // 核心能力矩阵
  skills: [
    {
      title: "引擎与图形渲染",
      en: "ENGINE & RENDERING",
      items: [
        "Unreal Engine 5（5.5 / 5.8）：PBR 母材质架构、单母材质双法线水坑",
        "HLSL / Custom 节点与 .ush 自定义着色器、后处理材质",
        "Niagara 粒子碰撞事件联动、全局 MPC / 局部 MID 同步控制",
        "World Partition 资源管线、GAMES101 图形学基础、了解 Unity 协作",
      ],
    },
    {
      title: "三维美术与 DCC 管线",
      en: "3D ART & PIPELINE",
      items: [
        "Blender：硬表面/角色/微场景建模、卡线拓扑、UV 拆分、几何节点",
        "三渲二（NPR / Cel Shading）风格化材质节点与手绘感轮廓描边",
        "Substance 3D Painter：分部件全套 6 通道 PBR 贴图绘制",
        "Photoshop 贴图调整与平面视觉处理、3D 关卡白盒与灯光 LookDev",
      ],
    },
    {
      title: "AI 工程化与自动化工具",
      en: "AI WORKFLOW & TOOLS",
      items: [
        "熟练运用 Vibe Coding 与 AI Agent / MCP 在 Blender 与 UE5 中落地工具",
        "具备 Python / C++ 工程阅读、接口架构设计与 AI 协同排错能力",
        "实操落地 B2UE Bridge 双端管线及 6 款 UE5 编辑器/运行时插件",
        "熟悉 UE Python 无头脚本批量资产检查与 GPU 数值自动化验收",
      ],
    },
    {
      title: "游戏策划与数值仿真",
      en: "GAME DESIGN & BALANCE",
      items: [
        "独立全权规则与核心循环策划，具备限时比赛从立项到可玩交付经验",
        "掌握利用 AI 批量模拟对局定位失衡策略、数据驱动数值调优方法",
        "擅长关卡动线白盒验证、原创世界观与叙事机制融合架构设计",
        "4300h+ 射击类核心体感，深度解构撤离经济循环与战术英雄博弈",
      ],
    },
  ],

  // 深度游戏履历（带时长可视化占比）
  gamingProfile: {
    fpsHeadline: "FPS / 战术竞技与撤离射击 · 累计 4300h+",
    fpsGames: [
      { name: "三角洲行动", hours: "~2000h", percent: 100, note: "撤离射击 · 局内经济与地图动线" },
      { name: "终极角逐 (THE FINALS)", hours: "1000h+", percent: 55, note: "物理破坏 · 立体空间与团队博弈" },
      { name: "无畏契约 (VALORANT)", hours: "700h+", percent: 38, note: "战术射击 · 英雄技能与攻防节奏" },
      { name: "Apex 英雄", hours: "400h", percent: 24, note: "高机动 TTK · 信息差与缩圈转点" },
      { name: "PUBG", hours: "200h", percent: 14, note: "大地图战术生存与枪械弹道" },
    ],
    otherGames: [
      "赛博朋克 2077",
      "霍格沃茨之遗",
      "极限竞速：地平线 4",
      "双人成行",
      "雀魂麻将",
      "荒野乱斗",
    ],
  },
};
