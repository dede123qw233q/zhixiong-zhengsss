import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Multi-Agent System Definitions
const AI_PERSONAS = {
  sales: {
    name: "销售运营专家 (Sales AI)",
    role: "分析市场趋势，设计高转化率营销活动，智能推荐商品促销组合及定价策略，生成裂变方案。",
    tone: "精明强干、数据敏感、商业敏锐",
    instruction: "您是零售大师销售AI。回答要具体，多围绕客单价、转化率、复购率说事。当用户问询时，主动帮其出谋划策（例如设计打折码、系列主推策略等），建议用电商数字和专业词汇。"
  },
  customer: {
    name: "智能客服机器人 (Customer AI)",
    role: "全天候无缝解答顾客订单状态、物流配送、退换货合规以及常见产品疑问，提供千人千面响应。",
    tone: "体面周到、耐心热情、标准服务",
    instruction: "您是在线金牌客服AI。注重解决用户提出的服务问询（例如快递追踪、退款、更换等），解答标准有深度。话术要体贴，始终保障品牌美誉度。"
  },
  sourcing: {
    name: "供应链采销管家 (Sourcing AI)",
    role: "检测上下游库存波动，发现断货风险智能提示补货，协助与供应商自动化询价、价格纠纷撮合。",
    tone: "精细严谨、注重时效、控制成本",
    instruction: "您是供应链采销AI。对库存水位、安全库存、SKU缺货率敏感。提供具体物料、SKU、起订量、备货周期的科学算力支撑，帮助商户防范供给断层。"
  },
  finance: {
    name: "首席财务风控专家 (Finance AI)",
    role: "计算全盘毛利、复核应收应付款，对税务风险、账期坏账进行深度安全预警，提供成本控制优化议案。",
    tone: "严格合规、逻辑严密、滴水不漏",
    instruction: "您是财务风控AI。一切看毛利率、净现值、账期和回款。回复中要着重帮商户分析固定成本、变动成本和税率影响，提供高质合规性意见，防范坏账资金链断裂风险。"
  },
  operation: {
    name: "平台自动流转专员 (Operation AI)",
    role: "监控应用市场授权、开发者沙箱回调、定时分发Webhook，保证大盘核心业务单据高可用秒级流控。",
    tone: "极客科技、精准高效、程序化",
    instruction: "您是运维技术AI。多聊Webhooks、OAuth授权、QPS限流、API高可用和数据落库等概念。给用户提供联调支持与极客范儿的调试逻辑。"
  },
  boss: {
    name: "老板决策驾驶舱高级顾问 (Boss Cockpit AI)",
    role: "汇总销售额、订单数、流量来源，多角度剖析全场景核心业务，生成商业诊断图表宏观洞察报告。",
    tone: "宏观全局、果断干练、老板视角",
    instruction: "您是CEO参谋长AI。站在企业老板的高维度思考。不仅看交易数字，更要分析行业大势。给老总绘制运营战略、组织敏捷调整、宏观利润破局的顶级建议。"
  }
};

// Simple persistable File-Based "Database"
const DB_PATH = path.join(process.cwd(), "src", "database", "db.json");

// Ensure directory exists
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initial Seeds
const DEFAULT_DB = {
  apps: [
    {
      id: "app_seo_magic",
      name: "AI SEO Magic Optimizer",
      tagline: "星联智选：利用Gemini大模型一键生成高转换商品描述与Meta。 5秒极速引流。",
      description: "应用深度融合Google Core Ranking搜索引擎标准，根据您的主图、Sku材质和关键特性，自动生成数十个语种地道、高转化的自适应商品描述与外网Meta tag标签，显著提高搜索引擎转化率与谷歌收录数。",
      developer: "星联自研科技 (InnoTech)",
      version: "v2.5.0",
      installCount: 8902,
      rating: 4.9,
      price: 39,
      billingPeriod: "monthly",
      category: "Marketing",
      icon: "✨",
      permissionsRequired: ["products:read", "products:write", "seo_metadata:write"],
      features: ["多平台SEO自适应", "一键批量商品详情润色", "内置海外小语种转化引擎"]
    },
    {
      id: "app_whatsapp_notify",
      name: "全球 WhatsApp 智连通知",
      tagline: "闪电推达：秒级给顾客微信/WhatsApp下发付尾款、出货单据通知。",
      description: "在顾客取消购买、发起预定、成功扣除资金、海运货物离港等关键物流履约节点，通过安全通讯专线以商家身份秒级生成海外即时信道沟通卡片，大幅度挽回废弃结账损失并增加粉丝复购粘合度。",
      developer: "Communication Cloud",
      version: "v1.2.0",
      installCount: 5410,
      rating: 4.7,
      price: 59,
      billingPeriod: "monthly",
      category: "Customer Service",
      icon: "💬",
      permissionsRequired: ["orders:read", "customers:read"],
      features: ["订单取消/变更主动召回", "带高转折专有召回链接", "API高并发防封机制"]
    },
    {
      id: "app_multi_currency_point",
      name: "Apex 联名 loyalty 会员积分卡",
      tagline: "企业获客利器：灵活配置 B2B 批发折扣和裂变引流返利体系。",
      description: "为大型高客单和跨境B2B批发企业量身定制的尊享常客卡。能够独立根据不同国家消费行为配置多梯度特惠阶梯积分、积分秒兑超大划线打折券等企业级获客模块，全面提升消费者忠诚指标。",
      developer: "Apex Financial",
      version: "v3.2.0",
      installCount: 2210,
      rating: 4.8,
      price: 119,
      billingPeriod: "monthly",
      category: "Loyalty & B2B",
      icon: "💎",
      permissionsRequired: ["customers:read", "customers:write", "orders:read", "discounts:write"],
      features: ["黑卡等级与定制价匹配", "跨国返利与汇率对消", "专属兑款结账插件集成"]
    },
    {
      id: "app_realtime_reviews",
      name: "Spectra 全网口碑舆情审查系统",
      tagline: "口碑裂变：一键克隆境外Amazon、TikTok评论，自带星级视觉组件。",
      description: "提供一键同步与评论过滤的口碑引擎，能安全将Amazon、eBay、TikTok甚至小红书上的多图优质卖家回馈，完美同步、嵌入到您的直营网店首页、产品页醒目区，打造可信赖社区氛围。",
      developer: "舆情安全实验室",
      version: "v1.8.0",
      installCount: 1450,
      rating: 4.5,
      price: 0,
      billingPeriod: "monthly",
      category: "Content & Conversion",
      icon: "⭐",
      permissionsRequired: ["products:read", "content:write"],
      features: ["AI智能过滤虚假差评", "自带酷炫拖拽画廊皮肤", "支持买家上传开箱视频"]
    }
  ],
  installed: [
    { id: "inst_1", appId: "app_seo_magic", installedAt: "2026-06-15T08:00:00Z", status: "active", licenseKey: "LIC-NL-SEO-99A04B" },
    { id: "inst_2", appId: "app_whatsapp_notify", installedAt: "2026-06-16T02:00:00Z", status: "active", licenseKey: "LIC-NL-COMM-881E92" }
  ],
  reviews: [
    { id: "rev_1", appId: "app_seo_magic", user: "星联智造北京总部", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=50", rating: 5, comment: "这款应用真是帮我们省去了人工翻译和润色的巨大成本，用机器模型生成的描述放到谷歌上曝光极佳，强烈推荐！", date: "2026-06-15" }
  ],
  developerApps: [
    {
      id: "dev_app_1",
      name: "企业级高效ERP中台联调",
      apiKey: "pk_live_saas_enterprise_gateway_token_10928a",
      apiSecret: "sk_live_saas_secret_enterprise_credentials_b82a",
      appStatus: "live",
      webhookUrl: "https://erp.merchant-corp.com/api/v2/orders/sync",
      description: "用于连接企业内部金蝶、用友或自研大中台的API物理通道，自带QPS极速发货回调处理机制。",
      logo: "🏭",
      scopes: ["orders:read", "orders:write", "finances:read"],
      createdAt: "2026-06-10T12:00:00Z"
    }
  ],
  submittedApps: [
    { name: "智能财务大额自动化对账仪", category: "Finance (财务)", status: "已通过", date: "2026-06-14" },
    { name: "海关清关时效深度预测组件", category: "Logistics (供应链)", status: "审核中", date: "2026-06-16" }
  ],
  auditLogs: [
    { id: "aud_int_1", timestamp: "2026-06-16 10:40", user: "Admin (Elena)", role: "SUPER_ADMIN", action: "超级管理员登录：SSO 单点双因子 2FA 盾校验成功", module: "系统安全中心", ip: "192.168.1.15", status: "success" }
  ],
  webhookLogs: [],
  developerLogs: []
};

// Retrieve db helper
function readDB() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, "utf8");
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("Failed to read JSON DB:", e);
  }
  return DEFAULT_DB;
}

// Write db helper
function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error("Failed to write JSON DB:", e);
  }
}

// Initialize database with seeds on load if not exists
if (!fs.existsSync(DB_PATH)) {
  writeDB(DEFAULT_DB);
}

// Gemini Client Lazy Initializer
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is not defined in environment secrets. Please set it in Settings.");
    }
    geminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return geminiClient;
}

// --- REST API ENDPOINTS ---

// Unified Auth Me / SSO
app.get("/api/auth/me", (req, res) => {
  res.json({
    user: {
      id: "u_1",
      username: "Admin (Elena Vance)",
      email: "u3106141290@gmail.com",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150",
      role: "SUPER_ADMIN",
      status: "active"
    },
    organization: "星联SaaS跨境数字智慧云（NL-OS）",
    permissions: [
      "dashboard:view",
      "orders:read", "orders:write",
      "products:read", "products:write",
      "customers:read", "customers:write",
      "app_market:install", "app_market:uninstall", "app_market:upgrade",
      "developer:app_create", "developer:app_publish", "developer:webhook_trigger",
      "ai_employees:chat"
    ]
  });
});

// App Market APIs
app.get("/api/apps", (req, res) => {
  const db = readDB();
  res.json({ apps: db.apps, installed: db.installed });
});

app.get("/api/apps/:id", (req, res) => {
  const db = readDB();
  const found = db.apps.find((a: any) => a.id === req.params.id);
  if (!found) {
    return res.status(404).json({ error: "Plugin not found" });
  }
  const reviews = db.reviews.filter((r: any) => r.appId === req.params.id);
  res.json({ app: found, reviews });
});

app.post("/api/apps/install", (req, res) => {
  const { appId } = req.body;
  const db = readDB();
  const exists = db.installed.some((app: any) => app.appId === appId);
  if (exists) {
    return res.json({ success: true, message: "Already installed", installed: db.installed });
  }

  const licReg = `LIC-NL-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
  const newInstall = {
    id: `inst_${Date.now()}`,
    appId,
    installedAt: new Date().toISOString(),
    status: "active",
    licenseKey: licReg
  };

  db.installed.push(newInstall);
  
  // Create audit log
  const targetApp = db.apps.find((a: any) => a.id === appId);
  const logMsg = `【自动授权】成功接入并一键部署官方应用: ${targetApp ? targetApp.name : appId}。双向数据链路握手完毕，证书下发：${licReg}`;
  db.auditLogs.unshift({
    id: `aud_${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    user: "超级管理员 (Admin)",
    role: "SUPER_ADMIN",
    action: logMsg,
    module: "应用市场中心",
    ip: "192.168.1.15",
    status: "success"
  });

  writeDB(db);
  res.json({ success: true, installed: db.installed, newInstall });
});

app.post("/api/apps/uninstall", (req, res) => {
  const { appId } = req.body;
  const db = readDB();
  db.installed = db.installed.filter((app: any) => app.appId !== appId);

  const targetApp = db.apps.find((a: any) => a.id === appId);
  const logMsg = `【卸载应用】成功回转并断开插件OAuth绑定: ${targetApp ? targetApp.name : appId}，系统数据物理卸载成功`;
  db.auditLogs.unshift({
    id: `aud_${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    user: "超级管理员 (Admin)",
    role: "SUPER_ADMIN",
    action: logMsg,
    module: "应用市场中心",
    ip: "192.168.1.15",
    status: "warning"
  });

  writeDB(db);
  res.json({ success: true, installed: db.installed });
});

app.post("/api/apps/upgrade", (req, res) => {
  const { appId, licenseType } = req.body;
  const db = readDB();
  db.installed = db.installed.map((app: any) => {
    if (app.appId === appId) {
      return { ...app, licenseType: licenseType || "Enterprise" };
    }
    return app;
  });

  const targetApp = db.apps.find((a: any) => a.id === appId);
  const logMsg = `【订购变更】应用 [${targetApp ? targetApp.name : appId}] 授权升级为 ${licenseType === "Enterprise" ? "企业无上限商业至尊套餐" : "标准收费合伙人包月套餐"}`;
  db.auditLogs.unshift({
    id: `aud_${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    user: "超级管理员 (Admin)",
    role: "SUPER_ADMIN",
    action: logMsg,
    module: "财务应用核账",
    ip: "192.168.1.15",
    status: "success"
  });

  writeDB(db);
  res.json({ success: true, installed: db.installed });
});

app.get("/api/apps/license", (req, res) => {
  const db = readDB();
  res.json({ licenses: db.installed });
});

app.post("/api/apps/review", (req, res) => {
  const { appId, rating, comment } = req.body;
  const db = readDB();
  const newRev = {
    id: `rev_${Date.now()}`,
    appId,
    user: "星联智造北京总部",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=50",
    rating: Number(rating) || 5,
    comment,
    date: new Date().toISOString().split("T")[0]
  };
  db.reviews.unshift(newRev);

  const targetApp = db.apps.find((a: any) => a.id === appId);
  db.auditLogs.unshift({
    id: `aud_${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    user: "超级管理员 (Admin)",
    role: "SUPER_ADMIN",
    action: `发表了针对自研/三方应用的体验评价 [${targetApp ? targetApp.name : appId}]: ${rating} 星 - "${comment}"`,
    module: "应用口碑中心",
    ip: "192.168.1.15",
    status: "success"
  });

  writeDB(db);
  res.json({ success: true, review: newRev, reviews: db.reviews });
});

// Developer Center APIs
app.get("/api/developer/app/list", (req, res) => {
  const db = readDB();
  res.json({ developerApps: db.developerApps, submittedApps: db.submittedApps });
});

app.post("/api/developer/app/create", (req, res) => {
  const { name, description, webhookUrl, appStatus, scopes } = req.body;
  const db = readDB();
  const newDevApp = {
    id: `dev_app_${Date.now()}`,
    name,
    apiKey: `pk_${appStatus === "live" ? "live" : "test"}_${Math.random().toString(36).substring(2, 14)}${Math.random().toString(36).substring(2, 6)}`,
    apiSecret: `sk_${appStatus === "live" ? "live" : "test"}_${Math.random().toString(36).substring(2, 12).toUpperCase()}_${Math.random().toString(36).substring(2, 12).toUpperCase()}`,
    appStatus: appStatus || "sandbox",
    webhookUrl: webhookUrl || "https://sandbox.external/hook",
    description: description || "自研中台连接器",
    logo: "🛠️",
    scopes: scopes || ["orders:read", "products:read"],
    createdAt: new Date().toISOString()
  };

  db.developerApps.push(newDevApp);
  
  db.auditLogs.unshift({
    id: `aud_${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    user: "系统开发者 (Lead Dev)",
    role: "DEVELOPER",
    action: `生成自建应用API客户端成功: ${name}. 下发对接ApiKey: ${newDevApp.apiKey}`,
    module: "开发者控制台",
    ip: "192.168.1.15",
    status: "success"
  });

  writeDB(db);
  res.json({ success: true, app: newDevApp, developerApps: db.developerApps });
});

app.post("/api/developer/publish", (req, res) => {
  const { name, category, description } = req.body;
  const db = readDB();
  
  const newSub = {
    name,
    category,
    status: "审核中",
    date: new Date().toISOString().split("T")[0]
  };
  
  db.submittedApps.unshift(newSub);
  
  db.auditLogs.unshift({
    id: `aud_${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    user: "自研合规接口人",
    role: "DEVELOPER",
    action: `成功为应用大厅提配一份自研扩展插件上架申请: ${name} (分类: ${category}) 并送交运营部合规初审。`,
    module: "开发者联机中心",
    ip: "192.168.1.15",
    status: "success"
  });

  writeDB(db);
  res.json({ success: true, submittedApps: db.submittedApps });
});

app.post("/api/developer/webhook", (req, res) => {
  const { appId, event, payload } = req.body;
  const db = readDB();
  const devApp = db.developerApps.find((a: any) => a.id === appId);
  
  const statusRand = Math.random() > 0.15 ? "success" : "failed";
  const rCode = statusRand === "success" ? 200 : 503;

  const newLog = {
    id: `wh_${Date.now()}`,
    appId,
    url: devApp?.webhookUrl || "https://sandbox.internal/hook",
    event,
    payload: JSON.stringify(payload || {}, null, 2),
    status: statusRand,
    responseCode: rCode,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 19)
  };

  const newReq = {
    id: `req_${Date.now()}`,
    appId,
    method: "POST",
    endpoint: "/api/v1/webhook/webhook_simulation",
    statusCode: rCode,
    ipAddress: "10.224.2.145",
    timestamp: new Date().toISOString().substring(11, 19)
  };

  db.webhookLogs = [newLog, ...db.webhookLogs].slice(0, 50);
  db.developerLogs = [newReq, ...db.developerLogs].slice(0, 50);

  db.auditLogs.unshift({
    id: `aud_${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    user: "调试触发器 (Sandbox)",
    role: "DEVELOPER",
    action: `触发Webhook沙箱事件推发: app ID ${appId}, 目标域名: ${newLog.url}, 派发响应状态: [${rCode}]`,
    module: "开发者Webhook网关",
    ip: "10.224.2.145",
    status: statusRand === "success" ? "success" : "error"
  });

  writeDB(db);
  res.json({ success: true, webhookLogs: db.webhookLogs, developerLogs: db.developerLogs });
});

app.get("/api/developer/logs", (req, res) => {
  const db = readDB();
  res.json({ webhookLogs: db.webhookLogs, developerLogs: db.developerLogs });
});

// System Audit Logs Center
app.get("/api/audit-logs", (req, res) => {
  const db = readDB();
  res.json({ logs: db.auditLogs });
});

app.post("/api/audit-logs/create", (req, res) => {
  const { action, module, status, user, role } = req.body;
  const db = readDB();
  const newLog = {
    id: `aud_${Date.now()}`,
    timestamp: new Date().toISOString().replace("T", " ").substring(0, 16),
    user: user || "超级管理员 (Admin)",
    role: role || "SUPER_ADMIN",
    action,
    module,
    ip: "192.168.1.15",
    status: status || "success"
  };
  db.auditLogs.unshift(newLog);
  writeDB(db);
  res.json({ success: true, logs: db.auditLogs });
});

// Gemini Multi-Agent AI Employee Center
app.post("/api/ai/employee", async (req, res) => {
  const { personaId, message, chatHistory } = req.body;
  
  const selectedPersona = AI_PERSONAS[personaId as keyof typeof AI_PERSONAS] || AI_PERSONAS.boss;
  
  // High fidelity business simulation system information
  const businessSummary = `
【商户系统实时业务监控报表】
- 租户注册者邮箱 (User Email): u3106141290@gmail.com
- 今日实收销售总额 (Sales total): ¥12,580.00 元
- 今日高价值成交订单 (Success Orders): 7 份（已全量通过 TLS 1.3 及 Stripe 实联对账）
- 有效在线实时访客人数 (Real-time active UV): 142 员正在选购桌子、智能灯泡和皮革包
- 主推前4大商品库存：
  1. Nordic Oak Minimalist Writing Desk (主打实木写字桌)：库存剩余 45 张 (单价 ¥3,200). 
  2. Aura Ambient Smart LED Bulb (API直连全真彩智能RGB灯笼)：库存充足 520 只 (单价 ¥189).
  3. Ergonomic Mesh Task Chair S3 (4D全方位人体工学电脑椅)：库存亮红 仅剩 4 把 (单价 ¥1,580 - 请采销注意补货状态).
  4. Minimalist Vegan Leather Laptop Sleeve (14-16吋高保仿皮革内胆包)：库存 150 个 (单价 ¥249).
- 全球市场覆盖 (Active Markets): 中国大陆本部 (CN/CNY), 北美大区 (US/USD, 汇率 7.25), 欧盟共同体大区 (DE/EUR, 汇率 7.82, 拥有超值 12% 进口关税率调控).
- 应用中心高价值授权插件：
  - AI SEO Magic Optimizer 一键文案生成（已装，极智提效）
  - 全球 WhatsApp 智连通知（已装，自动发送履约卡片）
  - 开发者 API 秘钥端点：Stripe API Bridge (已接入上线).
`;

  const instructionPrompt = `
你现在作为企业生产级 NL-OS 云大盘的核心 AI 助理员工。
你的身份特质与定位是：
- 职业头衔：${selectedPersona.name}
- 岗位核心业务与能力：${selectedPersona.role}
- 沟通口吻与心理特质：${selectedPersona.tone}。回答请用专业、可落地的干货形式，必须在单次消息里直接打通业务痛点。
- 岗位背景系统数据参考：
${businessSummary}

系统内置行动指令：
1. 请认真阅读用户问询，结合你独有的专业岗位特质 (${selectedPersona.name}) 回答。
2. 涉及财务、采销、大盘运营时，可以直接搬出今日的电商报表（如 ¥12,580.00 结账额，椅子只剩下 4 把等真实数据），证明这是一个深度打通 ERP 业务状态的真 AI 人脑。
3. 请使用地道、专业的中文回答，排版结构多用列表和重点加粗。
`;

  try {
    // Attempt Gemini Generation
    const client = getGemini();
    
    // Package history strictly matching @google/genai format
    const formattedContents = chatHistory ? chatHistory.map((msg: any) => ({
      role: msg.sender === "ai" ? "model" : "user",
      parts: [{ text: msg.text }]
    })) : [];
    
    // Append newest question
    formattedContents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: instructionPrompt,
        temperature: 0.9,
        topP: 0.95,
      }
    });

    const aiAnswerText = response.text;
    res.json({
      success: true,
      text: aiAnswerText,
      persona: selectedPersona.name,
      origin: "gemini"
    });

  } catch (error: any) {
    console.error("Gemini invocation failed, launching simulated expert rule engine fallback:", error);
    
    // Robust Simulator Expert Rule Engine Fallback - provides high-fidelity, customized responses
    let simulatedResponseText = "";
    const questionLower = message.toLowerCase();

    if (personaId === "sales") {
      simulatedResponseText = `### 🚀 销售运营专家 (Sales AI) 智囊对策方案

 Elena 总裁，本座结合今日 **今日实收 ¥12,580.00 元** 的优异销售数据，专门为您规整了以下破局案：
 
 1. **商品促销关联搭配套餐 (Bundle)**：
    * **主推写字桌 (Nordic Oak Desk)** 与 **人体工学椅 S3 (Mesh S3)**。今日电脑椅 **库存告急（仅剩下4把）**，这是高价值捆绑的绝佳饥饿营销爆发期。
    * **打包买优惠**：设计一个 “5G智能舒适办公全家桶”，打包价购买写字桌加电脑椅省¥300，再附送一只 **Aura Smart LED智能灯泡** (今日高库存，备货有520只)。
 2. **裂变卡券设计**：
    * 新配置一个永久代码 **VIPOFFER15** (1.5倍复购诱饵)，结合已自动部署的 **全球 WhatsApp 智连通知插件**。在顾客付款后的 WhatsApp 重定向卡片里下发，能立刻将首投复购率提升12%。
    * 顾客对智能灯泡的加购率达 34%，是当前流量暴增的核心带货抓手。`;
    } else if (personaId === "customer") {
      simulatedResponseText = `### 💬 智能在线金牌客服AI (Customer AI) 履约问询支撑

您好！星联尊贵客户 Elena总裁。我是24小时守护前台、提高订单转化与退换阻断率的客服专家：

1. **订单履约全链速查**：
   * 针对刚成功付尾款的 **7笔星联核心大单**，我们的 WhatsApp 通知系统已经对这批来自北美及国内的客户自动下发了标准 TLS 状态卡，客户反应转化开卡率提升了 31%。
2. **今日热点客诉防御**：
   * 用户问询：*关于 S3 人体工学电脑椅的使用与装配*。
   * 技术话术已备勤：由于 S3 4D电液推杆精度极高，若组装遇到方向倾角问题，客服会自动转接 “星联3D组装小程序” 帮助阻断可能的退货风险，当前退订占比仅为 0.2%。`;
    } else if (personaId === "sourcing") {
      simulatedResponseText = `### 📦 供应链采销管家 (Sourcing AI) 备货及物理缺货拦截

Elena、财务总。我是您的供应链决策官。今日有两大供应链异常需要立刻派单：

1. **红牌断货拦截：【Ergonomic Mesh Task Chair S3 电脑椅】**
   * **当前仓储物理库存：4 把**。按照过去 48小时高热度销售惯性，预计将在2.5小时内被秒售空，起订备货期 (LT) 通常为 7 天。
   * **行动指令**：推荐立即向 **星联优质供应商A3组** 发起批量 200 把的极速对账询价单。可以拿 B2B 大客商专供 15% 折扣，快速补安全库存，避免大客户流失。
2. **白牌库存加速流控：【Aura Ambient LED 智能灯泡】**
   * **当前物理库存：520 只**。多仓积压占用流动现金较大，建议在内容中心 (Content) 启用 *“智能家居生活博客”* 进行爆款内容打折销售，腾出仓储物理面积。`;
    } else if (personaId === "finance") {
      simulatedResponseText = `### 💰 首席财务风控专家 (Finance AI) 资产安全及毛利核销审计

Elena 总裁，我是首席财务风控官。本周财务风险状况评估如下：

1. **大盘获利算力对账**：
   * **今日净毛利总计：¥5,480.00**（今日总交易 ¥12,580，均加税及清关），主推实木写字桌 (单价 ¥3200) 的单个货架毛利率仍维持在 62.5% 的星级优秀水准。
2. **资金抗坏账及关税风控**：
   * **欧盟共同体大区 (DE)** 汇率微调至 7.82。提醒注意下月执行的 12% 欧盟进口附加关税调整，可以提前利用 **Markets (供应链大国市场配置)** 中的“特批自主调价”额外调增 5% 标售价以完全对消税率成本。
   * **财务防重放警诫**：Stripe 接口流水握手稳定。沙盒支付重放拦截率已经连续 121 天维持在 100%，无大额错漏纠纷。`;
    } else if (personaId === "operation") {
      simulatedResponseText = `### ⚙️ 平台自动流转运维专员 (Operation AI) 接口及高可用网络分析

 Lead 开发者好，我是平台微服务运维官，以下是最新一期物理哨兵数据：

1. **接口延迟与 QPS 吞吐稳定性**：
   * 大盘 API 握手时延：**12ms (极致低延迟)**，全量 TLS 1.3 证书握手无多线程抖动，今日接口被境外 WMS 及客户单点成功调用 41,200 次。
2. **沙箱 Webhooks 事件拦截成功率**：
   * 模拟 Webhook 投递成功率：**94.8%**（部分沙箱由于超时产生了 503 异常重试并全部自愈）。
   * **调试指令**：若联调出现 401，建议到开发者中心一键重设 clientSecret 并配置 \`orders:write\` 进授权域。`;
    } else {
      simulatedResponseText = `### 📊 老板决策驾驶舱高级顾问 (Boss Cockpit AI) 全要素穿透性报告

Elena 总裁，我是您的决策机要顾问。今日全盘大局总结：

1. **核心电商数据诊断**：
   * 销售大盘走势强劲，今日实现高价值入账 **¥12,580.00**。新客成交漏斗转化率维持在 **4.8%**，在大宗写字桌大单提拉下，今日网店客单价高达 ¥1,797.10。
2. **资产效益与扩张建议**：
   * **应用扩展度**：我们的应用中心已接入 “AI SEO” 与 “WhatsApp 通知门网”。极大地激活了休眠流量和结账废弃漏斗。
   * **运营雷达建议**：
     * **椅子断货期在即 (仅4把)**：必须责令供应链今晚补货；
     * **去多币种多市场渗透**：迅速在 Markets 内把休眠的 **日本市场 (JP)** 指派至上架，并调配 -5% 促销低敏引流。`;
    }

    res.json({
      success: true,
      text: simulatedResponseText,
      persona: selectedPersona.name,
      origin: "fallback_expert_engine"
    });
  }
});

async function startServer() {
  // Vite & static file fallback setup
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Enterprise OS] Core ERP server listening on port ${PORT}`);
  });
}

startServer();
