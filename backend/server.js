// backend/server.js - 完整 mock 接口 & AI 助手机制

const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ====== 会话内存（LLM 上下文） ======
const sessions = new Map();

const openai =
  process.env.OPENAI_API_KEY &&
  new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });

// 工具函数：生成随机 9 位数字
const random9Digits = () =>
  Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join("");

// ====== 工具函数：客户 & 科技金融通用属性推导 ======
// 根据机构名称推断所属区域（省市，用于科技金融区域筛选）
function inferRegionFromOrg(org) {
  if (!org) return "";
  const regions = ["北京", "上海", "江苏", "浙江", "广东", "天津", "重庆", "湖北", "四川", "安徽", "山东", "河南"];
  const match = regions.find((r) => org.startsWith(r));
  return match || "";
}

// 根据行业推断对应的战略性新兴产业
function inferStrategicIndustryFromIndustry(industry) {
  if (!industry) return "";
  if (industry.includes("科技") || industry.includes("电子") || industry.includes("软件")) {
    return "新一代信息技术";
  }
  if (industry.includes("制造") || industry.includes("装备") || industry.includes("工程") || industry.includes("汽车")) {
    return "高端装备制造";
  }
  if (industry.includes("新材料")) {
    return "新材料";
  }
  if (industry.includes("生物") || industry.includes("医药") || industry.includes("医药制造")) {
    return "生物医药";
  }
  if (industry.includes("新能源") || industry.includes("绿色") || industry.includes("环保")) {
    return "新能源";
  }
  return "新一代信息技术";
}

// 按概率生成布尔值
function randomBool(probability = 0.5) {
  return Math.random() < probability;
}

// ====== 模拟数据：20 户客户 ======
// 其中 12 户为我行客户（isInHouse: true），8 户为非我行客户（isInHouse: false）
// 管户客户经理主要为“王客户经理”，数量略多一些
const customers = [
  {
    id: "c1",
    name: "上海某某实业有限公司",
    customerNo: random9Digits(),
    org: "上海分行营业部",
    level: "核心",
    levelTag: "core",
    industry: "制造业",
    scale: "中型企业",
    depositBalance: "3,000 万",
    loanBalance: "1.20 亿",
    accountType: "基本户",
    amlRiskLevel: "低风险",
    creditLimit: "1.50 亿",
    manager: "王客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9131************12",
      industryDetail: "制造业 · 专用设备制造",
      registeredCapital: "5,000 万人民币",
      branch: "上海分行营业部",
      grade: "核心客户",
      tags: ["重点授信", "结算活跃", "产业链上游"]
    }
  },
  {
    id: "c2",
    name: "苏州智联科技股份有限公司",
    customerNo: random9Digits(),
    org: "苏州分行科技支行",
    level: "重要",
    levelTag: "important",
    industry: "科技服务",
    scale: "小型企业",
    depositBalance: "1,800 万",
    loanBalance: "8,000 万",
    accountType: "一般结算户",
    amlRiskLevel: "中等风险",
    creditLimit: "8,000 万",
    manager: "王客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9132************34",
      industryDetail: "科技服务 · 软件与信息服务",
      registeredCapital: "8,000 万人民币",
      branch: "苏州支行",
      grade: "重要客户",
      tags: ["科技园区", "贸易融资活跃"]
    }
  },
  {
    id: "c3",
    name: "杭州恒信集团有限公司",
    customerNo: random9Digits(),
    org: "杭州分行营业部",
    level: "一般",
    levelTag: "normal",
    industry: "综合集团",
    scale: "大型企业",
    depositBalance: "5,200 万",
    loanBalance: "2.00 亿",
    accountType: "基本户",
    amlRiskLevel: "低风险",
    creditLimit: "2.00 亿",
    manager: "王客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9133************56",
      industryDetail: "综合集团",
      registeredCapital: "1 亿人民币",
      branch: "杭州分行营业部",
      grade: "一般客户",
      tags: ["交叉营销", "结算量大"]
    }
  },
  {
    id: "c4",
    name: "南京远航物流有限公司",
    customerNo: random9Digits(),
    org: "南京分行营业部",
    level: "一般",
    levelTag: "normal",
    industry: "物流运输",
    scale: "中型企业",
    depositBalance: "1,200 万",
    loanBalance: "6,500 万",
    accountType: "一般结算户",
    amlRiskLevel: "中等风险",
    creditLimit: "7,000 万",
    manager: "王客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9132************78",
      industryDetail: "交通运输 · 物流",
      registeredCapital: "3,000 万人民币",
      branch: "南京分行营业部",
      grade: "一般客户",
      tags: ["跨境结算", "票据融资"]
    }
  },
  {
    id: "c5",
    name: "深圳创新电子科技有限公司",
    customerNo: random9Digits(),
    org: "深圳高新支行",
    level: "重要",
    levelTag: "important",
    industry: "制造业",
    scale: "中型企业",
    depositBalance: "2,600 万",
    loanBalance: "9,500 万",
    accountType: "基本户",
    amlRiskLevel: "中等风险",
    creditLimit: "1.00 亿",
    manager: "王客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9144************11",
      industryDetail: "制造业 · 电子元件制造",
      registeredCapital: "6,000 万人民币",
      branch: "深圳高新支行",
      grade: "重要客户",
      tags: ["科技园区", "应收账款质押"]
    }
  },
  {
    id: "c6",
    name: "天津港务集团有限公司",
    customerNo: random9Digits(),
    org: "天津分行港口支行",
    level: "核心",
    levelTag: "core",
    industry: "港口物流",
    scale: "大型企业",
    depositBalance: "8,800 万",
    loanBalance: "3.50 亿",
    accountType: "基本户",
    amlRiskLevel: "低风险",
    creditLimit: "4.00 亿",
    manager: "张客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9112************22",
      industryDetail: "交通运输 · 港口",
      registeredCapital: "5 亿人民币",
      branch: "天津港口支行",
      grade: "核心客户",
      tags: ["集团客户", "结算量巨大"]
    }
  },
  {
    id: "c7",
    name: "重庆山河建设工程有限公司",
    customerNo: random9Digits(),
    org: "重庆分行工程支行",
    level: "一般",
    levelTag: "normal",
    industry: "建筑工程",
    scale: "中型企业",
    depositBalance: "1,500 万",
    loanBalance: "7,800 万",
    accountType: "一般结算户",
    amlRiskLevel: "中等风险",
    creditLimit: "8,000 万",
    manager: "张客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9150************33",
      industryDetail: "建筑业 · 房屋建筑工程",
      registeredCapital: "4,000 万人民币",
      branch: "重庆工程支行",
      grade: "一般客户",
      tags: ["工程保证金", "保函业务"]
    }
  },
  {
    id: "c8",
    name: "成都锦程文化传媒有限公司",
    customerNo: random9Digits(),
    org: "成都分行文创支行",
    level: "一般",
    levelTag: "normal",
    industry: "文化传媒",
    scale: "小型企业",
    depositBalance: "600 万",
    loanBalance: "2,500 万",
    accountType: "一般结算户",
    amlRiskLevel: "中等风险",
    creditLimit: "3,000 万",
    manager: "王客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9151************44",
      industryDetail: "文化传媒",
      registeredCapital: "2,000 万人民币",
      branch: "成都文创支行",
      grade: "一般客户",
      tags: ["文创产业", "票据贴现"]
    }
  },
  {
    id: "c9",
    name: "广州华南进出口贸易有限公司",
    customerNo: random9Digits(),
    org: "广州分行自贸支行",
    level: "重要",
    levelTag: "important",
    industry: "批发零售",
    scale: "中型企业",
    depositBalance: "2,200 万",
    loanBalance: "6,200 万",
    accountType: "一般结算户",
    amlRiskLevel: "中等偏高",
    creditLimit: "7,000 万",
    manager: "王客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9144************55",
      industryDetail: "批发和零售 · 进出口贸易",
      registeredCapital: "4,500 万人民币",
      branch: "广州自贸支行",
      grade: "重要客户",
      tags: ["进出口贸易", "跨境结算"]
    }
  },
  {
    id: "c10",
    name: "武汉星河生物医药有限公司",
    customerNo: random9Digits(),
    org: "武汉分行高新支行",
    level: "重要",
    levelTag: "important",
    industry: "生物医药",
    scale: "中型企业",
    depositBalance: "1,900 万",
    loanBalance: "5,500 万",
    accountType: "一般结算户",
    amlRiskLevel: "中等风险",
    creditLimit: "6,000 万",
    manager: "王客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9142************66",
      industryDetail: "医药制造 · 生物制品",
      registeredCapital: "5,000 万人民币",
      branch: "武汉高新支行",
      grade: "重要客户",
      tags: ["科创企业", "知识产权质押"]
    }
  },
  {
    id: "c11",
    name: "合肥锦绣服装有限公司",
    customerNo: random9Digits(),
    org: "合肥分行营业部",
    level: "一般",
    levelTag: "normal",
    industry: "制造业",
    scale: "小型企业",
    depositBalance: "400 万",
    loanBalance: "1,800 万",
    accountType: "一般结算户",
    amlRiskLevel: "中等风险",
    creditLimit: "2,000 万",
    manager: "王客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9134************77",
      industryDetail: "制造业 · 纺织服装",
      registeredCapital: "1,500 万人民币",
      branch: "合肥分行营业部",
      grade: "一般客户",
      tags: ["小微企业", "税贷产品"]
    }
  },
  {
    id: "c12",
    name: "青岛海韵冷链物流有限公司",
    customerNo: random9Digits(),
    org: "青岛分行物流支行",
    level: "一般",
    levelTag: "normal",
    industry: "物流运输",
    scale: "中型企业",
    depositBalance: "900 万",
    loanBalance: "3,200 万",
    accountType: "一般结算户",
    amlRiskLevel: "中等风险",
    creditLimit: "3,500 万",
    manager: "王客户经理",
    isInHouse: true,
    baseInfo: {
      unifiedCode: "9137************88",
      industryDetail: "交通运输 · 冷链物流",
      registeredCapital: "3,500 万人民币",
      branch: "青岛物流支行",
      grade: "一般客户",
      tags: ["冷链物流", "贸易融资"]
    }
  },
  // ===== 非我行客户（8 户） =====
  {
    id: "c13",
    name: "北京华北能源集团有限公司",
    customerNo: random9Digits(),
    org: "他行北京分行",
    level: "潜在",
    levelTag: "potential",
    industry: "能源电力",
    scale: "大型企业",
    depositBalance: "-",
    loanBalance: "-",
    accountType: "-",
    amlRiskLevel: "未知",
    creditLimit: "-",
    manager: "他行客户经理",
    isInHouse: false,
    baseInfo: {
      unifiedCode: "9111************01",
      industryDetail: "电力、热力生产和供应业",
      registeredCapital: "10 亿人民币",
      branch: "他行北京分行",
      grade: "潜在客户",
      tags: ["集团客户", "能源产业链"]
    }
  },
  {
    id: "c14",
    name: "上海东方国际航运有限公司",
    customerNo: random9Digits(),
    org: "他行上海分行",
    level: "潜在",
    levelTag: "potential",
    industry: "航运物流",
    scale: "大型企业",
    depositBalance: "-",
    loanBalance: "-",
    accountType: "-",
    amlRiskLevel: "未知",
    creditLimit: "-",
    manager: "他行客户经理",
    isInHouse: false,
    baseInfo: {
      unifiedCode: "9131************02",
      industryDetail: "水上运输业",
      registeredCapital: "8 亿人民币",
      branch: "他行上海分行",
      grade: "潜在客户",
      tags: ["航运", "跨境结算需求"]
    }
  },
  {
    id: "c15",
    name: "深圳前海创新投资有限公司",
    customerNo: random9Digits(),
    org: "他行深圳分行",
    level: "潜在",
    levelTag: "potential",
    industry: "金融服务",
    scale: "中型企业",
    depositBalance: "-",
    loanBalance: "-",
    accountType: "-",
    amlRiskLevel: "未知",
    creditLimit: "-",
    manager: "他行客户经理",
    isInHouse: false,
    baseInfo: {
      unifiedCode: "9144************03",
      industryDetail: "非货币金融服务",
      registeredCapital: "2 亿人民币",
      branch: "他行深圳分行",
      grade: "潜在客户",
      tags: ["投融资", "资产管理"]
    }
  },
  {
    id: "c16",
    name: "杭州西湖文旅发展集团有限公司",
    customerNo: random9Digits(),
    org: "他行杭州分行",
    level: "潜在",
    levelTag: "potential",
    industry: "文旅服务",
    scale: "大型企业",
    depositBalance: "-",
    loanBalance: "-",
    accountType: "-",
    amlRiskLevel: "未知",
    creditLimit: "-",
    manager: "他行客户经理",
    isInHouse: false,
    baseInfo: {
      unifiedCode: "9133************04",
      industryDetail: "旅游业",
      registeredCapital: "5 亿人民币",
      branch: "他行杭州分行",
      grade: "潜在客户",
      tags: ["文旅项目", "消费金融场景"]
    }
  },
  {
    id: "c17",
    name: "成都天府新能源科技有限公司",
    customerNo: random9Digits(),
    org: "他行成都分行",
    level: "潜在",
    levelTag: "potential",
    industry: "新能源",
    scale: "中型企业",
    depositBalance: "-",
    loanBalance: "-",
    accountType: "-",
    amlRiskLevel: "未知",
    creditLimit: "-",
    manager: "他行客户经理",
    isInHouse: false,
    baseInfo: {
      unifiedCode: "9151************05",
      industryDetail: "新能源技术服务",
      registeredCapital: "3 亿人民币",
      branch: "他行成都分行",
      grade: "潜在客户",
      tags: ["绿色金融", "碳资产"]
    }
  },
  {
    id: "c18",
    name: "广州岭南冷链仓储有限公司",
    customerNo: random9Digits(),
    org: "他行广州分行",
    level: "潜在",
    levelTag: "potential",
    industry: "物流仓储",
    scale: "中型企业",
    depositBalance: "-",
    loanBalance: "-",
    accountType: "-",
    amlRiskLevel: "未知",
    creditLimit: "-",
    manager: "他行客户经理",
    isInHouse: false,
    baseInfo: {
      unifiedCode: "9144************06",
      industryDetail: "仓储业",
      registeredCapital: "1 亿人民币",
      branch: "他行广州分行",
      grade: "潜在客户",
      tags: ["冷链仓储", "贸易背景"]
    }
  },
  {
    id: "c19",
    name: "武汉江城环保工程有限公司",
    customerNo: random9Digits(),
    org: "他行武汉分行",
    level: "潜在",
    levelTag: "potential",
    industry: "环保工程",
    scale: "中型企业",
    depositBalance: "-",
    loanBalance: "-",
    accountType: "-",
    amlRiskLevel: "未知",
    creditLimit: "-",
    manager: "他行客户经理",
    isInHouse: false,
    baseInfo: {
      unifiedCode: "9142************07",
      industryDetail: "生态保护和环境治理业",
      registeredCapital: "1.5 亿人民币",
      branch: "他行武汉分行",
      grade: "潜在客户",
      tags: ["环保项目", "绿色金融"]
    }
  },
  {
    id: "c20",
    name: "西安丝路跨境电商有限公司",
    customerNo: random9Digits(),
    org: "他行西安分行",
    level: "潜在",
    levelTag: "potential",
    industry: "跨境电商",
    scale: "中型企业",
    depositBalance: "-",
    loanBalance: "-",
    accountType: "-",
    amlRiskLevel: "未知",
    creditLimit: "-",
    manager: "他行客户经理",
    isInHouse: false,
    baseInfo: {
      unifiedCode: "9161************08",
      industryDetail: "互联网和相关服务",
      registeredCapital: "8,000 万人民币",
      branch: "他行西安分行",
      grade: "潜在客户",
      tags: ["跨境电商", "外汇结算"]
    }
  }
];

// 为客户中心的 20 户企业补充"科技金融模块"需要的属性，使其与科创金融模块使用的数据结构一致
customers.forEach((c) => {
  // 客户详情页需要的字段
  // 首次开立账户日期（随机生成2020-2024年间的日期）
  const accountYear = 2020 + Math.floor(Math.random() * 5);
  const accountMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
  const accountDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
  c.firstAccountDate = `${accountYear}-${accountMonth}-${accountDay}`;
  
  // 地址（根据org生成对应的地址）
  const addressMap = {
    "上海": "上海市浦东新区陆家嘴金融贸易区世纪大道1000号",
    "苏州": "江苏省苏州市工业园区星海街200号",
    "杭州": "浙江省杭州市西湖区文三路259号",
    "南京": "江苏省南京市建邺区江东中路100号",
    "深圳": "广东省深圳市南山区科技园南区深南大道9988号",
    "天津": "天津市滨海新区塘沽街道新港路88号",
    "重庆": "重庆市渝中区解放碑步行街1号",
    "成都": "四川省成都市锦江区春熙路128号",
    "武汉": "湖北省武汉市武昌区中南路99号",
    "西安": "陕西省西安市雁塔区高新一路2号"
  };
  const region = c.org.match(/上海|苏州|杭州|南京|深圳|天津|重庆|成都|武汉|西安/)?.[0] || "上海";
  c.address = addressMap[region] || addressMap["上海"];
  
  // 企业成立日期（随机生成2015-2020年间的日期）
  const establishYear = 2015 + Math.floor(Math.random() * 6);
  const establishMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
  const establishDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
  c.establishmentDate = `${establishYear}-${establishMonth}-${establishDay}`;
  
  // 评定时间（随机生成2024-2025年间的日期）
  const assessYear = 2024 + Math.floor(Math.random() * 2);
  const assessMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
  const assessDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
  c.assessmentDate = `${assessYear}-${assessMonth}-${assessDay}`;
  
  // 区域 & 战略性新兴产业
  c.region = inferRegionFromOrg(c.org);
  c.strategicIndustry = inferStrategicIndustryFromIndustry(c.industry);

  // 企业类型 & 规模（沿用现有规模字段）
  c.enterpriseType = "有限责任公司";
  c.enterpriseScale = c.scale || "中型企业";

  // 融资信息
  c.hasFinancing = randomBool(0.7);
  c.hasRecentFinancing = c.hasFinancing && randomBool(0.5);
  c.latestFinancingRound = c.hasFinancing
    ? ["种子轮", "天使轮", "A轮", "B轮", "C轮", "D轮及以上"][
        Math.floor(Math.random() * 6)
      ]
    : "";

  // 企业榜单
  c.isGlobal500 = randomBool(0.05);
  c.isChina500 = !c.isGlobal500 && randomBool(0.1);

  // 科技资质
  const possibleTechQuals = ["高新技术企业", "科技型中小企业", "专精特新企业"];
  const techQualCount = Math.floor(Math.random() * 3); // 0-2 个
  const techQuals = [];
  const pool = [...possibleTechQuals];
  for (let i = 0; i < techQualCount && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    techQuals.push(pool.splice(idx, 1)[0]);
  }
  c.techQualifications = techQuals;

  // 科技成果
  c.hasPatents = randomBool(0.6);
  c.hasInventionPatents = c.hasPatents && randomBool(0.5);
  c.hasCollaborationPatents = c.hasPatents && randomBool(0.4);
  c.hasRecentPatentApplications = randomBool(0.5);
  c.hasPatentIntensiveProducts = c.hasPatents && randomBool(0.5);
  c.hasRecentPatentGrants = c.hasRecentPatentApplications && randomBool(0.5);

  // 成果转化
  c.hasHighValuePatents = c.hasPatents && randomBool(0.4);
  c.hasPatentLicensing = c.hasPatents && randomBool(0.4);
  c.hasMillionValuePatents = c.hasHighValuePatents && randomBool(0.5);
  c.hasPledgedPatents = c.hasPatents && randomBool(0.4);
  c.hasPledgedPatentsBefore =
    c.hasPledgedPatents || (c.hasPatents && randomBool(0.3));

  // 产业排名 & 科技力评分
  c.industryRanking = randomBool(0.5) ? "nationalTop50" : "provincialTop50";
  c.techStrengthScore = Math.floor(Math.random() * 101);

  // 人才相关
  c.hasNewInventors = randomBool(0.4);
  const talentAwardsList = ["国家科技进步奖", "省部级科技奖", "行业技术奖"];
  c.talentAwards = randomBool(0.3)
    ? [talentAwardsList[Math.floor(Math.random() * talentAwardsList.length)]]
    : [];

  // 工商信息
  c.businessInfo = {
    // 工商注册号（15位数字）
    registrationNumber: Array.from({ length: 15 }, () => Math.floor(Math.random() * 10)).join(""),
    // 统一社会信用代码（18位，已存在baseInfo.unifiedCode，这里使用完整格式）
    unifiedSocialCreditCode: c.baseInfo?.unifiedCode?.replace(/\*/g, () => Math.floor(Math.random() * 10).toString()) || 
      Array.from({ length: 18 }, () => {
        const chars = "0123456789ABCDEFGHJKLMNPQRTUWXY";
        return chars[Math.floor(Math.random() * chars.length)];
      }).join(""),
    // 实缴资金（可能为空）
    paidInCapital: randomBool(0.7) ? `${(Math.floor(Math.random() * 50) + 10) * 10}万人民币` : "",
    // 登记机关（根据org推断）
    registrationAuthority: region === "上海" ? "上海市市场监督管理局" :
      region === "苏州" ? "苏州市市场监督管理局" :
      region === "杭州" ? "杭州市市场监督管理局" :
      region === "南京" ? "南京市市场监督管理局" :
      region === "深圳" ? "深圳市市场监督管理局" :
      region === "天津" ? "天津市市场监督管理局" :
      region === "重庆" ? "重庆市市场监督管理局" :
      region === "成都" ? "成都市市场监督管理局" :
      region === "武汉" ? "武汉市市场监督管理局" :
      region === "西安" ? "西安市市场监督管理局" :
      `${region}市市场监督管理局`,
    // 所属行业（已存在industry，这里使用详细行业）
    industry: c.baseInfo?.industryDetail || c.industry || "其他",
    // 组织机构代码（统一社会信用代码的第9-17位）
    organizationCode: "",
    // 人员规模（随机生成）
    staffSize: Math.floor(Math.random() * 200) + 20,
    // 法定代表人（随机生成姓名）
    legalRepresentative: ["张伟", "王芳", "李娜", "刘强", "陈静", "杨洋", "赵敏", "周杰", "吴磊", "郑爽"][Math.floor(Math.random() * 10)],
    // 营业期限
    businessDuration: {
      start: c.establishmentDate,
      end: "长期"
    },
    // 企业类型
    enterpriseType: c.enterpriseType || "有限责任公司(自然人投资或控股)",
    // 注册地址
    registeredAddress: c.address,
    // 经营范围
    businessScope: {
      general: [
        "智能无人飞行器制造",
        "安全设备制造",
        "通信设备制造",
        "专用设备制造（不含许可类专业设备制造）",
        "雷达及配套设备制造",
        "光通信设备制造",
        "计算机软硬件及外围设备制造",
        "涂装设备制造",
        "智能无人飞行器销售",
        "卫星导航多模式增强应用服务系统集成",
        "智能车载设备销售",
        "光通信设备销售",
        "安全设备销售",
        "计算机及通信设备租赁",
        "人工智能应用软件开发",
        "技术服务、技术开发、技术咨询、技术交流、技术转让、技术推广",
        "信息技术咨询服务",
        "软件外包服务",
        "工程和技术研究和试验发展",
        "信息系统集成服务",
        "信息咨询服务（不含许可类信息咨询服务）",
        "货物进出口",
        "技术进出口",
        "计算机系统服务",
        "机械设备销售",
        "机械设备租赁",
        "机械设备研发",
        "安全技术防范系统设计施工服务",
        "数字视频监控系统销售",
        "电子产品销售",
        "金属材料制造",
        "金属材料销售",
        "企业管理咨询",
        "建筑材料销售",
        "建筑装饰材料销售",
        "社会经济咨询服务",
        "广告设计、代理",
        "广告制作",
        "软件开发",
        "信息系统运行维护服务",
        "卫星导航服务",
        "计算机软硬件及辅助设备零售",
        "充电控制设备租赁",
        "光伏发电设备租赁",
        "智能车载设备制造",
        "人工智能硬件销售",
        "软件销售",
        "广告发布",
        "涂料销售（不含危险化学品）",
        "涂料制造（不含危险化学品）",
        "新材料技术研发",
        "电子元器件与机电组件设备销售",
        "涂装设备销售"
      ],
      licensed: [
        "人防工程防护设备制造（依法须经批准的项目，经相关部门批准后方可开展经营活动，具体经营项目以审批结果为准）"
      ]
    }
  };
  
  // 设置组织机构代码（统一社会信用代码的第9-17位，共9位）
  if (c.businessInfo.unifiedSocialCreditCode && c.businessInfo.unifiedSocialCreditCode.length >= 17) {
    c.businessInfo.organizationCode = c.businessInfo.unifiedSocialCreditCode.substring(8, 17);
  }
});

// ====== 待办任务（首页 & 底部卡片用） ======
const todoTasks = [
  {
    id: "t1",
    title: "到期贷款客户回访",
    customerName: "上海某某实业有限公司",
    deadline: "今日 16:00",
    priority: "high"
  },
  {
    id: "t2",
    title: "客户授信尽调",
    customerName: "苏州智联科技股份有限公司",
    deadline: "今日 18:00",
    priority: "high"
  },
  {
    id: "t3",
    title: "年审材料收集",
    customerName: "杭州恒信集团有限公司",
    deadline: "明日",
    priority: "low"
  },
  {
    id: "t4",
    title: "授信额度调整审批",
    customerName: "深圳创新电子科技有限公司",
    deadline: "2 天内",
    priority: "high"
  },
  {
    id: "t5",
    title: "客户风险评估更新",
    customerName: "南京远航物流有限公司",
    deadline: "3 天内",
    priority: "medium"
  },
  {
    id: "t6",
    title: "合同续签材料准备",
    customerName: "天津港务集团有限公司",
    deadline: "5 天后",
    priority: "medium"
  },
  {
    id: "t7",
    title: "客户拜访记录录入",
    customerName: "广州华南进出口贸易有限公司",
    deadline: "10 天后",
    priority: "low"
  },
  {
    id: "t8",
    title: "贷后检查报告提交",
    customerName: "武汉星河生物医药有限公司",
    deadline: "15 天后",
    priority: "high"
  }
];

// ====== 首页提醒 & 业绩概览 ======
const alerts = [
  {
    id: "a1",
    time: "09:15",
    title: "三家对公客户授信即将到期",
    description: "建议提前安排客户沟通，推动续授信或还款方案。"
  },
  {
    id: "a2",
    time: "10:30",
    title: "重点客户资金大额变动",
    description: "上海某某实业有限公司账户出现大额跨行转出。"
  },
  {
    id: "a3",
    time: "11:20",
    title: "本周营销任务完成率 65%",
    description: "尚有 3 户目标客户未完成拜访记录登记。"
  },
  {
    id: "a4",
    time: "13:45",
    title: "新客户开户申请待审核",
    description: "苏州智联科技股份有限公司提交了基本户开户申请，需在今日完成审核。"
  },
  {
    id: "a5",
    time: "14:10",
    title: "风险客户预警提醒",
    description: "南京远航物流有限公司贷款逾期3天，建议及时跟进处理。"
  },
  {
    id: "a6",
    time: "15:30",
    title: "客户信息变更待确认",
    description: "杭州恒信集团有限公司法人代表信息发生变更，需要客户经理确认并更新系统。"
  },
  {
    id: "a7",
    time: "16:00",
    title: "授信额度使用率超80%",
    description: "深圳创新电子科技有限公司授信额度使用率已达85%，建议关注客户资金需求。"
  },
  {
    id: "a8",
    time: "全天",
    title: "本月新增客户目标进度",
    description: "当前新增客户 18 户，完成率 60%，距离月度目标还差 12 户。"
  }
];

const performanceSummary = {
  monthDepositAvg: { value: "2.35 亿", change: "+8.2%" },
  monthLoanBalance: { value: "4.80 亿", change: "+1.5%" },
  newCustomers: { value: "23 户", completion: "76%" },
  riskCustomers: { value: "3 户", change: "-1 户" }
};

// ====== 营销中心 mock 数据 ======
const marketingTasks = [
  {
    id: "m1",
    name: "普惠贷款产品推介",
    target: "10 户小微企业",
    deadline: "本周五",
    status: "processing" // processing / planned / finished
  },
  {
    id: "m2",
    name: "跨境结算产品交叉营销",
    target: "5 户外贸企业",
    deadline: "12-15",
    status: "planned"
  },
  {
    id: "m3",
    name: "存量贷款客户利率重定价沟通",
    target: "3 户核心客户",
    deadline: "12-20",
    status: "finished"
  }
];

const marketingKanban = {
  lead: [
    {
      id: "mk1",
      title: "2025 年冬季对公存款提升",
      meta: "线索 35 条 · 转化率 18%"
    },
    {
      id: "mk2",
      title: "科技企业园区走访",
      meta: "线索 12 条 · 转化率 25%"
    }
  ],
  visiting: [
    {
      id: "mk3",
      title: "重点制造业客户专项营销",
      meta: "拜访 8 户 · 意向 3 户"
    }
  ],
  signed: [
    {
      id: "mk4",
      title: "跨境结算产品推广",
      meta: "签约 5 户 · 手续费收入↑"
    }
  ]
};

const touchOptions = {
  channels: ["电话沟通", "线下拜访", "邮件推送", "视频会议"]
};

const marketingSegments = {
  tagAnalysis: null, // 将在后面生成
  sciTech: (() => {
    // 生成50户科创企业数据
    const regions = ["北京", "上海", "广东", "江苏", "浙江"];
    const strategicIndustries = ["新一代信息技术", "高端装备制造", "新材料", "生物医药", "新能源"];
    const enterpriseTypes = ["有限责任公司", "股份有限公司", "国有企业", "民营企业"];
    const enterpriseScales = ["大型企业", "中型企业", "小型企业", "微型企业"];
    const financingRounds = ["种子轮", "天使轮", "A轮", "B轮", "C轮", "D轮及以上"];
    const techQualifications = ["高新技术企业", "科技型中小企业", "专精特新企业"];
    const talentAwardsList = ["国家科技进步奖", "省部级科技奖", "行业技术奖"];
    const stages = ["初创型科创企业", "成长型科创企业", "成熟型科创企业"];
    const needs = [
      "研发投入、知识产权质押融资",
      "天使轮融资、技术研发贷款",
      "设备采购融资、供应链金融",
      "研发资金、专利质押贷款",
      "数据中心建设、技术升级融资",
      "生产线扩建、绿色金融产品",
      "产能扩张、设备融资租赁",
      "技术成果转化、产业化融资"
    ];
    const tagOptions = [
      ["科技园区", "软件服务"],
      ["人工智能", "科技园区"],
      ["智能制造", "高端装备"],
      ["生物医药", "科技园区"],
      ["云计算", "软件服务"],
      ["新能源", "绿色低碳"],
      ["集成电路", "科技园区"],
      ["新材料", "高端制造"],
      ["大数据", "人工智能"],
      ["物联网", "智能硬件"]
    ];

    const enterprises = [];
    const companyNames = [
      "苏州智联科技", "上海人工智能创新", "深圳智能制造", "北京生物医药研发",
      "杭州云计算技术", "成都新能源科技", "南京集成电路设计", "广州新材料科技",
      "武汉光电子技术", "西安航空航天", "重庆汽车智能", "天津生物技术",
      "长沙新材料研发", "合肥量子科技", "厦门软件服务", "青岛海洋科技",
      "大连装备制造", "沈阳机器人技术", "长春汽车电子", "哈尔滨生物工程",
      "济南新材料科技", "郑州智能装备", "石家庄生物医药", "太原新能源技术",
      "呼和浩特生态科技", "银川现代农业", "乌鲁木齐新能源", "兰州新材料",
      "西宁生态科技", "拉萨高原科技", "昆明生物医药", "贵阳大数据",
      "南宁智能制造", "海口海洋科技", "福州软件服务", "南昌新材料",
      "合肥量子通信", "杭州人工智能", "苏州纳米技术", "无锡物联网",
      "常州智能制造", "南通新材料", "扬州生物医药", "镇江新能源",
      "泰州医药科技", "盐城环保科技", "徐州装备制造", "宿迁电商科技",
      "连云港海洋科技", "淮安新材料", "南京软件服务"
    ];

    for (let i = 0; i < 50; i++) {
      const region = regions[Math.floor(Math.random() * regions.length)];
      const strategicIndustry = strategicIndustries[Math.floor(Math.random() * strategicIndustries.length)];
      const enterpriseType = enterpriseTypes[Math.floor(Math.random() * enterpriseTypes.length)];
      const enterpriseScale = enterpriseScales[Math.floor(Math.random() * enterpriseScales.length)];
      const stage = stages[Math.floor(Math.random() * stages.length)];
      const need = needs[Math.floor(Math.random() * needs.length)];
      const tags = tagOptions[Math.floor(Math.random() * tagOptions.length)];

      // 随机生成融资信息
      const hasFinancing = Math.random() > 0.3;
      const hasRecentFinancing = hasFinancing && Math.random() > 0.5;
      const latestFinancingRound = hasFinancing 
        ? financingRounds[Math.floor(Math.random() * financingRounds.length)]
        : "";

      // 随机生成企业榜单
      const isGlobal500 = Math.random() > 0.95;
      const isChina500 = Math.random() > 0.9;

      // 随机生成科技资质（1-3个）
      const techQualCount = Math.floor(Math.random() * 3) + 1;
      const techQualificationsList = [];
      const availableQuals = [...techQualifications];
      for (let j = 0; j < techQualCount && availableQuals.length > 0; j++) {
        const idx = Math.floor(Math.random() * availableQuals.length);
        techQualificationsList.push(availableQuals.splice(idx, 1)[0]);
      }

      // 随机生成科技成果
      const hasPatents = Math.random() > 0.2;
      const hasInventionPatents = hasPatents && Math.random() > 0.4;
      const hasCollaborationPatents = hasPatents && Math.random() > 0.6;
      const hasRecentPatentApplications = Math.random() > 0.5;
      const hasPatentIntensiveProducts = hasPatents && Math.random() > 0.5;
      const hasRecentPatentGrants = hasRecentPatentApplications && Math.random() > 0.6;

      // 随机生成成果转化
      const hasHighValuePatents = hasPatents && Math.random() > 0.6;
      const hasPatentLicensing = hasPatents && Math.random() > 0.7;
      const hasMillionValuePatents = hasHighValuePatents && Math.random() > 0.5;
      const hasPledgedPatents = hasPatents && Math.random() > 0.7;
      const hasPledgedPatentsBefore = hasPledgedPatents || (hasPatents && Math.random() > 0.8);

      // 随机生成产业排名
      const industryRanking = Math.random() > 0.5 ? "nationalTop50" : "provincialTop50";

      // 随机生成科技力评分（0-100）
      const techStrengthScore = Math.floor(Math.random() * 101);

      // 随机生成人才信息
      const hasNewInventors = Math.random() > 0.6;
      const talentAwards = Math.random() > 0.7 
        ? [talentAwardsList[Math.floor(Math.random() * talentAwardsList.length)]]
        : [];

      // 为科创金融企业补充客户中心所需的属性字段，使数据结构与 customers 对齐
      const levelOptions = [
        { level: "核心", levelTag: "core" },
        { level: "重要", levelTag: "important" },
        { level: "一般", levelTag: "normal" }
      ];
      const levelInfo =
        levelOptions[Math.floor(Math.random() * levelOptions.length)];

      const industry =
        strategicIndustry === "生物医药"
          ? "生物医药"
          : strategicIndustry === "新材料"
          ? "新材料"
          : strategicIndustry === "新能源"
          ? "新能源"
          : "科技服务";

      const scaleMap = {
        大型企业: "大型企业",
        中型企业: "中型企业",
        小型企业: "小型企业",
        微型企业: "小型企业"
      };

      const accountType =
        Math.random() > 0.5 ? "基本户" : "一般结算户";
      const amlRiskLevel = randomBool(0.7)
        ? "低风险"
        : randomBool(0.5)
        ? "中等风险"
        : "中等偏高";

      // 前20户为我行客户，后30户为非我行客户
      const isInHouse = i < 20;
      
      // 只有我行客户才有存款余额、贷款余额和授信额度
      const depositBalance = isInHouse 
        ? `${(Math.floor(Math.random() * 80) + 20)
            .toString()
            .replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",")} 万`
        : null;
      const loanBalance = isInHouse
        ? `${(Math.floor(Math.random() * 250) + 50)
            .toString()
            .replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",")} 万`
        : null;
      const creditLimit = isInHouse
        ? `${(Math.floor(Math.random() * 300) + 100)
            .toString()
            .replace(/\\B(?=(\\d{3})+(?!\\d))/g, ",")} 万`
        : null;

      const manager = isInHouse
        ? (Math.random() > 0.6 ? "张客户经理" : "王客户经理")
        : null;

      // 客户详情页需要的字段
      // 首次开立账户日期（随机生成2020-2024年间的日期）
      const accountYear = 2020 + Math.floor(Math.random() * 5);
      const accountMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
      const accountDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
      const firstAccountDate = `${accountYear}-${accountMonth}-${accountDay}`;
      
      // 地址（根据region生成对应的地址）
      const addressMap = {
        "北京": "北京市海淀区中关村大街1号",
        "上海": "上海市浦东新区张江高科技园区科苑路399号",
        "广东": "广东省深圳市南山区科技园南区深南大道9988号",
        "江苏": "江苏省南京市建邺区江东中路100号",
        "浙江": "浙江省杭州市西湖区文三路259号"
      };
      const address = addressMap[region] || "上海市浦东新区张江高科技园区科苑路399号";
      
      // 企业成立日期（随机生成2015-2020年间的日期）
      const establishYear = 2015 + Math.floor(Math.random() * 6);
      const establishMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
      const establishDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
      const establishmentDate = `${establishYear}-${establishMonth}-${establishDay}`;
      
      // 评定时间（随机生成2024-2025年间的日期）
      const assessYear = 2024 + Math.floor(Math.random() * 2);
      const assessMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
      const assessDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
      const assessmentDate = `${assessYear}-${assessMonth}-${assessDay}`;

      // 生成统一社会信用代码
      const unifiedCode = `91${Math.floor(Math.random() * 90 + 10)}${Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join("")}${Math.floor(Math.random() * 90 + 10)}`;
      
      // 工商信息
      const businessInfo = {
        // 工商注册号（15位数字）
        registrationNumber: Array.from({ length: 15 }, () => Math.floor(Math.random() * 10)).join(""),
        // 统一社会信用代码（18位）
        unifiedSocialCreditCode: unifiedCode,
        // 实缴资金（可能为空）
        paidInCapital: Math.random() > 0.3 ? `${(Math.floor(Math.random() * 50) + 10) * 10}万人民币` : "",
        // 登记机关（根据region推断）
        registrationAuthority: region === "北京" ? "北京市市场监督管理局" :
          region === "上海" ? "上海市市场监督管理局" :
          region === "广东" ? "广东省深圳市市场监督管理局" :
          region === "江苏" ? "江苏省南京市市场监督管理局" :
          region === "浙江" ? "浙江省杭州市市场监督管理局" :
          `${region}市市场监督管理局`,
        // 所属行业
        industry: industry || "其他",
        // 组织机构代码（统一社会信用代码的第9-17位）
        organizationCode: unifiedCode.substring(8, 17),
        // 人员规模（随机生成）
        staffSize: Math.floor(Math.random() * 200) + 20,
        // 法定代表人（随机生成姓名）
        legalRepresentative: ["张伟", "王芳", "李娜", "刘强", "陈静", "杨洋", "赵敏", "周杰", "吴磊", "郑爽"][Math.floor(Math.random() * 10)],
        // 营业期限
        businessDuration: {
          start: establishmentDate,
          end: "长期"
        },
        // 企业类型
        enterpriseType: enterpriseType || "有限责任公司(自然人投资或控股)",
        // 注册地址
        registeredAddress: address,
        // 经营范围
        businessScope: {
          general: [
            "智能无人飞行器制造",
            "安全设备制造",
            "通信设备制造",
            "专用设备制造（不含许可类专业设备制造）",
            "雷达及配套设备制造",
            "光通信设备制造",
            "计算机软硬件及外围设备制造",
            "涂装设备制造",
            "智能无人飞行器销售",
            "卫星导航多模式增强应用服务系统集成",
            "智能车载设备销售",
            "光通信设备销售",
            "安全设备销售",
            "计算机及通信设备租赁",
            "人工智能应用软件开发",
            "技术服务、技术开发、技术咨询、技术交流、技术转让、技术推广",
            "信息技术咨询服务",
            "软件外包服务",
            "工程和技术研究和试验发展",
            "信息系统集成服务",
            "信息咨询服务（不含许可类信息咨询服务）",
            "货物进出口",
            "技术进出口",
            "计算机系统服务",
            "机械设备销售",
            "机械设备租赁",
            "机械设备研发",
            "安全技术防范系统设计施工服务",
            "数字视频监控系统销售",
            "电子产品销售",
            "金属材料制造",
            "金属材料销售",
            "企业管理咨询",
            "建筑材料销售",
            "建筑装饰材料销售",
            "社会经济咨询服务",
            "广告设计、代理",
            "广告制作",
            "软件开发",
            "信息系统运行维护服务",
            "卫星导航服务",
            "计算机软硬件及辅助设备零售",
            "充电控制设备租赁",
            "光伏发电设备租赁",
            "智能车载设备制造",
            "人工智能硬件销售",
            "软件销售",
            "广告发布",
            "涂料销售（不含危险化学品）",
            "涂料制造（不含危险化学品）",
            "新材料技术研发",
            "电子元器件与机电组件设备销售",
            "涂装设备销售"
          ],
          licensed: [
            "人防工程防护设备制造（依法须经批准的项目，经相关部门批准后方可开展经营活动，具体经营项目以审批结果为准）"
          ]
        }
      };

      enterprises.push({
        id: `sci${i + 1}`,
        name: `${companyNames[i % companyNames.length]}${
          i >= companyNames.length
            ? `（${Math.floor(i / companyNames.length) + 1}）`
            : ""
        }有限公司`,
        stage,
        need,
        tags,
        location: {
          x: Math.floor(Math.random() * 300) + 50,
          y: Math.floor(Math.random() * 300) + 50
        },
        // 客户详情页字段
        firstAccountDate,
        address,
        establishmentDate,
        assessmentDate,
        // 科技金融模块筛选属性
        region,
        strategicIndustry,
        enterpriseType,
        enterpriseScale,
        hasFinancing,
        hasRecentFinancing,
        latestFinancingRound,
        isGlobal500,
        isChina500,
        techQualifications: techQualificationsList,
        hasPatents,
        hasInventionPatents,
        hasCollaborationPatents,
        hasRecentPatentApplications,
        hasPatentIntensiveProducts,
        hasRecentPatentGrants,
        hasHighValuePatents,
        hasPatentLicensing,
        hasMillionValuePatents,
        hasPledgedPatents,
        hasPledgedPatentsBefore,
        industryRanking,
        techStrengthScore,
        hasNewInventors,
        talentAwards,
        // 客户中心模块需要的客户属性
        customerNo: random9Digits(),
        org: `${region || "上海"}分行营业部`,
        level: levelInfo.level,
        levelTag: levelInfo.levelTag,
        industry,
        scale: scaleMap[enterpriseScale] || "中型企业",
        depositBalance,
        loanBalance,
        accountType,
        amlRiskLevel,
        creditLimit,
        manager,
        isInHouse,
        // 工商信息
        businessInfo,
        baseInfo: {
          unifiedCode: `91${Math.floor(Math.random() * 90 + 10)}************${Math.floor(
            Math.random() * 90 + 10
          )}`,
          industryDetail: industry,
          registeredCapital: `${Math.floor(Math.random() * 9000) + 1000} 万人民币`,
          branch: `${region || "上海"}分行营业部`,
          grade:
            levelInfo.level === "核心"
              ? "核心客户"
              : levelInfo.level === "重要"
              ? "重要客户"
              : "一般客户",
          tags: tags
        }
      });
    }

    return enterprises;
  })(),
  inclusive: [
    {
      id: "inc1",
      name: "上海某小微制造有限公司",
      stage: "小微企业",
      need: "流动资金周转、税贷产品",
      tags: ["普惠贷款", "小微制造"]
    }
  ],
  green: [
    {
      id: "green1",
      name: "杭州恒信绿色能源有限公司",
      stage: "绿色项目企业",
      need: "绿色信贷、绿色债券承销",
      tags: ["新能源", "绿色低碳"]
    }
  ]
};

// 生成企业热力图数据（在marketingSegments定义之后）
marketingSegments.tagAnalysis = (() => {
  // 将地图区域划分为网格，每个网格代表一个区域
  const gridSize = 20; // 20x20的网格
  const heatmapData = [];
  
  // 获取所有客户数据（包括客户中心和营销中心的）
  const allCustomers = [...customers];
  if (marketingSegments.sciTech) {
    allCustomers.push(...marketingSegments.sciTech);
  }
  if (marketingSegments.inclusive) {
    allCustomers.push(...(marketingSegments.inclusive || []));
  }
  if (marketingSegments.green) {
    allCustomers.push(...(marketingSegments.green || []));
  }
  
  // 根据客户地址/区域分配到网格
  const regionGridMap = {
    "北京": { row: 3, col: 10 },
    "上海": { row: 8, col: 10 },
    "江苏": { row: 9, col: 9 },
    "浙江": { row: 10, col: 10 },
    "广东": { row: 12, col: 11 },
    "天津": { row: 4, col: 9 },
    "重庆": { row: 7, col: 7 },
    "湖北": { row: 8, col: 8 },
    "四川": { row: 6, col: 6 },
    "安徽": { row: 9, col: 8 },
    "山东": { row: 5, col: 9 },
    "河南": { row: 6, col: 8 }
  };
  
  // 初始化网格数据
  const grid = Array(gridSize).fill(null).map(() => 
    Array(gridSize).fill(0)
  );
  
  // 统计每个网格的企业数量
  allCustomers.forEach(customer => {
    const region = customer.region || inferRegionFromOrg(customer.org || "");
    if (region && regionGridMap[region]) {
      const { row, col } = regionGridMap[region];
      // 添加一些随机偏移，使分布更自然
      const offsetRow = Math.floor(Math.random() * 3) - 1;
      const offsetCol = Math.floor(Math.random() * 3) - 1;
      const finalRow = Math.max(0, Math.min(gridSize - 1, row + offsetRow));
      const finalCol = Math.max(0, Math.min(gridSize - 1, col + offsetCol));
      grid[finalRow][finalCol]++;
    }
  });
  
  // 转换为热力图数据格式
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const count = grid[row][col];
      if (count > 0) {
        heatmapData.push({
          row,
          col,
          count,
          intensity: Math.min(100, count * 10) // 强度值 0-100
        });
      }
    }
  }
  
  // 获取每个网格的企业列表
  const gridEnterprises = {};
  allCustomers.forEach(customer => {
    const region = customer.region || inferRegionFromOrg(customer.org || "");
    if (region && regionGridMap[region]) {
      const { row, col } = regionGridMap[region];
      const offsetRow = Math.floor(Math.random() * 3) - 1;
      const offsetCol = Math.floor(Math.random() * 3) - 1;
      const finalRow = Math.max(0, Math.min(gridSize - 1, row + offsetRow));
      const finalCol = Math.max(0, Math.min(gridSize - 1, col + offsetCol));
      const key = `${finalRow}-${finalCol}`;
      if (!gridEnterprises[key]) {
        gridEnterprises[key] = [];
      }
      gridEnterprises[key].push({
        id: customer.id,
        name: customer.name,
        region: region,
        depositBalance: customer.depositBalance,
        creditLimit: customer.creditLimit,
        isInHouse: customer.isInHouse
      });
    }
  });
  
  return {
    heatmapData,
    gridEnterprises,
    gridSize
  };
})();

// ====== 流程中心 mock 数据 ======
const myFlows = [
  {
    id: "f1",
    name: "授信审批流程",
    customerName: "上海某某实业有限公司",
    currentNode: "风险审查",
    status: "approving" // approving / handling / finished
  },
  {
    id: "f2",
    name: "开户流程",
    customerName: "苏州智联科技股份有限公司",
    currentNode: "资料复核",
    status: "handling"
  },
  {
    id: "f3",
    name: "额度调整流程",
    customerName: "杭州恒信集团有限公司",
    currentNode: "已完成",
    status: "finished"
  }
];

const flowStats = {
  startedThisMonth: 18,
  avgApprovalDays: 2.3,
  overdueTodos: 2,
  returnedFlows: 1
};

const creditFlowTimeline = [
  {
    id: "s1",
    title: "客户经理发起申请",
    meta: "2025-12-01 09:10 · 王客户经理",
    status: "done"
  },
  {
    id: "s2",
    title: "团队负责人审核",
    meta: "2025-12-01 10:05 · 张团队长",
    status: "done"
  },
  {
    id: "s3",
    title: "风险管理部审批",
    meta: "预计完成：今日 17:00",
    status: "active"
  },
  {
    id: "s4",
    title: "分行行长审批",
    meta: "待流转",
    status: "pending"
  },
  {
    id: "s5",
    title: "授信结果生效",
    meta: "生成授信批复及合同",
    status: "pending"
  }
];

const processStartTemplates = [
  {
    id: "pt1",
    name: "对公授信审批",
    category: "授信类",
    sla: "3 个工作日",
    desc: "用于发起一般公司客户授信审批，包括新增授信、额度调整等。"
  },
  {
    id: "pt2",
    name: "开户流程",
    category: "基础业务",
    sla: "1 个工作日",
    desc: "用于发起单位结算账户开户流程，支持基本户、一般户等类型。"
  },
  {
    id: "pt3",
    name: "额度调整流程",
    category: "授信类",
    sla: "2 个工作日",
    desc: "用于发起已授信客户的额度上调或下调审批。"
  },
  {
    id: "pt4",
    name: "重要信息变更",
    category: "维护类",
    sla: "1 个工作日",
    desc: "用于发起客户名称、法定代表人等关键信息变更流程。"
  }
];

const pendingFlowTasks = [
  {
    id: "pf1",
    name: "对公授信审批流程",
    customerName: "上海某某实业有限公司",
    currentNode: "团队负责人审核",
    receivedAt: "2025-12-03 09:20",
    dueTime: "2025-12-04 18:00",
    priority: "high"
  },
  {
    id: "pf2",
    name: "开户流程",
    customerName: "苏州智联科技股份有限公司",
    currentNode: "资料复核",
    receivedAt: "2025-12-02 15:30",
    dueTime: "2025-12-03 17:30",
    priority: "medium"
  },
  {
    id: "pf3",
    name: "额度调整流程",
    customerName: "杭州恒信集团有限公司",
    currentNode: "风险审查",
    receivedAt: "2025-12-01 11:00",
    dueTime: "2025-12-05 18:00",
    priority: "low"
  }
];

// ====== 管理中心 mock 数据 ======
const teamPerformance = {
  period: "本月",
  kpis: {
    depositAvg: { value: "12.5 亿", completion: "92%" },
    loanBalance: { value: "20.8 亿", completion: "88%" },
    feeIncome: { value: "320 万", change: "+15%" },
    nplRatio: { value: "0.85%", comment: "优于行内平均" }
  }
};

const managerRanking = [
  {
    id: "u1",
    name: "王客户经理",
    depositAvg: "3.2 亿",
    loanBalance: "5.1 亿",
    newCustomers: 8
  },
  {
    id: "u2",
    name: "张客户经理",
    depositAvg: "2.8 亿",
    loanBalance: "4.3 亿",
    newCustomers: 7
  },
  {
    id: "u3",
    name: "李客户经理",
    depositAvg: "2.1 亿",
    loanBalance: "3.6 亿",
    newCustomers: 5
  }
];

const customerStructure = {
  industry: "制造业 40% · 科技服务 25% · 建筑工程 15% · 其他",
  industryStatus: "结构良好",
  concentration: "前五大客户授信占比 32%，风险可控。",
  concentrationStatus: "需持续关注",
  warningCustomers:
    "风险预警客户 5 户，其中关注类 4 户，次级 1 户，均在处置方案中。",
  warningStatus: "重点管理"
};

// ====== 基础健康检查 ======
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// ====== 首页数据 ======
app.get("/api/dashboard", (req, res) => {
  res.json({
    todos: todoTasks,
    alerts,
    performanceSummary
  });
});

// 获取待办任务详情
app.get("/api/todos/:id", (req, res) => {
  const id = req.params.id;
  const todo = todoTasks.find((t) => t.id === id);
  
  if (!todo) {
    return res.status(404).json({ message: "任务不存在" });
  }

  // 根据任务类型生成详细信息
  let description = "";
  let details = "";
  let category = "";
  let attachments = [];
  let createdAt = "";
  let assignee = "当前用户";
  let status = "pending";
  let isOverdue = false;

  // 判断是否逾期
  const now = new Date();
  if (todo.deadline.includes("今日")) {
    const today = new Date();
    // 根据deadline中的时间设置
    const timeMatch = todo.deadline.match(/(\d{1,2}):(\d{2})/);
    if (timeMatch) {
      today.setHours(parseInt(timeMatch[1]), parseInt(timeMatch[2]), 0, 0);
    } else {
      today.setHours(23, 59, 59, 999);
    }
    isOverdue = now > today;
  } else if (todo.deadline.includes("明日")) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(17, 0, 0, 0);
    isOverdue = false;
  } else {
    isOverdue = false;
  }

  // 生成创建时间（3-7天前）
  const daysAgo = Math.floor(Math.random() * 5) + 3;
  const createdDate = new Date();
  createdDate.setDate(createdDate.getDate() - daysAgo);
  createdAt = createdDate.toISOString().split("T")[0];

  if (todo.title.includes("到期贷款客户回访")) {
    category = "客户维护";
    description = "客户贷款即将到期，需要进行回访了解客户还款意愿和资金安排情况。";
    details = `客户 ${todo.customerName} 的贷款将在今日 16:00 前到期，贷款金额为 1.20 亿。建议提前联系客户，了解其还款计划或续贷意向，确保贷款顺利回收或续期。`;
    attachments = [
      { name: "客户贷款合同.pdf", size: "2.5 MB" },
      { name: "客户还款记录.xlsx", size: "156 KB" }
    ];
  } else if (todo.title.includes("客户授信尽调")) {
    category = "授信业务";
    description = "客户申请授信，需要进行尽职调查，全面了解客户经营状况、财务状况和风险情况。";
    details = `客户 ${todo.customerName} 申请授信额度 5000 万元，授信期限 12 个月。需要在今日 18:00 前完成尽职调查工作。尽调内容包括：

1. 企业基本情况调查
   - 企业注册信息、经营资质、股权结构
   - 法定代表人及主要股东背景
   - 企业历史沿革和发展历程

2. 经营状况调查
   - 主营业务及经营模式
   - 行业地位和竞争优势
   - 主要客户和供应商情况
   - 经营场所和资产状况

3. 财务状况调查
   - 近三年财务报表分析
   - 现金流状况和偿债能力
   - 资产负债结构和盈利能力
   - 银行账户和信用记录

4. 风险因素评估
   - 行业风险和市场风险
   - 经营风险和财务风险
   - 合规风险和操作风险
   - 担保措施和增信手段

请按照尽调清单逐项完成调查，并形成尽调报告。`;
    attachments = [
      { name: "授信尽调清单.docx", size: "156 KB" },
      { name: "客户基本信息表.xlsx", size: "89 KB" },
      { name: "财务报表模板.xlsx", size: "234 KB" },
      { name: "尽调报告模板.docx", size: "1.2 MB" },
      { name: "风险评估表.xlsx", size: "178 KB" }
    ];
  } else if (todo.title.includes("年审材料收集")) {
    category = "年审业务";
    description = "客户年度审核即将到期，需要收集相关年审材料。";
    details = `客户 ${todo.customerName} 的年度审核将在 3 天内到期。需要收集的材料包括：年度财务报表、审计报告、经营情况说明等。请及时联系客户准备相关材料。`;
    attachments = [
      { name: "年审材料清单.docx", size: "45 KB" }
    ];
  } else if (todo.title.includes("授信额度调整审批")) {
    category = "授信业务";
    description = "客户申请调整授信额度，需要进行审批处理。";
    details = `客户 ${todo.customerName} 申请将授信额度从 1.00 亿调整至 1.50 亿。申请理由：业务规模扩大，需要增加授信额度支持业务发展。需要在今日 18:00 前完成审批。`;
    attachments = [
      { name: "授信额度调整申请书.pdf", size: "3.1 MB" },
      { name: "客户经营情况报告.pdf", size: "2.8 MB" },
      { name: "风险评估报告.pdf", size: "1.5 MB" }
    ];
  } else if (todo.title.includes("客户风险评估更新")) {
    category = "风险管理";
    description = "客户风险评估需要定期更新，确保风险等级准确。";
    details = `客户 ${todo.customerName} 的风险评估已到期，需要根据最新的经营状况和财务数据更新风险等级。请完成风险评估并更新系统。`;
    attachments = [
      { name: "风险评估表.xlsx", size: "234 KB" }
    ];
  } else if (todo.title.includes("合同续签材料准备")) {
    category = "合同管理";
    description = "客户合同即将到期，需要准备续签相关材料。";
    details = `客户 ${todo.customerName} 的合同将在近期到期，需要准备续签材料，包括：续签申请书、最新财务报表、经营情况说明等。`;
    attachments = [
      { name: "原合同.pdf", size: "5.2 MB" },
      { name: "续签材料清单.docx", size: "67 KB" }
    ];
  } else if (todo.title.includes("客户拜访记录录入")) {
    category = "客户维护";
    description = "需要将客户拜访记录录入系统。";
    details = `已完成对客户 ${todo.customerName} 的拜访，需要将拜访记录、沟通要点、后续跟进计划等信息录入系统。`;
  } else if (todo.title.includes("贷后检查报告提交")) {
    category = "贷后管理";
    description = "客户贷后检查已完成，需要提交检查报告。";
    details = `已完成对客户 ${todo.customerName} 的贷后检查，检查内容包括：资金用途、经营状况、还款能力等。需要整理检查报告并提交。`;
    attachments = [
      { name: "贷后检查报告模板.docx", size: "78 KB" }
    ];
  }

  // 根据客户名称查找客户ID
  let customerId = null;
  const allCustomers = [
    ...customers,
    ...(marketingSegments.sciTech || []),
    ...(marketingSegments.inclusive || []),
    ...(marketingSegments.green || [])
  ];
  const foundCustomer = allCustomers.find(c => c.name === todo.customerName);
  if (foundCustomer) {
    customerId = foundCustomer.id;
  }

  res.json({
    todo: {
      ...todo,
      description,
      details,
      category,
      attachments,
      createdAt,
      assignee,
      status,
      isOverdue,
      customerId // 添加客户ID
    }
  });
});

// 处理待办任务
app.post("/api/todos/:id/handle", (req, res) => {
  const id = req.params.id;
  const { action, comment } = req.body || {};
  
  const todo = todoTasks.find((t) => t.id === id);
  
  if (!todo) {
    return res.status(404).json({ message: "任务不存在" });
  }

  if (!action || !["complete", "postpone", "cancel"].includes(action)) {
    return res.status(400).json({ message: "无效的操作类型" });
  }

  // 模拟处理结果
  const actionMap = {
    complete: "已完成",
    postpone: "已延期",
    cancel: "已取消"
  };

  if (action === "complete") {
    todo.status = "completed";
    todo.completedAt = new Date().toISOString().split("T")[0] + " " + new Date().toTimeString().split(" ")[0];
  } else if (action === "postpone") {
    // 延期处理，更新截止时间
    const days = 3;
    const newDeadline = new Date();
    newDeadline.setDate(newDeadline.getDate() + days);
    todo.deadline = `${days} 天后`;
  } else if (action === "cancel") {
    todo.status = "cancelled";
  }

  res.json({
    success: true,
    message: `任务${actionMap[action]}`,
    action,
    comment: comment || ""
  });
});

// 获取提醒详情
app.get("/api/alerts/:id", (req, res) => {
  const id = req.params.id;
  const alert = alerts.find((a) => a.id === id);
  
  if (!alert) {
    return res.status(404).json({ message: "提醒不存在" });
  }

  // 根据提醒类型生成详细信息
  let details = "";
  let relatedCustomers = [];
  let suggestions = [];
  let type = "";
  let source = "系统自动";
  let date = new Date().toISOString().split("T")[0];
  let priority = "medium";
  let status = "pending";

  if (alert.title.includes("授信即将到期")) {
    type = "授信到期提醒";
    details = "以下三家客户的授信即将在近期到期，建议提前与客户沟通续授信事宜或制定还款计划。";
    relatedCustomers = [
      { name: "上海某某实业有限公司", customerNo: "123456789", description: "授信额度 1.50 亿，到期日期 2025-12-20" },
      { name: "杭州恒信集团有限公司", customerNo: "234567890", description: "授信额度 2.00 亿，到期日期 2025-12-25" },
      { name: "深圳创新电子科技有限公司", customerNo: "345678901", description: "授信额度 1.00 亿，到期日期 2025-12-28" }
    ];
    suggestions = [
      "提前30天联系客户，了解续授信意向",
      "准备续授信所需材料清单",
      "评估客户当前经营状况和还款能力",
      "制定续授信或还款方案"
    ];
    priority = "high";
  } else if (alert.title.includes("资金大额变动")) {
    type = "资金变动提醒";
    details = "监测到客户账户出现大额资金转出，金额为 5000 万元，转出时间为 2025-12-03 09:10，转入行为其他银行。";
    relatedCustomers = [
      { name: "上海某某实业有限公司", customerNo: "123456789", description: "转出金额 5000 万元，建议了解资金用途" }
    ];
    suggestions = [
      "及时联系客户了解资金转出原因",
      "确认是否为正常经营需要",
      "关注客户后续资金流向",
      "评估对客户关系的影响"
    ];
    priority = "high";
  } else if (alert.title.includes("营销任务")) {
    type = "任务进度提醒";
    details = "本周营销任务总体完成率 65%，已完成 13 户客户拜访，尚有 3 户目标客户未完成拜访记录登记。";
    suggestions = [
      "查看未完成拜访的客户清单",
      "安排本周剩余时间完成拜访任务",
      "及时更新拜访记录到系统",
      "总结本周营销成果和经验"
    ];
    priority = "medium";
  } else if (alert.title.includes("开户申请")) {
    type = "业务审批提醒";
    details = "客户提交了基本户开户申请，申请时间为 2025-12-03 10:00，相关材料已上传，需要在今日完成审核。";
    relatedCustomers = [
      { name: "苏州智联科技股份有限公司", customerNo: "234567890", description: "开户申请待审核，预计今日完成" }
    ];
    suggestions = [
      "审核开户申请材料完整性",
      "核实客户身份和资质",
      "完成开户审批流程",
      "通知客户审批结果"
    ];
    priority = "high";
  } else if (alert.title.includes("风险客户")) {
    type = "风险预警提醒";
    details = "客户贷款出现逾期，逾期金额 500 万元，逾期天数 3 天，需要及时跟进处理，避免风险扩大。";
    relatedCustomers = [
      { name: "南京远航物流有限公司", customerNo: "345678901", description: "贷款逾期 3 天，逾期金额 500 万元" }
    ];
    suggestions = [
      "立即联系客户了解逾期原因",
      "评估客户还款能力和意愿",
      "制定风险处置方案",
      "必要时启动风险预警流程"
    ];
    priority = "high";
  } else if (alert.title.includes("信息变更")) {
    type = "信息变更提醒";
    details = "客户法人代表信息发生变更，原法人：张三，新法人：李四，变更时间为 2025-12-02。需要客户经理确认并更新系统信息。";
    relatedCustomers = [
      { name: "杭州恒信集团有限公司", customerNo: "456789012", description: "法人代表信息变更，需确认" }
    ];
    suggestions = [
      "联系客户确认信息变更真实性",
      "收集相关变更证明材料",
      "更新系统客户信息",
      "评估信息变更对业务的影响"
    ];
    priority = "medium";
  } else if (alert.title.includes("授信额度使用率")) {
    type = "额度使用提醒";
    details = "客户授信额度使用率已达 85%，当前使用额度 8500 万元，剩余可用额度 1500 万元。建议关注客户资金需求。";
    relatedCustomers = [
      { name: "深圳创新电子科技有限公司", customerNo: "567890123", description: "授信额度使用率 85%，建议关注" }
    ];
    suggestions = [
      "了解客户后续资金需求计划",
      "评估是否需要调整授信额度",
      "关注客户经营状况变化",
      "适时推荐其他金融产品"
    ];
    priority = "medium";
  } else if (alert.title.includes("新增客户目标")) {
    type = "目标进度提醒";
    details = "当前新增客户 18 户，完成率 60%，距离月度目标 30 户还差 12 户。本月剩余时间 15 天，建议加快客户拓展进度。";
    suggestions = [
      "梳理潜在客户资源",
      "制定剩余时间客户拓展计划",
      "加强营销活动力度",
      "关注重点目标客户跟进"
    ];
    priority = "medium";
  }

  res.json({
    alert: {
      ...alert,
      date,
      type,
      source,
      priority,
      status,
      details,
      relatedCustomers,
      suggestions
    }
  });
});

// 标记提醒已读
app.post("/api/alerts/:id/mark-read", (req, res) => {
  const id = req.params.id;
  const alert = alerts.find((a) => a.id === id);
  
  if (!alert) {
    return res.status(404).json({ message: "提醒不存在" });
  }

  // 更新提醒状态为已读
  alert.status = "read";

  res.json({
    success: true,
    message: "提醒已标记为已读"
  });
});

// ====== 客户中心 ======
app.get("/api/customers", (req, res) => {
  res.json(customers);
});

app.get("/api/customers/:id", (req, res) => {
  const id = req.params.id;
  // 先从 customers 数组中查找
  let customer = customers.find((c) => c.id === id);
  
  // 如果没找到，从科创金融企业列表中查找
  if (!customer && marketingSegments.sciTech) {
    customer = marketingSegments.sciTech.find((e) => e.id === id);
  }
  
  // 如果还没找到，从其他营销子模块中查找
  if (!customer) {
    const allMarketingCustomers = [
      ...(marketingSegments.inclusive || []),
      ...(marketingSegments.green || [])
    ];
    customer = allMarketingCustomers.find((e) => e.id === id);
  }
  
  if (!customer) {
    return res.status(404).json({ message: "客户不存在" });
  }
  
  res.json({ customer });
});

// 获取客户详情页tab数据
app.get("/api/customers/:id/tabs/:tab", (req, res) => {
  const id = req.params.id;
  const tab = req.params.tab;
  
  // 查找客户
  let customer = customers.find((c) => c.id === id);
  if (!customer && marketingSegments.sciTech) {
    customer = marketingSegments.sciTech.find((e) => e.id === id);
  }
  if (!customer) {
    const allMarketingCustomers = [
      ...(marketingSegments.inclusive || []),
      ...(marketingSegments.green || [])
    ];
    customer = allMarketingCustomers.find((e) => e.id === id);
  }
  
  if (!customer) {
    return res.status(404).json({ message: "客户不存在" });
  }

  let data = null;

  if (tab === "focus") {
    // 重点关注数据
    const depositBase = customer.depositBalance ? parseFloat(customer.depositBalance.replace(/[^\d.]/g, "")) : 0;
    const loanBase = customer.loanBalance ? parseFloat(customer.loanBalance.replace(/[^\d.]/g, "")) : 0;
    const creditBase = customer.creditLimit ? parseFloat(customer.creditLimit.replace(/[^\d.]/g, "")) : 0;
    
    // 客户粘性雷达图数据
    const loyalty = {
      overallScore: Math.floor(Math.random() * 30 + 70), // 70-100分
      dimensions: [
        { name: "存款贡献", value: depositBase > 0 ? Math.floor(Math.random() * 20 + 70) : Math.floor(Math.random() * 30 + 30) },
        { name: "贷款贡献", value: loanBase > 0 ? Math.floor(Math.random() * 20 + 70) : Math.floor(Math.random() * 30 + 30) },
        { name: "业务频率", value: Math.floor(Math.random() * 20 + 60) },
        { name: "合作时长", value: customer.firstAccountDate ? Math.floor(Math.random() * 15 + 75) : Math.floor(Math.random() * 20 + 40) },
        { name: "产品使用", value: Math.floor(Math.random() * 20 + 65) },
        { name: "忠诚度", value: depositBase > 0 && loanBase > 0 ? Math.floor(Math.random() * 15 + 80) : Math.floor(Math.random() * 25 + 50) }
      ]
    };

    // 在途流程数据 - 从pendingFlowTasks中筛选属于该客户的流程
    const customerProcesses = pendingFlowTasks.filter(p => p.customerName === customer.name);
    const processes = customerProcesses.map(p => {
      const startDate = new Date(p.receivedAt);
      return {
        id: p.id,
        name: p.name,
        currentNode: p.currentNode,
        startTime: `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`,
        status: p.currentNode.includes("已完成") ? "completed" : "processing",
        customerName: p.customerName,
        receivedAt: p.receivedAt,
        dueTime: p.dueTime,
        priority: p.priority
      };
    });
    
    // 如果没有找到流程，生成一些示例流程
    if (processes.length === 0) {
      const processTypes = ["授信审批", "账户开立", "产品签约", "额度调整", "合同续签", "风险评估"];
      const processNodes = ["客户经理提交", "风控审核", "合规审查", "审批中", "待放款"];
      const processCount = Math.floor(Math.random() * 2) + 1; // 1-2个流程
      for (let i = 0; i < processCount; i++) {
        const type = processTypes[Math.floor(Math.random() * processTypes.length)];
        const nodeIndex = Math.floor(Math.random() * processNodes.length);
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - Math.floor(Math.random() * 10 + 1));
        const processId = `pf_customer_${customer.id}_${i + 1}`;
        processes.push({
          id: processId,
          name: type,
          currentNode: processNodes[nodeIndex],
          startTime: `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')}`,
          status: "processing",
          customerName: customer.name,
          receivedAt: `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')} ${String(Math.floor(Math.random() * 12) + 9).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
          dueTime: `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate() + 2).padStart(2, '0')} 18:00`,
          priority: ["high", "medium", "low"][Math.floor(Math.random() * 3)]
        });
      }
    }

    // 商机提醒数据
    const opportunityTypes = [
      { title: "存款提升机会", description: "客户近期有大额资金流入，建议推荐高收益存款产品", priority: "high", expectedValue: "预计可提升存款 500 万元" },
      { title: "贷款需求", description: "客户有扩大生产规模计划，存在融资需求", priority: "medium", expectedValue: "预计授信额度 1000 万元" },
      { title: "产品交叉销售", description: "客户符合供应链金融产品条件，可推荐相关产品", priority: "medium", expectedValue: "预计中间业务收入 20 万元/年" },
      { title: "国际业务拓展", description: "客户有跨境业务需求，可推荐跨境结算产品", priority: "low", expectedValue: "预计手续费收入 10 万元/年" }
    ];
    const opportunities = [];
    const oppCount = Math.floor(Math.random() * 3) + 1; // 1-3个商机
    for (let i = 0; i < oppCount; i++) {
      opportunities.push(opportunityTypes[Math.floor(Math.random() * opportunityTypes.length)]);
    }

    // 通关进度数据
    const serviceSteps = [
      { name: "客户接触", description: "首次接触客户，了解基本需求" },
      { name: "开户", description: "开立企业基本账户" },
      { name: "产品签约", description: "签署相关金融产品协议" },
      { name: "授信申请", description: "提交授信申请材料" },
      { name: "授信审批", description: "完成授信审批流程" },
      { name: "放款", description: "完成首次放款" }
    ];
    
    const completedSteps = customer.firstAccountDate ? 
      (customer.creditLimit ? 5 : (customer.depositBalance ? 2 : 1)) : 0;
    
    const steps = serviceSteps.map((step, index) => {
      const isCompleted = index < completedSteps;
      let completedTime = null;
      if (isCompleted && customer.firstAccountDate) {
        const baseDate = new Date(customer.firstAccountDate);
        baseDate.setDate(baseDate.getDate() + index * 7);
        completedTime = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}-${String(baseDate.getDate()).padStart(2, '0')}`;
      }
      return {
        ...step,
        completed: isCompleted,
        completedTime
      };
    });

    const progress = {
      steps,
      overallProgress: Math.floor((completedSteps / serviceSteps.length) * 100)
    };

    // 风险提示数据
    const riskTypes = [
      { title: "授信额度使用率偏高", description: "当前授信额度使用率达到 85%，需关注客户资金周转情况", level: "medium", suggestion: "建议定期跟进客户经营状况，必要时调整授信策略" },
      { title: "账户交易异常", description: "近期账户出现大额异常交易，需核实交易背景", level: "high", suggestion: "建议立即联系客户核实交易情况，必要时暂停相关业务" },
      { title: "行业风险上升", description: "客户所属行业近期风险评级上升，需加强风险监控", level: "medium", suggestion: "建议增加贷后检查频率，关注行业政策变化" },
      { title: "还款记录良好", description: "客户还款记录良好，暂无风险提示", level: "low", suggestion: "继续保持良好合作关系" }
    ];
    const risks = [];
    const riskCount = Math.floor(Math.random() * 2) + 1; // 1-2个风险提示
    for (let i = 0; i < riskCount; i++) {
      risks.push(riskTypes[Math.floor(Math.random() * riskTypes.length)]);
    }

    data = {
      loyalty,
      processes,
      opportunities,
      progress,
      risks
    };
  } else if (tab === "performance") {
    // 业绩表现数据
    const depositBase = customer.depositBalance ? parseFloat(customer.depositBalance.replace(/[^\d.]/g, "")) : 0;
    const loanBase = customer.loanBalance ? parseFloat(customer.loanBalance.replace(/[^\d.]/g, "")) : 0;
    const creditBase = customer.creditLimit ? parseFloat(customer.creditLimit.replace(/[^\d.]/g, "")) : 0;
    
    // 生成当前日期
    const currentDate = new Date();
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
    
    // 生成9个KPI指标
    const kpis = [
      {
        name: "企业存款余额",
        value: depositBase > 0 ? `${depositBase.toFixed(2)} 万元` : "0.00 万元",
        date: dateStr,
        compareType: "yearStart",
        compareValue: depositBase > 0 ? (Math.random() * 0.1 - 0.05).toFixed(2) : "-0.08"
      },
      {
        name: "企业存款日均",
        value: depositBase > 0 ? `${(depositBase * 0.8).toFixed(2)} 万元` : "0.03 万元",
        date: dateStr,
        compareType: "yearStart",
        compareValue: depositBase > 0 ? (Math.random() * 0.1 - 0.05).toFixed(2) : "-0.07"
      },
      {
        name: "企业信用额度",
        value: creditBase > 0 ? `${creditBase.toFixed(2)} 万元` : "0.00 万元",
        date: dateStr,
        compareType: "yearStart",
        compareValue: creditBase > 0 ? (Math.random() * 0.1 - 0.05).toFixed(2) : "--"
      },
      {
        name: "企业贷款余额",
        value: loanBase > 0 ? `${loanBase.toFixed(2)} 万元` : "0.00 万元",
        date: dateStr,
        compareType: "yearStart",
        compareValue: loanBase > 0 ? (Math.random() * 0.1 - 0.05).toFixed(2) : "0.00"
      },
      {
        name: "当月累计投放金额",
        value: loanBase > 0 ? `${(loanBase * 0.3).toFixed(2)} 万元` : "0.00 万元",
        date: dateStr,
        compareType: "lastMonth",
        compareValue: loanBase > 0 ? (Math.random() * 0.1 - 0.05).toFixed(2) : "0.00"
      },
      {
        name: "当月累计还款金额",
        value: loanBase > 0 ? `${(loanBase * 0.2).toFixed(2)} 万元` : "0.00 万元",
        date: dateStr,
        compareType: "lastMonth",
        compareValue: loanBase > 0 ? (Math.random() * 0.1 - 0.05).toFixed(2) : "0.00"
      },
      {
        name: "月均结算笔数",
        value: `${Math.floor(Math.random() * 200 + 50)} 笔`,
        date: dateStr,
        compareType: "lastMonth",
        compareValue: (Math.random() * 0.1 - 0.05).toFixed(2),
        compareType2: "yearOnYear",
        compareValue2: (Math.random() * 0.1 - 0.05).toFixed(2)
      },
      {
        name: "中间业务收入",
        value: `${(Math.random() * 50 + 10).toFixed(2)} 万元`,
        date: dateStr,
        compareType: "lastMonth",
        compareValue: (Math.random() * 0.1 - 0.05).toFixed(2),
        compareType2: "yearOnYear",
        compareValue2: (Math.random() * 0.1 + 0.01).toFixed(2)
      },
      {
        name: "EVA",
        value: `${(Math.random() * 50 + 10).toFixed(2)} 万元`,
        date: `${currentDate.getFullYear()}-${String(currentDate.getMonth()).padStart(2, '0')}-31`,
        compareType: "lastMonth",
        compareValue: (Math.random() * 0.1 - 0.05).toFixed(2),
        compareType2: "yearOnYear",
        compareValue2: (Math.random() * 0.1 + 0.01).toFixed(2)
      }
    ];
    
    // 生成存款结构数据（饼图）
    const depositStructure = {
      current: depositBase * 0.3 || 0,
      time: depositBase * 0.25 || 0,
      notice: depositBase * 0.2 || 0,
      margin: depositBase * 0.15 || 0,
      highInterest: depositBase * 0.1 || 0
    };
    
    // 生成近13个月趋势数据
    const monthlyTrends = [];
    const months = [];
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    for (let i = 12; i >= 0; i--) {
      const month = currentMonth - i;
      let year = currentYear;
      let monthNum = month;
      if (month < 0) {
        year -= 1;
        monthNum = month + 12;
      }
      months.push(`${year}-${String(monthNum + 1).padStart(2, '0')}`);
      
      // 生成余额和日均数据
      const baseValue = depositBase > 0 ? depositBase : 0.05;
      const balance = i > 6 ? baseValue * (0.8 + Math.random() * 0.4) : baseValue * (0.3 + Math.random() * 0.2);
      const daily = i > 6 ? baseValue * (0.9 + Math.random() * 0.2) : baseValue * (0.4 + Math.random() * 0.2);
      
      monthlyTrends.push({
        month: `${year}-${String(monthNum + 1).padStart(2, '0')}`,
        balance: balance.toFixed(2),
        daily: daily.toFixed(2)
      });
    }
    
    data = {
      kpis,
      depositStructure,
      monthlyTrends
    };
  } else if (tab === "journey") {
    // 客户旅程数据
    // 生成拜访轨迹数据
    const visitTypes = ["业务洽谈", "客户关系维护", "产品推介", "贷后检查", "合同签署", "问题处理"];
    const locations = [
      customer.address || "客户办公地址",
      `${customer.org || "银行网点"}`,
      "浙江省杭州市钱塘区中国(浙江)自由贸易试验区",
      "浙江省杭州士兰集成电路有限公司",
      "客户指定地点"
    ];
    
    const visitHistory = [];
    const now = new Date();
    
    // 生成最近2年的拜访记录
    for (let i = 0; i < 8; i++) {
      const visitDate = new Date(now);
      const monthsAgo = Math.floor(Math.random() * 24);
      visitDate.setMonth(visitDate.getMonth() - monthsAgo);
      // 确保日期在合理范围内
      const day = Math.floor(Math.random() * 28) + 1;
      visitDate.setDate(day);
      
      // 确保日期不早于企业成立日期
      if (customer.establishmentDate && visitDate < new Date(customer.establishmentDate)) {
        visitDate.setTime(new Date(customer.establishmentDate).getTime());
        visitDate.setDate(Math.min(day, 28));
      }
      
      const hours = Math.floor(Math.random() * 8) + 8; // 8-16点
      const minutes = Math.floor(Math.random() * 4) * 15; // 0, 15, 30, 45
      const timeStr = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
      
      visitHistory.push({
        date: visitDate.toISOString().split("T")[0],
        time: timeStr,
        type: visitTypes[Math.floor(Math.random() * visitTypes.length)],
        location: locations[Math.floor(Math.random() * locations.length)],
        hasSummary: Math.random() > 0.4 // 60%有纪要
      });
    }
    
    // 按日期排序（最新的在前）
    visitHistory.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // 生成业务接触数据
    const businessContacts = [];
    
    // 客户接触（最早的事件）
    if (customer.firstAccountDate) {
      const contactDate = new Date(customer.firstAccountDate);
      contactDate.setDate(contactDate.getDate() - Math.floor(Math.random() * 30) - 7); // 开户前7-37天
      
      businessContacts.push({
        date: contactDate.toISOString().split("T")[0],
        type: "客户接触",
        title: "首次客户接触",
        description: `客户经理${customer.manager || "王客户经理"}首次接触客户`,
        category: "客户接触",
        manager: customer.manager || "王客户经理"
      });
    }
    
    // 开展营销
    if (customer.firstAccountDate) {
      const marketingDate = new Date(customer.firstAccountDate);
      marketingDate.setDate(marketingDate.getDate() - Math.floor(Math.random() * 15) - 3); // 开户前3-18天
      
      businessContacts.push({
        date: marketingDate.toISOString().split("T")[0],
        type: "开展营销",
        title: "开展营销活动",
        description: "向客户推介银行产品和服务",
        category: "营销活动"
      });
    }
    
    // 开户
    if (customer.firstAccountDate) {
      businessContacts.push({
        date: customer.firstAccountDate,
        type: "开户",
        title: "开立账户",
        description: `在${customer.baseInfo?.branch || customer.org}开立${customer.accountType || "基本户"}`,
        category: "开户",
        accountType: customer.accountType || "基本户",
        branch: customer.baseInfo?.branch || customer.org
      });
    }
    
    // 签约产品
    const products = [
      { name: "企业网银", type: "结算业务" },
      { name: "现金管理", type: "结算业务" },
      { name: "票据业务", type: "结算业务" },
      { name: "贸易融资", type: "国际业务" },
      { name: "企业理财", type: "投资理财" },
      { name: "结构性存款", type: "投资理财" }
    ];
    
    if (customer.isInHouse && customer.firstAccountDate) {
      const productCount = Math.floor(Math.random() * 3) + 1; // 1-3个产品
      for (let i = 0; i < productCount; i++) {
        const productDate = new Date(customer.firstAccountDate);
        productDate.setDate(productDate.getDate() + Math.floor(Math.random() * 90) + 7); // 开户后7-97天
        
        const product = products[Math.floor(Math.random() * products.length)];
        businessContacts.push({
          date: productDate.toISOString().split("T")[0],
          type: "签约产品",
          title: `签约${product.name}`,
          description: `客户签约${product.name}产品`,
          category: "产品签约",
          productName: product.name,
          productType: product.type
        });
      }
    }
    
    // 授信审批通过
    if (customer.creditLimit && customer.isInHouse) {
      const creditDate = customer.assessmentDate || customer.firstAccountDate || "2024-01-01";
      businessContacts.push({
        date: creditDate,
        type: "授信审批",
        title: "授信审批通过",
        description: `获得授信额度 ${customer.creditLimit}`,
        category: "授信业务",
        creditLimit: customer.creditLimit
      });
    }
    
    // 大额转入转出
    if (customer.isInHouse && customer.depositBalance) {
      const transferCount = Math.floor(Math.random() * 3) + 1; // 1-3次大额交易
      for (let i = 0; i < transferCount; i++) {
        const transferDate = new Date(customer.firstAccountDate || "2024-01-01");
        transferDate.setMonth(transferDate.getMonth() + Math.floor(Math.random() * 12) + 1);
        transferDate.setDate(Math.floor(Math.random() * 28) + 1);
        
        const isIn = Math.random() > 0.5;
        const amount = `${(Math.floor(Math.random() * 5000) + 1000) / 100} 万元`;
        
        businessContacts.push({
          date: transferDate.toISOString().split("T")[0],
          type: isIn ? "大额转入" : "大额转出",
          title: isIn ? "大额资金转入" : "大额资金转出",
          description: isIn 
            ? `账户转入${amount}，来源：${["其他银行", "关联企业", "投资款"][Math.floor(Math.random() * 3)]}`
            : `账户转出${amount}，去向：${["其他银行", "关联企业", "投资款"][Math.floor(Math.random() * 3)]}`,
          category: "资金变动",
          amount: amount,
          direction: isIn ? "转入" : "转出"
        });
      }
    }
    
    // 购买产品变动
    if (customer.isInHouse) {
      const productChangeCount = Math.floor(Math.random() * 2) + 1; // 1-2次产品变动
      for (let i = 0; i < productChangeCount; i++) {
        const changeDate = new Date(customer.firstAccountDate || "2024-01-01");
        changeDate.setMonth(changeDate.getMonth() + Math.floor(Math.random() * 12) + 3);
        changeDate.setDate(Math.floor(Math.random() * 28) + 1);
        
        const changeTypes = ["新增产品", "产品升级", "产品到期", "产品解约"];
        const changeType = changeTypes[Math.floor(Math.random() * changeTypes.length)];
        const product = products[Math.floor(Math.random() * products.length)];
        
        businessContacts.push({
          date: changeDate.toISOString().split("T")[0],
          type: "产品变动",
          title: `${changeType}：${product.name}`,
          description: changeType === "新增产品" 
            ? `客户新增${product.name}产品`
            : changeType === "产品升级"
            ? `客户${product.name}产品升级`
            : changeType === "产品到期"
            ? `客户${product.name}产品到期`
            : `客户${product.name}产品解约`,
          category: "产品变动",
          changeType: changeType,
          productName: product.name
        });
      }
    }
    
    // 按日期排序（最新的在前）
    businessContacts.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // 生成营销跟踪数据
    const marketingTracking = {
      creditBusiness: {
        product: "传统融资产品(流贷、固贷、项目贷款等)",
        signInTime: customer.firstAccountDate 
          ? new Date(customer.firstAccountDate).toISOString().replace("T", " ").substring(0, 19)
          : "2024.06.12 15:15:37"
      },
      otherBusinesses: []
    };
    
    // 如果有授信额度，添加授信业务
    if (customer.creditLimit && customer.isInHouse) {
      const creditDate = customer.assessmentDate || customer.firstAccountDate || "2024-06-12";
      marketingTracking.creditBusiness.signInTime = new Date(creditDate).toISOString().replace("T", " ").substring(0, 19).replace(/-/g, ".");
    }
    
    // 生成其他营销业务
    const otherProducts = [
      { name: "结算业务", product: "企业网银、现金管理、票据业务等" },
      { name: "国际业务", product: "跨境结算、贸易融资、外汇业务等" },
      { name: "投资理财", product: "企业理财、结构性存款等" }
    ];
    
    otherProducts.forEach((product, index) => {
      if (Math.random() > 0.3) { // 70%概率有该业务
        const signInDate = new Date(now);
        signInDate.setMonth(signInDate.getMonth() - Math.floor(Math.random() * 12));
        marketingTracking.otherBusinesses.push({
          name: product.name,
          product: product.product,
          signInTime: signInDate.toISOString().replace("T", " ").substring(0, 19).replace(/-/g, ".")
        });
      }
    });
    
    // 生成客户大事记（仅企业本身的里程碑事件，不包含与我行的业务合作）
    const milestones = [];
    
    // 企业成立
    if (customer.establishmentDate) {
      milestones.push({
        date: customer.establishmentDate,
        type: "企业成立",
        title: "企业成立",
        description: `${customer.name}正式成立`,
        category: "企业成立"
      });
    }
    
    // 生成融资事件
    if (customer.hasFinancing && customer.latestFinancingRound) {
      const financingRounds = ["种子轮", "天使轮", "A轮", "B轮", "C轮", "D轮及以上"];
      const investors = ["红杉资本", "IDG资本", "经纬中国", "真格基金", "高瓴资本", "腾讯投资", "阿里巴巴", "字节跳动"];
      const amounts = ["500万", "1000万", "2000万", "5000万", "1亿", "2亿"];
      
      const roundCount = Math.floor(Math.random() * 3) + 1; // 1-3次融资
      for (let i = 0; i < roundCount; i++) {
        const financingDate = new Date(customer.establishmentDate || "2020-01-01");
        financingDate.setFullYear(financingDate.getFullYear() + Math.floor(Math.random() * 5));
        financingDate.setMonth(Math.floor(Math.random() * 12));
        financingDate.setDate(Math.floor(Math.random() * 28) + 1);
        
        const round = financingRounds[Math.floor(Math.random() * financingRounds.length)];
        const investor = investors[Math.floor(Math.random() * investors.length)];
        const amount = amounts[Math.floor(Math.random() * amounts.length)];
        
        milestones.push({
          date: financingDate.toISOString().split("T")[0],
          type: "融资",
          title: `完成${round}融资`,
          description: `获得${investor}投资${amount}元`,
          category: "融资",
          amount: amount,
          investor: investor
        });
      }
    }
    
    // 生成技术突破事件
    if (customer.hasPatents || customer.techQualifications) {
      const techBreakthroughs = [
        "核心技术突破",
        "重大专利授权",
        "新产品发布",
        "技术标准制定",
        "研发中心成立",
        "产学研合作"
      ];
      
      const breakthroughCount = Math.floor(Math.random() * 3) + 1; // 1-3个技术突破
      for (let i = 0; i < breakthroughCount; i++) {
        const breakthroughDate = new Date(customer.establishmentDate || "2020-01-01");
        breakthroughDate.setFullYear(breakthroughDate.getFullYear() + Math.floor(Math.random() * 5));
        breakthroughDate.setMonth(Math.floor(Math.random() * 12));
        breakthroughDate.setDate(Math.floor(Math.random() * 28) + 1);
        
        const breakthrough = techBreakthroughs[Math.floor(Math.random() * techBreakthroughs.length)];
        let description = "";
        if (breakthrough === "重大专利授权") {
          description = `获得发明专利授权，专利号：CN${Math.floor(Math.random() * 1000000000)}A`;
        } else if (breakthrough === "新产品发布") {
          description = `发布${["智能设备", "软件系统", "技术平台"][Math.floor(Math.random() * 3)]}新产品`;
        } else if (breakthrough === "技术标准制定") {
          description = `参与制定行业技术标准，标准号：GB/T ${Math.floor(Math.random() * 10000)}-${2020 + Math.floor(Math.random() * 5)}`;
        } else {
          description = `${breakthrough}取得重要进展`;
        }
        
        milestones.push({
          date: breakthroughDate.toISOString().split("T")[0],
          type: "技术突破",
          title: breakthrough,
          description: description,
          category: "技术突破"
        });
      }
    }
    
    // 生成上市事件（如果有）
    if (customer.scale === "大型企业" && Math.random() > 0.7) {
      const ipoDate = new Date(customer.establishmentDate || "2020-01-01");
      ipoDate.setFullYear(ipoDate.getFullYear() + Math.floor(Math.random() * 5) + 3);
      ipoDate.setMonth(Math.floor(Math.random() * 12));
      ipoDate.setDate(Math.floor(Math.random() * 28) + 1);
      
      const markets = ["上交所", "深交所", "科创板", "创业板", "北交所"];
      const market = markets[Math.floor(Math.random() * markets.length)];
      
      milestones.push({
        date: ipoDate.toISOString().split("T")[0],
        type: "上市",
        title: "成功上市",
        description: `在${market}成功上市，股票代码：${Math.floor(Math.random() * 900000) + 100000}`,
        category: "上市",
        market: market
      });
    }
    
    // 生成资质获得事件
    if (customer.techQualifications && customer.techQualifications.length > 0) {
      customer.techQualifications.forEach((qual) => {
        const qualDate = new Date(customer.establishmentDate || "2020-01-01");
        qualDate.setFullYear(qualDate.getFullYear() + Math.floor(Math.random() * 3) + 1);
        qualDate.setMonth(Math.floor(Math.random() * 12));
        qualDate.setDate(Math.floor(Math.random() * 28) + 1);
        
        milestones.push({
          date: qualDate.toISOString().split("T")[0],
          type: "资质获得",
          title: `获得${qual}资质`,
          description: `通过${qual}认定，有效期3年`,
          category: "资质获得",
          qualification: qual
        });
      });
    }
    
    // 生成荣誉获得事件
    if (customer.isGlobal500 || customer.isChina500) {
      const honorDate = new Date(customer.establishmentDate || "2020-01-01");
      honorDate.setFullYear(honorDate.getFullYear() + Math.floor(Math.random() * 5) + 2);
      honorDate.setMonth(Math.floor(Math.random() * 12));
      honorDate.setDate(Math.floor(Math.random() * 28) + 1);
      
      if (customer.isGlobal500) {
        milestones.push({
          date: honorDate.toISOString().split("T")[0],
          type: "荣誉",
          title: "入选世界500强",
          description: `入选《财富》世界500强企业榜单`,
          category: "荣誉"
        });
      }
      
      if (customer.isChina500) {
        const chinaHonorDate = new Date(honorDate);
        chinaHonorDate.setMonth(chinaHonorDate.getMonth() + 2);
        milestones.push({
          date: chinaHonorDate.toISOString().split("T")[0],
          type: "荣誉",
          title: "入选中国500强",
          description: `入选中国企业联合会中国500强企业榜单`,
          category: "荣誉"
        });
      }
    }
    
    // 按日期排序（最新的在前）
    milestones.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    data = {
      businessContacts,
      visitHistory,
      marketingTracking,
      milestones
    };
  } else if (tab === "sciTech") {
    // 科创画像数据
    const hasPatents = customer.hasPatents || false;
    const inventionCount = customer.hasInventionPatents ? Math.floor(Math.random() * 20 + 5) : 0;
    const utilityCount = customer.hasPatents ? Math.floor(Math.random() * 30 + 10) : 0;
    const designCount = customer.hasPatents ? Math.floor(Math.random() * 15 + 3) : 0;

    // 科技资质数据（简化版，用于其他tab）
    const qualifications = [];
    if (customer.techQualifications && customer.techQualifications.length > 0) {
      customer.techQualifications.forEach((qual, index) => {
        const obtainedDate = new Date();
        obtainedDate.setFullYear(obtainedDate.getFullYear() - Math.floor(Math.random() * 3));
        const validUntil = qual === "高新技术企业" 
          ? new Date(obtainedDate.getFullYear() + 3, obtainedDate.getMonth(), obtainedDate.getDate()).toISOString().split("T")[0]
          : null;
        
        qualifications.push({
          name: qual,
          obtainedDate: obtainedDate.toISOString().split("T")[0],
          validUntil: validUntil,
          status: validUntil && new Date(validUntil) > new Date() ? "valid" : "pending"
        });
      });
    }

    // 资质详情数据（用于资质详情tab）
    const qualificationDetails = {
      qualifications: [],
      financingInfo: [],
      honorRoll: []
    };

    // 生成详细的科技资质数据
    const now = new Date();
    if (customer.techQualifications && customer.techQualifications.length > 0) {
      const issuingAuthorities = {
        "科技型中小企业": "科学技术部火炬高技术产业开发中心",
        "高新技术企业": "科学技术部火炬高技术产业开发中心",
        "专精特新企业": "工业和信息化部"
      };
      
      const levels = {
        "科技型中小企业": "国家级",
        "高新技术企业": "国家级",
        "专精特新企业": "国家级"
      };

      customer.techQualifications.forEach((qual, index) => {
        const yearsAgo = Math.floor(Math.random() * 3) + 1;
        const announcementDate = new Date(now.getFullYear() - yearsAgo, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
        const expirationDate = new Date(announcementDate.getFullYear(), 11, 31); // 12月31日
        
        const isExpired = expirationDate < now;
        const status = isExpired ? "失效" : "有效";
        
        qualificationDetails.qualifications.push({
          name: qual,
          level: levels[qual] || "国家级",
          issuingAuthority: issuingAuthorities[qual] || "科学技术部火炬高技术产业开发中心",
          announcementDate: announcementDate.toISOString().split("T")[0],
          expirationDate: expirationDate.toISOString().split("T")[0],
          status: status
        });
      });
      
      // 按公布日期排序（最新的在前）
      qualificationDetails.qualifications.sort((a, b) => new Date(b.announcementDate) - new Date(a.announcementDate));
    }

    // 生成企业融资信息
    if (customer.hasFinancing && customer.latestFinancingRound) {
      const financingRounds = ["种子轮", "天使轮", "A轮", "B轮", "C轮", "D轮及以上"];
      const investors = ["红杉资本", "IDG资本", "经纬中国", "真格基金", "高瓴资本", "腾讯投资", "阿里巴巴", "字节跳动"];
      const newsSources = ["36氪", "投资界", "创业邦", "IT桔子", "企查查"];
      
      const roundCount = Math.floor(Math.random() * 3) + 1; // 1-3次融资
      for (let i = 0; i < roundCount; i++) {
        const disclosureDate = new Date();
        disclosureDate.setMonth(disclosureDate.getMonth() - Math.floor(Math.random() * 24));
        
        const round = financingRounds[Math.floor(Math.random() * financingRounds.length)];
        const amount = `${(Math.floor(Math.random() * 5000) + 500) / 100} 万元`;
        const investor = investors[Math.floor(Math.random() * investors.length)];
        const valuation = `${(Math.floor(Math.random() * 50000) + 5000) / 100} 万元`;
        
        qualificationDetails.financingInfo.push({
          disclosureDate: disclosureDate.toISOString().split("T")[0],
          round: round,
          amount: amount,
          investor: investor,
          proportion: `${(Math.floor(Math.random() * 20) + 5)}%`,
          valuation: valuation,
          source: newsSources[Math.floor(Math.random() * newsSources.length)]
        });
      }
      
      // 按日期排序（最新的在前）
      qualificationDetails.financingInfo.sort((a, b) => new Date(b.disclosureDate) - new Date(a.disclosureDate));
    }

    // 生成企业荣誉榜单
    if (customer.isGlobal500 || customer.isChina500) {
      const rollNames = ["中国500强企业", "世界500强企业", "行业百强企业", "省级优秀企业"];
      const rollTypes = ["综合排名", "行业排名", "区域排名"];
      const sources = ["财富杂志", "中国企业联合会", "行业协会", "地方政府"];
      
      if (customer.isGlobal500) {
        qualificationDetails.honorRoll.push({
          rollName: "世界500强企业",
          rollType: "综合排名",
          source: "财富杂志",
          position: `${Math.floor(Math.random() * 400) + 100}`,
          nameOnRoll: customer.name,
          releaseDate: new Date(now.getFullYear() - 1, 6, 1).toISOString().split("T")[0]
        });
      }
      
      if (customer.isChina500) {
        qualificationDetails.honorRoll.push({
          rollName: "中国500强企业",
          rollType: "综合排名",
          source: "中国企业联合会",
          position: `${Math.floor(Math.random() * 400) + 100}`,
          nameOnRoll: customer.name,
          releaseDate: new Date(now.getFullYear() - 1, 7, 1).toISOString().split("T")[0]
        });
      }
    }

    // 五力评分数据
    const innovation = Math.floor(Math.random() * 30 + 60); // 60-90
    const market = Math.floor(Math.random() * 30 + 60);
    const team = Math.floor(Math.random() * 30 + 60);
    const finance = Math.floor(Math.random() * 30 + 60);
    const growth = Math.floor(Math.random() * 30 + 60);
    const totalScore = Math.round((innovation + market + team + finance + growth) / 5);
    
    // 科技力评分（用于五力评分tab）
    const techStrengthScore = customer.techStrengthScore || Math.floor(Math.random() * 40 + 50);
    
    // 五力维度（对应图片中的五个维度）
    const fiveDimensions = {
      innovationAchievement: Math.floor(Math.random() * 20 + 40), // 科创成果力
      talentDevelopment: Math.floor(Math.random() * 20 + 50), // 人才建设力
      innovationTransformation: Math.floor(Math.random() * 20 + 65), // 创新转化力
      sustainableGrowth: Math.floor(Math.random() * 20 + 55), // 持续增长力
      patentQuality: Math.floor(Math.random() * 20 + 65) // 专利质量力
    };
    
    // 行业平均值
    const industryAverages = {
      innovationAchievement: Math.floor(Math.random() * 10 + 55),
      talentDevelopment: Math.floor(Math.random() * 10 + 60),
      innovationTransformation: Math.floor(Math.random() * 10 + 65),
      sustainableGrowth: Math.floor(Math.random() * 10 + 55),
      patentQuality: Math.floor(Math.random() * 10 + 60)
    };
    
    // 战略性新兴产业信息
    const strategicIndustry = customer.strategicIndustry || "高端装备制造";
    const industryCategory = strategicIndustry === "高端装备制造" 
      ? "高端装备制造产业 > 航空装备产业"
      : strategicIndustry === "新一代信息技术"
      ? "新一代信息技术产业 > 人工智能产业"
      : strategicIndustry === "生物医药"
      ? "生物医药产业 > 生物制药产业"
      : `${strategicIndustry}产业`;
    
    const cityRank = Math.floor(Math.random() * 1000 + 500);
    const cityTotal = Math.floor(Math.random() * 2000 + 1500);
    const nationalRank = Math.floor(Math.random() * 20000 + 15000);
    const nationalTotal = Math.floor(Math.random() * 45000 + 40000);
    
    const cityAverage = Math.floor(Math.random() * 5 + 60);
    
    // 核心技术领域
    const techAreas = [
      "作业; 运输 > 飞行器; 航空; 宇宙航行 > 用于与飞机配合...",
      "计算; 推算; 计数 > 数字数据处理 > 人工智能...",
      "化学; 冶金 > 有机化学 > 生物化学...",
      "物理 > 测量; 测试 > 光学测量..."
    ];
    const techArea = techAreas[Math.floor(Math.random() * techAreas.length)];
    const techCityRank = Math.floor(Math.random() * 5 + 1);
    const techCityTotal = Math.floor(Math.random() * 10 + 5);
    const techNationalRank = Math.floor(Math.random() * 50 + 10);
    const techNationalTotal = Math.floor(Math.random() * 80 + 50);
    const techAreaAverage = Math.floor(Math.random() * 5 + 55);
    
    // 生成趋势数据（近12个季度）
    const trendData = [];
    const quarters = [];
    const currentQuarter = Math.floor(now.getMonth() / 3);
    const currentYear = now.getFullYear();
    
    for (let i = 11; i >= 0; i--) {
      const quarter = currentQuarter - i;
      let year = currentYear;
      let q = quarter;
      if (q < 0) {
        year -= 1;
        q += 4;
      }
      quarters.push(`${year}Q${q + 1}`);
      
      // 生成企业科技力分数（前期较低，后期提升）
      let companyScore;
      if (i > 3) {
        // 前期：22-24分
        companyScore = 22 + Math.random() * 2;
      } else {
        // 后期：50-60分
        companyScore = 50 + Math.random() * 10;
      }
      
      // 全国平均分：54-55分，略有下降
      const nationalAvg = 55 - (11 - i) * 0.1 + Math.random() * 0.5;
      
      trendData.push({
        quarter: `${year}Q${q + 1}`,
        companyScore: parseFloat(companyScore.toFixed(2)),
        nationalAverage: parseFloat(nationalAvg.toFixed(2))
      });
    }
    
    const assessmentTexts = [
      "该企业在技术创新和市场竞争力方面表现突出，团队执行力强，具有良好的成长潜力。建议重点关注其资金需求，提供相应的金融支持。",
      "企业整体实力均衡，在多个维度都有良好表现。建议加强与企业合作，提供综合金融服务方案。",
      "企业在创新和成长性方面有较大潜力，但资金实力相对较弱。建议提供融资支持，助力企业发展。"
    ];

    // 中小企业评分数据
    const operationScore = Math.floor(Math.random() * 30 + 65);
    const innovationScore = Math.floor(Math.random() * 30 + 65);
    const growthScore = Math.floor(Math.random() * 30 + 65);
    const creditScore = Math.floor(Math.random() * 30 + 65);
    const smeTotalScore = Math.round((operationScore * 0.3 + innovationScore * 0.25 + growthScore * 0.25 + creditScore * 0.2));

    const dimensions = [
      { name: "经营能力", score: operationScore, weight: 30, weightedScore: operationScore * 0.3 },
      { name: "创新能力", score: innovationScore, weight: 25, weightedScore: innovationScore * 0.25 },
      { name: "成长性", score: growthScore, weight: 25, weightedScore: growthScore * 0.25 },
      { name: "信用状况", score: creditScore, weight: 20, weightedScore: creditScore * 0.2 }
    ];

    let smeLevel = "";
    let recommendation = "";
    if (smeTotalScore >= 85) {
      smeLevel = "优秀";
      recommendation = "该企业综合评分优秀，经营稳健，创新能力强，成长潜力大。建议提供优质金融服务，建立长期合作关系。";
    } else if (smeTotalScore >= 75) {
      smeLevel = "良好";
      recommendation = "该企业综合评分良好，各项指标均衡发展。建议提供标准金融服务，关注企业成长动态。";
    } else if (smeTotalScore >= 65) {
      smeLevel = "一般";
      recommendation = "该企业综合评分一般，建议加强风险监控，提供基础金融服务，关注企业改善情况。";
    } else {
      smeLevel = "待提升";
      recommendation = "该企业综合评分有待提升，建议谨慎评估，提供必要的金融支持，同时加强风险管控。";
    }

    data = {
      patents: {
        hasPatents,
        inventionCount,
        utilityCount,
        designCount
      },
      qualifications,
      qualificationDetails, // 资质详情数据
      fiveForce: {
        innovation,
        market,
        team,
        finance,
        growth,
        totalScore,
        assessment: assessmentTexts[Math.floor(Math.random() * assessmentTexts.length)],
        // 科技力评分详细数据
        techStrengthScore: techStrengthScore,
        fiveDimensions: fiveDimensions,
        industryAverages: industryAverages,
        strategicIndustry: {
          category: industryCategory,
          cityRank: cityRank,
          cityTotal: cityTotal,
          nationalRank: nationalRank,
          nationalTotal: nationalTotal,
          cityAverage: cityAverage
        },
        coreTechArea: {
          category: techArea,
          cityRank: techCityRank,
          cityTotal: techCityTotal,
          nationalRank: techNationalRank,
          nationalTotal: techNationalTotal,
          cityAverage: techAreaAverage
        },
        trendData: trendData
      },
      smeScore: {
        operationScore,
        innovationScore,
        growthScore,
        creditScore,
        totalScore: smeTotalScore,
        dimensions,
        level: smeLevel,
        recommendation
      }
    };
  }

  res.json({ data });
});

// ====== 营销中心 ======
app.get("/api/marketing", (req, res) => {
  res.json({
    tasks: marketingTasks,
    kanban: marketingKanban,
    touchOptions,
    tagAnalysis: marketingSegments.tagAnalysis
  });
});

// 分析圈客
app.get("/api/marketing/tag", (req, res) => {
  res.json({
    heatmap: marketingSegments.tagAnalysis
  });
});

// 科创金融
app.get("/api/marketing/sciTech", (req, res) => {
  res.json({
    enterprises: marketingSegments.sciTech
  });
});

// 普惠金融
app.get("/api/marketing/inclusive", (req, res) => {
  res.json({
    inclusive: marketingSegments.inclusive
  });
});

// 绿色金融
app.get("/api/marketing/green", (req, res) => {
  res.json({
    green: marketingSegments.green
  });
});

// ====== 流程中心 ======
app.get("/api/process", (req, res) => {
  res.json({
    flows: myFlows,
    stats: flowStats,
    creditFlowTimeline
  });
});

// 流程发起
app.get("/api/process/start", (req, res) => {
  res.json({
    templates: processStartTemplates
  });
});

// 待我处理
app.get("/api/process/pending", (req, res) => {
  res.json({
    pending: pendingFlowTasks
  });
});

// 获取流程详情
app.get("/api/process/:id", (req, res) => {
  const id = req.params.id;
  // 先从pendingFlowTasks中查找
  let process = pendingFlowTasks.find((p) => p.id === id);
  
  // 如果没找到，可能是客户详情页生成的流程，尝试动态生成
  if (!process && id.startsWith("pf_customer_")) {
    const parts = id.split("_");
    if (parts.length >= 4) {
      const customerId = parts[2];
      // 查找客户
      let customer = customers.find((c) => c.id === customerId);
      if (!customer && marketingSegments.sciTech) {
        customer = marketingSegments.sciTech.find((e) => e.id === customerId);
      }
      if (!customer) {
        const allMarketingCustomers = [
          ...(marketingSegments.inclusive || []),
          ...(marketingSegments.green || [])
        ];
        customer = allMarketingCustomers.find((e) => e.id === customerId);
      }
      
      if (customer) {
        // 生成一个临时流程对象
        const processIndex = parseInt(parts[3]) - 1;
        const processTypes = ["授信审批", "账户开立", "产品签约", "额度调整", "合同续签", "风险评估"];
        const processNodes = ["客户经理提交", "风控审核", "合规审查", "审批中", "待放款"];
        const type = processTypes[processIndex % processTypes.length];
        const nodeIndex = processIndex % processNodes.length;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - Math.floor(Math.random() * 10 + 1));
        
        process = {
          id: id,
          name: type,
          customerName: customer.name,
          currentNode: processNodes[nodeIndex],
          receivedAt: `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')} ${String(Math.floor(Math.random() * 12) + 9).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
          dueTime: `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate() + 2).padStart(2, '0')} 18:00`,
          priority: ["high", "medium", "low"][processIndex % 3]
        };
      }
    }
  }
  
  if (!process) {
    return res.status(404).json({ message: "流程不存在" });
  }

  // 生成流程详情数据
  const now = new Date();
  const dueDate = new Date(process.dueTime);
  const isOverdue = now > dueDate;

  // 根据流程类型生成不同的内容
  let content = [];
  if (process.name.includes("授信")) {
    content = [
      { label: "授信类型", value: "新增授信" },
      { label: "申请额度", value: "1.50 亿" },
      { label: "授信期限", value: "12 个月" },
      { label: "担保方式", value: "信用" },
      { label: "用途", value: "流动资金周转" },
      { label: "申请理由", value: "客户经营状况良好，需要增加授信额度以支持业务发展。" }
    ];
  } else if (process.name.includes("开户")) {
    content = [
      { label: "账户类型", value: "基本户" },
      { label: "开户行", value: "苏州分行科技支行" },
      { label: "申请日期", value: "2025-12-01" },
      { label: "申请理由", value: "新设立企业，需要开立基本账户用于日常经营结算。" }
    ];
  } else if (process.name.includes("额度调整")) {
    content = [
      { label: "调整类型", value: "额度增加" },
      { label: "原额度", value: "1.00 亿" },
      { label: "调整后额度", value: "1.50 亿" },
      { label: "调整原因", value: "客户业务规模扩大，需要增加授信额度。" }
    ];
  }

  // 生成流程流转轨迹
  const timeline = [
    {
      id: "t1",
      title: "流程发起",
      meta: `${process.customerName} · 2025-12-01 10:00`,
      status: "done"
    },
    {
      id: "t2",
      title: "初审",
      meta: "已完成 · 2025-12-01 14:30",
      status: "done"
    },
    {
      id: "t3",
      title: process.currentNode,
      meta: "待处理",
      status: "active"
    },
    {
      id: "t4",
      title: "终审",
      meta: "待处理",
      status: "pending"
    },
    {
      id: "t5",
      title: "流程结束",
      meta: "待处理",
      status: "pending"
    }
  ];

  // 根据客户名称查找客户ID
  let customerId = null;
  const allCustomers = [
    ...customers,
    ...(marketingSegments.sciTech || []),
    ...(marketingSegments.inclusive || []),
    ...(marketingSegments.green || [])
  ];
  const foundCustomer = allCustomers.find(c => c.name === process.customerName);
  if (foundCustomer) {
    customerId = foundCustomer.id;
  }

  res.json({
    process: {
      ...process,
      flowId: `FLOW-${id.toUpperCase()}`,
      isOverdue,
      content,
      timeline,
      customerId // 添加客户ID
    }
  });
});

// 处理流程
app.post("/api/process/:id/handle", (req, res) => {
  const id = req.params.id;
  const { action, comment } = req.body || {};
  
  // 先从pendingFlowTasks中查找
  let process = pendingFlowTasks.find((p) => p.id === id);
  
  // 如果没找到，可能是客户详情页生成的流程，尝试动态生成（与获取详情API逻辑一致）
  if (!process && id.startsWith("pf_customer_")) {
    const parts = id.split("_");
    if (parts.length >= 4) {
      const customerId = parts[2];
      let customer = customers.find((c) => c.id === customerId);
      if (!customer && marketingSegments.sciTech) {
        customer = marketingSegments.sciTech.find((e) => e.id === customerId);
      }
      if (!customer) {
        const allMarketingCustomers = [
          ...(marketingSegments.inclusive || []),
          ...(marketingSegments.green || [])
        ];
        customer = allMarketingCustomers.find((e) => e.id === customerId);
      }
      
      if (customer) {
        const processIndex = parseInt(parts[3]) - 1;
        const processTypes = ["授信审批", "账户开立", "产品签约", "额度调整", "合同续签", "风险评估"];
        const processNodes = ["客户经理提交", "风控审核", "合规审查", "审批中", "待放款"];
        const type = processTypes[processIndex % processTypes.length];
        const nodeIndex = processIndex % processNodes.length;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - Math.floor(Math.random() * 10 + 1));
        
        process = {
          id: id,
          name: type,
          customerName: customer.name,
          currentNode: processNodes[nodeIndex],
          receivedAt: `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate()).padStart(2, '0')} ${String(Math.floor(Math.random() * 12) + 9).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
          dueTime: `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}-${String(startDate.getDate() + 2).padStart(2, '0')} 18:00`,
          priority: ["high", "medium", "low"][processIndex % 3]
        };
      }
    }
  }
  
  if (!process) {
    return res.status(404).json({ message: "流程不存在" });
  }

  if (!action || !["approve", "reject", "return"].includes(action)) {
    return res.status(400).json({ message: "无效的操作类型" });
  }

  // 模拟处理结果
  const actionMap = {
    approve: "已通过",
    reject: "已拒绝",
    return: "已退回"
  };

  res.json({
    success: true,
    message: `流程${actionMap[action]}`,
    action,
    comment: comment || ""
  });
});

// ====== 管理中心 ======
app.get("/api/management", (req, res) => {
  res.json({
    performance: teamPerformance,
    ranking: managerRanking,
    structure: customerStructure
  });
});

// 经营目标设定
app.get("/api/management/goals", (req, res) => {
  res.json({
    goals: [
      {
        id: "g1",
        org: "总行营业部",
        year: 2025,
        depositTarget: "20 亿",
        loanTarget: "35 亿",
        feeTarget: "800 万"
      },
      {
        id: "g2",
        org: "上海分行",
        year: 2025,
        depositTarget: "12 亿",
        loanTarget: "22 亿",
        feeTarget: "500 万"
      }
    ]
  });
});

// 业绩分配
app.get("/api/management/allocation", (req, res) => {
  res.json({
    allocations: [
      {
        id: "al1",
        team: "公司金融一部",
        manager: "王客户经理",
        depositTarget: "3 亿",
        loanTarget: "5 亿"
      },
      {
        id: "al2",
        team: "公司金融二部",
        manager: "张客户经理",
        depositTarget: "2.5 亿",
        loanTarget: "4.5 亿"
      }
    ]
  });
});

// 准实时业绩查询
app.get("/api/management/realtime", (req, res) => {
  res.json({
    summary: {
      time: "2025-12-03 10:30",
      depositBalance: "15.3 亿",
      loanBalance: "27.6 亿",
      feeIncome: "260 万"
    },
    details: [
      {
        id: "rt1",
        org: "总行营业部",
        depositBalance: "6.2 亿",
        loanBalance: "11.5 亿",
        feeIncome: "120 万"
      },
      {
        id: "rt2",
        org: "上海分行",
        depositBalance: "4.8 亿",
        loanBalance: "9.3 亿",
        feeIncome: "80 万"
      }
    ]
  });
});

// 组队打擂台
app.get("/api/management/competition", (req, res) => {
  res.json({
    teams: [
      {
        id: "team1",
        name: "红旗队",
        org: "总部联队",
        depositGrowth: "+15%",
        loanGrowth: "+10%",
        score: 96
      },
      {
        id: "team2",
        name: "先锋队",
        org: "华东片区",
        depositGrowth: "+12%",
        loanGrowth: "+9%",
        score: 92
      }
    ]
  });
});

// ====== AI 助手接口（LLM 集成） ======
app.post("/api/assistant", async (req, res) => {
  const { question, context } = req.body || {};
  const sessionId = req.headers["x-session-id"] || "default-session";

  if (!question || typeof question !== "string") {
    return res
      .status(400)
      .json({ answer: "请提供有效的问题内容。", suggestions: [] });
  }

  // 没有配置 OpenAI 时，返回一个规则内置答案，保证前端不报错
  if (!openai) {
    return res.json({
      answer:
        "当前环境未配置 OpenAI API Key，已使用本地规则引擎回答。你可以在对公 CRM 中通过左侧导航进入【客户中心】查看“我的客户”，或进入【营销中心-分析圈客】根据标签筛选潜在客户。",
      suggestions: [
        {
          label: "打开客户中心-我的客户",
          menuKey: "customer-center",
          subMenuKey: "my-customers",
          filters: {}
        },
        {
          label: "查看制造业客户",
          menuKey: "customer-center",
          subMenuKey: "my-customers",
          filters: { industry: "制造业" }
        }
      ]
    });
  }

  try {
    const history = sessions.get(sessionId) || [];

    const systemPrompt =
      "你是一名银行对公CRM系统内置的智能助手，帮助客户经理和管理人员高效使用系统。" +
      "你会结合当前界面上下文（如当前菜单、选中的客户、用户角色）来回答问题，并适当给出可点击的建议按钮。" +
      "你的回答必须是 JSON 对象，不能包含任何多余文字。务必只返回 JSON，格式如下：\\n" +
      '{\"answer\":\"你的回答\",\"suggestions\":[{\"label\":\"按钮文案\",\"menuKey\":\"customer-center\",\"subMenuKey\":\"my-customers\",\"filters\":{\"industry\":\"制造业\"}}]}';

    const currentContext = {
      activeMenuKey: context?.activeMenuKey,
      currentCustomer: context?.currentCustomer || null,
      userRole: context?.userRole || null,
      currentUserName: context?.currentUserName || null
    };

    const messages = [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content:
          "以下是当前界面上下文信息（JSON）：\n" +
          JSON.stringify(currentContext, null, 2)
      },
      ...history,
      { role: "user", content: question }
    ];

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      messages,
      temperature: 0.2,
      response_format: { type: "json_object" }
    });

    const rawContent = completion.choices[0]?.message?.content || "{}";
    let parsed;
    try {
      parsed = JSON.parse(rawContent);
    } catch (e) {
      parsed = { answer: rawContent, suggestions: [] };
    }

    // 更新对话历史，截断到最近 20 条
    history.push({ role: "user", content: question });
    history.push({ role: "assistant", content: rawContent });
    sessions.set(sessionId, history.slice(-20));

    return res.json({
      answer: parsed.answer || "",
      suggestions: parsed.suggestions || []
    });
  } catch (e) {
    console.error("Error in /api/assistant:", e);
    return res.status(500).json({
      answer: "智能助手暂时不可用，请稍后重试。",
      suggestions: []
    });
  }
});

// ====== 尽调助手 API ======

// 获取尽调清单
app.get("/api/assistant/due-diligence/checklist", (req, res) => {
  const { customerId, todoId } = req.query;
  
  // 生成尽调清单
  const checklist = [
    {
      title: "企业基本信息核实",
      description: "核实企业注册信息、法人代表、经营范围等基本信息",
      status: "pending",
      notes: null
    },
    {
      title: "经营状况分析",
      description: "分析企业主营业务、经营模式、市场地位等",
      status: "pending",
      notes: null
    },
    {
      title: "财务状况评估",
      description: "评估企业资产、负债、现金流、盈利能力等财务指标",
      status: "pending",
      notes: null
    },
    {
      title: "行业与市场分析",
      description: "分析企业所在行业的发展趋势、竞争格局、市场前景",
      status: "pending",
      notes: null
    },
    {
      title: "风险因素识别",
      description: "识别企业经营风险、财务风险、市场风险等",
      status: "pending",
      notes: null
    },
    {
      title: "信用状况调查",
      description: "调查企业信用记录、还款能力、担保情况等",
      status: "pending",
      notes: null
    },
    {
      title: "合规性审查",
      description: "审查企业是否合规经营，是否存在违法违规行为",
      status: "pending",
      notes: null
    },
    {
      title: "综合评估与建议",
      description: "综合评估企业情况，提出授信建议和风险控制措施",
      status: "pending",
      notes: null
    }
  ];

  res.json({ checklist });
});

// 完成尽调步骤
app.post("/api/assistant/due-diligence/step", (req, res) => {
  const { stepIndex, customerId, todoId, checklistItem } = req.body;
  
  // 生成完成说明
  const notesMap = {
    0: "已核实企业基本信息，注册信息准确，法人代表身份确认，经营范围符合要求。",
    1: "企业经营状况良好，主营业务稳定，在细分市场具有一定竞争优势。",
    2: "企业财务状况健康，资产负债率合理，现金流充足，盈利能力稳定。",
    3: "所在行业处于成长期，市场前景良好，竞争格局相对稳定。",
    4: "识别出部分经营风险，但整体可控，建议加强风险监控。",
    5: "企业信用记录良好，还款能力充足，已提供有效担保。",
    6: "企业合规经营，未发现重大违法违规行为。",
    7: "综合评估企业情况良好，建议给予授信支持，同时加强贷后管理。"
  };

  res.json({
    success: true,
    notes: notesMap[stepIndex] || "步骤已完成"
  });
});

// 生成分析结果
app.post("/api/assistant/due-diligence/analyze", (req, res) => {
  const { customerId, todoId, checklist } = req.body;
  
  const analysis = {
    sections: [
      {
        title: "企业基本情况",
        content: "该企业成立于2015年，主要从事科技研发和产品销售，注册资本5000万元，实缴资本3000万元。企业法人代表为张三，具有丰富的行业经验。企业经营范围包括：软件开发、技术咨询、产品销售等。企业目前处于成长期，业务规模持续扩大。"
      },
      {
        title: "经营状况分析",
        content: "企业主营业务为软件开发和技术服务，在细分市场具有一定的竞争优势。近年来，企业业务收入稳步增长，客户结构稳定，主要客户为大型企业和政府机构。企业经营模式成熟，具备较强的市场拓展能力。"
      },
      {
        title: "财务状况评估",
        content: "企业财务状况整体健康。资产总额约2亿元，负债总额约8000万元，资产负债率40%，处于合理水平。企业现金流充足，经营活动现金流为正，具备良好的偿债能力。企业盈利能力稳定，近三年净利润率保持在15%左右。"
      },
      {
        title: "行业与市场分析",
        content: "企业所在行业为软件和信息服务业，属于国家鼓励发展的战略性新兴产业。行业整体处于快速发展期，市场需求旺盛，发展前景良好。行业竞争格局相对稳定，头部企业优势明显，中小企业通过差异化竞争也能获得一定市场份额。"
      }
    ],
    risks: [
      {
        level: "中等风险",
        description: "企业业务集中度较高，主要依赖少数大客户，存在客户集中风险。"
      },
      {
        level: "低风险",
        description: "行业技术更新较快，企业需要持续投入研发以保持竞争优势。"
      }
    ]
  };

  res.json({ analysis });
});

// 生成尽调报告
app.post("/api/assistant/due-diligence/report", (req, res) => {
  const { customerId, todoId, checklist, analysis } = req.body;
  
  const report = {
    filename: `尽调报告_${customerId || "客户"}_${new Date().toISOString().split('T')[0]}.pdf`,
    downloadUrl: "#", // 实际应用中应该是真实的下载链接
    content: "尽调报告已生成，包含完整的尽调清单、分析结果和建议。"
  };

  res.json({ report });
});

// ====== 启动服务 ======
app.listen(PORT, () => {
  console.log(`CRM mock backend is running on http://localhost:${PORT}`);
});