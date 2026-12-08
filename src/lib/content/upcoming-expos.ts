import type { RoutePath } from "@/lib/i18n/paths";

type BilingualText = [string, string];

export interface UpcomingExpo {
  id: "edrr" | "data" | "ciie" | "yiwu" | "textile" | "busmetro";
  path: RoutePath;
  title: BilingualText;
  banner: string;
  subtitle: string;
  date: BilingualText;
  end: string | null;
  city: BilingualText;
  venue: BilingualText | null;
  industry: string;
  image: string;
  tags: [string[], string[]];
  description: BilingualText;
  partner: boolean;
  officialWebsite?: { label: string; url: string };
}

// Partner exhibition information supplied by the client. Unconfirmed dates stay unset.
export const upcomingExpos: UpcomingExpo[] = [
  {
    id: "edrr",
    officialWebsite: { label: "EDRR China Expo", url: "https://edrr-expo.com/en" },
    path: "/edrr-2027" as const,
    title: ["EDRR China Expo 2027", "EDRR 中国应急展 2027"],
    banner: "EDRR",
    subtitle: "China Expo 2027",
    date: ["11–13 May 2027", "2027年5月11–13日"],
    end: "2027-05-13",
    city: ["Shanghai, China", "中国 · 上海"],
    industry: "rescue",
    venue: ["National Exhibition and Convention Center (Shanghai)", "国家会展中心（上海）"],
    partner: true,
    image: "/images/partners/edrr-2027.webp",
    tags: [
      [
        "Emergency Management",
        "Disaster Prevention",
        "Rescue Equipment",
        "Fire Safety",
        "Public Safety",
        "Emergency Communication",
        "Disaster Response",
      ],
      ["应急管理", "灾害预防", "救援装备", "消防安全", "公共安全", "应急通信", "灾害应对"],
    ],
    description: [
      "An international exhibition covering emergency management, disaster prevention, rescue equipment, fire safety, public security and emergency response technologies.",
      "涵盖应急管理、防灾减灾、救援装备、消防安全、公共安全及应急响应技术的国际展览会。",
    ],
  },
  {
    id: "data",
    path: "/global-data-week-2027" as const,
    title: ["Global Data Week 2027", "2027 全球数据周"],
    banner: "GLOBAL\nDATA WEEK",
    subtitle: "",
    date: ["26–27 April 2027", "2027年4月26–27日"],
    end: "2027-04-27",
    city: ["Shanghai, China", "中国 · 上海"],
    industry: "technology",
    venue: ["Shanghai World Expo Exhibition & Convention Center", "上海世博展览馆"],
    partner: true,
    image: "/images/partners/dataweek-2027.webp",
    tags: [
      [
        "Big Data",
        "Digital Economy",
        "Artificial Intelligence",
        "Data Infrastructure",
        "Digital Transformation",
        "Smart Technology",
        "Data Innovation",
      ],
      ["大数据", "数字经济", "人工智能", "数据基础设施", "数字化转型", "智能技术", "数据创新"],
    ],
    description: [
      "An international platform focused on the global data industry, digital economy, artificial intelligence, data infrastructure and digital transformation. Bringing together technology companies, industry experts, business leaders and international partners.",
      "聚焦全球数据产业、数字经济、人工智能、数据基础设施及数字化转型的国际平台，汇聚科技企业、行业专家、商业领袖及国际合作伙伴。",
    ],
  },
  {
    id: "ciie",
    officialWebsite: { label: "CIIE", url: "https://www.ciie.org/zbh/en/" },
    path: "/china-international-import-expo-2027",
    title: ["China International Import Expo (CIIE) 2027", "2027 中国国际进口博览会（进博会）"],
    banner: "CIIE\n2027",
    subtitle: "China International Import Expo",
    date: ["Dates to be confirmed", "日期待确认"],
    end: null,
    city: ["Shanghai, China", "中国 · 上海"],
    venue: ["National Exhibition and Convention Center (Shanghai)", "国家会展中心（上海）"],
    industry: "trade",
    image: "/images/partners/ciie-2027.webp",
    tags: [
      [
        "International Trade",
        "Global Sourcing",
        "Import & Export",
        "Consumer Goods",
        "Food & Beverage",
        "Automotive",
        "Medical Equipment",
      ],
      ["国际贸易", "全球采购", "进出口", "消费品", "食品饮料", "汽车", "医疗设备"],
    ],
    description: [
      "A major international import-focused trade exhibition providing a global platform for companies to showcase products, explore the Chinese market and establish business partnerships across consumer goods, food, automotive, healthcare and technology sectors.",
      "以进口为主题的重要国际贸易展览会，为消费品、食品、汽车、医疗健康及科技等领域的企业提供展示产品、开拓中国市场和建立商业合作伙伴关系的全球平台。",
    ],
    partner: true,
  },
  {
    id: "yiwu",
    officialWebsite: { label: "Yiwu Fair", url: "https://en.yiwufair.com/" },
    path: "/yiwu-fair-2027",
    title: [
      "China Yiwu International Commodities Fair 2027 (Yiwu Fair)",
      "2027 中国义乌国际小商品博览会（义博会）",
    ],
    banner: "YIWU FAIR\n2027",
    subtitle: "China Yiwu International Commodities Fair",
    date: ["Dates to be confirmed", "日期待确认"],
    end: null,
    city: ["Yiwu, Zhejiang, China", "中国 · 浙江义乌"],
    venue: ["Yiwu International Expo Center", "义乌国际博览中心"],
    industry: "consumer",
    image: "/images/partners/yiwu-2027.webp",
    tags: [
      [
        "Consumer Goods",
        "General Merchandise",
        "Household Products",
        "Daily Necessities",
        "Gifts",
        "Toys",
        "Stationery",
        "Global Sourcing",
      ],
      ["消费品", "小商品", "家居用品", "日用品", "礼品", "玩具", "文具", "全球采购"],
    ],
    description: [
      "An international trade exhibition showcasing a wide range of consumer goods and general merchandise, including household products, daily necessities, hardware, stationery, toys, gifts and accessories. Connecting global buyers with China’s manufacturing and wholesale supply chains.",
      "展示广泛消费品和小商品的国际贸易展览会，涵盖家居用品、日用品、五金、文具、玩具、礼品及配饰，连接全球买家与中国制造及批发供应链。",
    ],
    partner: true,
  },
  {
    id: "textile",
    path: "/shanghai-textile-exhibition-2027",
    title: [
      "Shanghai International Textile Industry Exhibition 2027",
      "2027 上海国际纺织工业展览会",
    ],
    banner: "SHANGHAI\nTEXTILE 2027",
    subtitle: "International Textile Industry Exhibition",
    date: ["Dates to be confirmed", "日期待确认"],
    end: null,
    city: ["Shanghai, China", "中国 · 上海"],
    venue: null,
    industry: "textile",
    image: "/images/partners/textile-2027.webp",
    tags: [
      [
        "Textile Machinery",
        "Textile Manufacturing",
        "Fabric Technology",
        "Textile Equipment",
        "Industrial Automation",
        "Smart Manufacturing",
        "Textile Materials",
      ],
      ["纺织机械", "纺织制造", "面料技术", "纺织设备", "工业自动化", "智能制造", "纺织材料"],
    ],
    description: [
      "A professional exhibition dedicated to textile manufacturing technologies, machinery, equipment, materials and industrial innovation, connecting textile manufacturers, suppliers and international buyers.",
      "专注于纺织制造技术、机械、设备、材料及产业创新的专业展览会，连接纺织制造商、供应商与国际买家。",
    ],
    partner: true,
  },
  {
    id: "busmetro",
    officialWebsite: { label: "Bus & Metro Expo", url: "https://busexpo.cn/" },
    path: "/shanghai-bus-metro-exhibition-2027",
    title: ["Shanghai International Bus & Metro Exhibition 2027", "2027 上海国际客车与地铁展览会"],
    banner: "BUS & METRO\n2027",
    subtitle: "Shanghai International Bus & Metro Exhibition",
    date: ["Dates to be confirmed", "日期待确认"],
    end: null,
    city: ["Shanghai, China", "中国 · 上海"],
    venue: ["Shanghai New International Expo Centre", "上海新国际博览中心"],
    industry: "transport",
    image: "/images/partners/busmetro-2027.webp",
    tags: [
      [
        "Bus & Coach",
        "Metro",
        "Rail Transit",
        "Electric Buses",
        "Public Transportation",
        "Smart Mobility",
        "New Energy Vehicles",
        "Transport Technology",
      ],
      ["客车", "地铁", "轨道交通", "电动公交车", "公共交通", "智慧出行", "新能源汽车", "交通技术"],
    ],
    description: [
      "A professional exhibition dedicated to public transportation, bus and coach manufacturing, rail transit, new energy vehicles and intelligent mobility solutions. Showcasing vehicles, components, transport infrastructure and advanced technologies for the future of public transportation.",
      "专注于公共交通、客车制造、轨道交通、新能源汽车及智能出行解决方案的专业展览会，展示面向未来公共交通的车辆、零部件、交通基础设施及先进技术。",
    ],
    partner: true,
  },
];

export const expoHash = (id: UpcomingExpo["id"]) => `expo-${id === "data" ? "dataweek" : id}`;
