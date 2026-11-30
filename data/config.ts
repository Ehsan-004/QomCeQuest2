// تنظیمات کلی سایت — اینجا را با اطلاعات واقعی انجمن خودتان عوض کنید.
export const site = {
  name: "نقطه ورود",
  tagline: "نقشه‌ی راه ورودی‌های جدید؛ از روز اول تا اولین پروژه",
  association: "انجمن علمی مهندسی کامپیوتر دانشگاه قم",
  channel: "https://t.me/example_association",
};

export type ZoneId = "gate" | "tower" | "square" | "peak" | "hut";

export type Zone = {
  id: ZoneId;
  name: string;
  blurb: string;
  color: string; // رنگ اصلی ناحیه
  // بیضی تقریبی ناحیه روی نقشه (برای کشیدن ساحل)
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  seed: number;
};


export const author = {
  name: "احسان خلوصی",
  role: "دانشجوی مهندسی کامپیوتر",
  url: "https://github.com/ehsan-004", // برای کنسول مرورگر
  links: [
    { label: "GitHub", href: "https://github.com/ehsan-004" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ehsan-kholoosi" },
  ],
};

export const credit = "طراحی‌شده توسط انجمن علمی مهندسی کامپیوتر دانشگاه قم";

// فایل‌ها را در public/logos/ بگذار
export const logos = {
  university: { src: "/logos/uni.png", alt: "لوگوی دانشگاه قم" },
  association: { src: "/logos/soc.png", alt: "لوگوی انجمن علمی مهندسی کامپیوتر" },
};


export const zones: Record<ZoneId, Zone> = {
  gate: { id: "gate", name: "دروازه", blurb: "قدم‌های اول و کارهای ضروری", color: "#D9A441", cx: 710, cy: 1075, rx: 400, ry: 160, seed: 1.3 },
  tower: { id: "tower", name: "برج آموزش", blurb: "درس، واحد، نمره و آموزش", color: "#6EA8FF", cx: 280, cy: 650, rx: 270, ry: 310, seed: 2.9 },
  square: { id: "square", name: "میدان زندگی", blurb: "غذا، خوابگاه، رفت‌وآمد و سلامت", color: "#D17B6A", cx: 1290, cy: 790, rx: 270, ry: 280, seed: 4.1 },
  peak: { id: "peak", name: "قله فرصت‌ها", blurb: "پژوهش، مسابقه، شغل و مهاجرت", color: "#7FB08A", cx: 800, cy: 225, rx: 350, ry: 195, seed: 5.7 },
  hut: { id: "hut", name: "کلبه کمک", blurb: "وقتی گیج شدی، اینجا بیا", color: "#A58BC9", cx: 800, cy: 765, rx: 260, ry: 160, seed: 0.6 },
};

export const MAP_W = 1600;
export const MAP_H = 1250;

// ماموریت هفته اول
export const missions = [
  { id: "m-card", text: "کارت دانشجویی‌ات را تحویل بگیر", to: "card" },
  { id: "m-systems", text: "حساب سامانه آموزشی را فعال کن", to: "systems" },
  { id: "m-food", text: "رزرو غذای این هفته را انجام بده", to: "food" },
  { id: "m-edu", text: "شماره مسئول آموزش را ذخیره کن", to: "edu" },
  { id: "m-club", text: "به کانال انجمن علمی بپیوند", to: "club" },
];
