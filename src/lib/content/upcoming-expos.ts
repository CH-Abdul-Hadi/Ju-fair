// Event information supplied in the client's design reference.
export const upcomingExpos = [
  {
    id: "edrr",
    path: "/edrr-2027" as const,
    title: [
      "EDRR 2027 – International Emergency Disaster Reduction & Rescue Expo",
      "EDRR 2027 国际应急减灾与救援博览会",
    ],
    banner: "EDRR",
    subtitle: "International Emergency\nDisaster Reduction & Rescue Expo",
    date: ["11–13 May 2027", "2027年5月11–13日"],
    end: "2027-05-13",
    city: ["Shanghai, China", "中国 · 上海"],
    industry: "rescue",
    image: "/images/exhibitions-rescue.jpg",
    tags: [
      ["Emergency & Rescue", "Fire Safety", "Disaster Prevention"],
      ["应急救援", "消防安全", "灾害预防"],
    ],
    description: [
      "Discover business opportunities in emergency management and rescue technologies.",
      "探索应急管理与救援技术领域的商业机遇。",
    ],
  },
  {
    id: "data",
    path: "/global-data-week-2027" as const,
    title: ["GLOBAL DATA WEEK 2027", "2027 全球数据周"],
    banner: "GLOBAL\nDATA WEEK",
    subtitle: "",
    date: ["26–27 April 2027", "2027年4月26–27日"],
    end: "2027-04-27",
    city: ["Shanghai, China", "中国 · 上海"],
    industry: "technology",
    image: "/hero.webp",
    tags: [
      ["Big Data", "AI", "Digital Technology"],
      ["大数据", "人工智能", "数字技术"],
    ],
    description: [
      "Connect with the global data industry and explore the latest innovations.",
      "连接全球数据产业，探索前沿创新成果。",
    ],
  },
  {
    id: "agritech",
    path: "/agritech-china-2027" as const,
    title: ["AgriTech China 2027", "2027 中国农业科技展"],
    banner: "AgriTech\nChina 2027",
    subtitle: "",
    date: ["17–19 March 2027", "2027年3月17–19日"],
    end: "2027-03-19",
    city: ["Beijing, China", "中国 · 北京"],
    industry: "agriculture",
    image: "/images/exhibitions-agriculture.jpg",
    tags: [
      ["Agriculture", "Smart Farming", "Food Tech"],
      ["农业", "智慧农业", "食品科技"],
    ],
    description: [
      "Explore advanced agricultural technologies and build global partnerships.",
      "探索先进农业技术，建立全球合作伙伴关系。",
    ],
  },
];

export type UpcomingExpo = (typeof upcomingExpos)[number];

export const expoHash = (id: UpcomingExpo["id"]) => `expo-${id === "data" ? "dataweek" : id}`;
