import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

export interface FooterNavItem {
  label: string;
  href: string;
  sectionId: string;
}

export interface FooterLinkItem {
  name: string;
  href: string;
}

export interface FooterJsonData {
  description: string;
  teamBadgeLabel: string;
  exploreHeading: string;
  developersHeading: string;
  socialHeading: string;
  copyrightOwner: string;
  copyrightSuffix: string;
  backToTopLabel: string;
  navigationItems: FooterNavItem[];
  developers: FooterLinkItem[];
  socialLinks: FooterLinkItem[];
}

const DEFAULT_FOOTER_DATA: FooterJsonData = {
  description:
    "Mühendislik, tasarım, yazılım ve saha üretimini tek bir çatı altında buluşturan YÖRÜ-K Teknoloji Takımı.",
  teamBadgeLabel: "Araştırma Geliştirme ekibi",
  exploreHeading: "Keşfet",
  developersHeading: "Geliştiriciler",
  socialHeading: "Sosyal Medya",
  copyrightOwner: "YÖRÜ-K Teknoloji Takımı",
  copyrightSuffix: "Tüm hakları saklıdır.",
  backToTopLabel: "Yukarı çık",
  navigationItems: [
    { label: "Alt Takımlar", href: "/#takimlar", sectionId: "takimlar" },
    { label: "Hakkımızda", href: "/#hakkimizda", sectionId: "hakkimizda" },
    { label: "Duyurular", href: "/#duyurular", sectionId: "duyurular" },
    { label: "Sponsorlar", href: "/#sponsorlar", sectionId: "sponsorlar" },
    { label: "İletişim", href: "/iletisim", sectionId: "" },
  ],
  developers: [
    { name: "Musa Gülmak", href: "https://github.com/gelistirici-01" },
    { name: "Asya Derince", href: "https://github.com/gelistirici-02" },
    { name: "Muhammed Emir Arslan", href: "https://github.com/gelistirici-03" },
  ],
  socialLinks: [
    {
      name: "YouTube",
      href: "https://www.youtube.com/@yorukteknoloji",
    },
    {
      name: "Twitter",
      href: "https://x.com/yorukteknoloji",
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/company/yoruk-teknoloji-takimi",
    },
    {
      name: "Instagram",
      href: "https://www.instagram.com/yorukteknoloji",
    },
  ],
};

const FOOTER_JSON_PATH = path.join(
  process.cwd(),
  "sanity",
  "data",
  "footer",
  "footer.json"
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getString(record: Record<string, unknown>, key: string, fallback: string): string {
  const val = record[key];
  return typeof val === "string" ? val : fallback;
}

function sanitizeNavItems(raw: unknown): FooterNavItem[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_FOOTER_DATA.navigationItems;
  }

  return raw.map((item, idx) => {
    const fallback =
      DEFAULT_FOOTER_DATA.navigationItems[idx] ??
      DEFAULT_FOOTER_DATA.navigationItems[0];
    const obj = isRecord(item) ? item : {};

    return {
      label: getString(obj, "label", fallback.label),
      href: getString(obj, "href", fallback.href),
      sectionId: getString(obj, "sectionId", fallback.sectionId).trim(),
    };
  });
}

function sanitizeLinkItems(
  raw: unknown,
  fallbackList: FooterLinkItem[]
): FooterLinkItem[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return fallbackList;
  }

  return raw.map((item, idx) => {
    const fallback = fallbackList[idx] ?? fallbackList[0];
    const obj = isRecord(item) ? item : {};

    return {
      name: getString(obj, "name", fallback.name),
      href: getString(obj, "href", fallback.href),
    };
  });
}

function normalizeFooterData(
  raw: unknown,
  fallback: FooterJsonData
): FooterJsonData {
  const obj = isRecord(raw) ? raw : {};

  return {
    description: getString(obj, "description", fallback.description),
    teamBadgeLabel: getString(obj, "teamBadgeLabel", fallback.teamBadgeLabel),
    exploreHeading: getString(obj, "exploreHeading", fallback.exploreHeading),
    developersHeading: getString(
      obj,
      "developersHeading",
      fallback.developersHeading
    ),
    socialHeading: getString(obj, "socialHeading", fallback.socialHeading),
    copyrightOwner: getString(obj, "copyrightOwner", fallback.copyrightOwner),
    copyrightSuffix: getString(obj, "copyrightSuffix", fallback.copyrightSuffix),
    backToTopLabel: getString(obj, "backToTopLabel", fallback.backToTopLabel),
    navigationItems:
      obj.navigationItems !== undefined
        ? sanitizeNavItems(obj.navigationItems)
        : fallback.navigationItems,
    developers:
      obj.developers !== undefined
        ? sanitizeLinkItems(obj.developers, fallback.developers)
        : fallback.developers,
    socialLinks:
      obj.socialLinks !== undefined
        ? sanitizeLinkItems(obj.socialLinks, fallback.socialLinks)
        : fallback.socialLinks,
  };
}

async function readFooterJson(): Promise<FooterJsonData> {
  try {
    const raw = await fs.readFile(FOOTER_JSON_PATH, "utf-8");
    const parsed: unknown = JSON.parse(raw);
    return normalizeFooterData(parsed, DEFAULT_FOOTER_DATA);
  } catch {
    return DEFAULT_FOOTER_DATA;
  }
}

export async function GET() {
  try {
    const data = await readFooterJson();
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json(
      { ok: false, error: "footer.json okunamadı" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json();
    const current = await readFooterJson();
    const nextData = normalizeFooterData(body, current);

    await fs.mkdir(path.dirname(FOOTER_JSON_PATH), { recursive: true });
    await fs.writeFile(
      FOOTER_JSON_PATH,
      `${JSON.stringify(nextData, null, 2)}\n`,
      "utf-8"
    );

    return NextResponse.json({ ok: true, data: nextData });
  } catch {
    return NextResponse.json(
      { ok: false, error: "footer.json yazılamadı" },
      { status: 500 }
    );
  }
}