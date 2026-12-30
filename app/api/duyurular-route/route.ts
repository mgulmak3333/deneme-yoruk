import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export interface DuyuruOzetItem {
  kod: string;
  etiket: string;
  baslik: string;
  detay: string;
}

export interface DuyurularJsonData {
  eyebrow: string;
  headingPrefix: string;
  headingAccent: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  announcements: DuyuruOzetItem[];
}

const DEFAULT_DUYURULAR_DATA: DuyurularJsonData = {
  eyebrow: "GÜNCEL DUYURULAR",
  headingPrefix: "Takımdan",
  headingAccent: "son gelişmeler.",
  description:
    "Yeni dönem başvuruları, atölye takvimleri ve saha süreçlerine dair tüm güncel paylaşımlar tek bir sayfada.",
  ctaLabel: "Duyurular Sayfasına Git",
  ctaHref: "/duyurular",
  announcements: [
    {
      kod: "01",
      etiket: "ÜYELİK",
      baslik: "Yeni Dönem Takım Başvuruları",
      detay: "Mekanik, elektronik, yazılım ve tasarım birimleri için güncel süreç.",
    },
    {
      kod: "02",
      etiket: "ATÖLYE",
      baslik: "Haftalık Prototip ve Saha Çalışmaları",
      detay: "Laboratuvar oturumları ve test günleri duyuru sayfasında yayınlanır.",
    },
    {
      kod: "03",
      etiket: "TAKVİM",
      baslik: "Yarışma ve Etkinlik Bilgilendirmeleri",
      detay: "Son tarihler, sunumlar ve ekip içi planlamalar tek akışta yer alır.",
    },
  ],
};

const DUYURULAR_JSON_PATH = path.join(
  process.cwd(),
  "sanity",
  "data",
  "duyurular_section",
  "duyurular.json"
);

function sanitizeAnnouncements(rawItems: unknown): DuyuruOzetItem[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return DEFAULT_DUYURULAR_DATA.announcements;
  }

  return rawItems.map((item, idx) => {
    const fallback =
      DEFAULT_DUYURULAR_DATA.announcements[idx] ??
      DEFAULT_DUYURULAR_DATA.announcements[0];
    const obj =
      item && typeof item === "object" ? (item as Partial<DuyuruOzetItem>) : {};

    return {
      kod: typeof obj.kod === "string" ? obj.kod : fallback.kod,
      etiket: typeof obj.etiket === "string" ? obj.etiket : fallback.etiket,
      baslik: typeof obj.baslik === "string" ? obj.baslik : fallback.baslik,
      detay: typeof obj.detay === "string" ? obj.detay : fallback.detay,
    };
  });
}

async function readDuyurularJson(): Promise<DuyurularJsonData> {
  try {
    const raw = await fs.readFile(DUYURULAR_JSON_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DuyurularJsonData>;

    return {
      eyebrow:
        typeof parsed.eyebrow === "string"
          ? parsed.eyebrow
          : DEFAULT_DUYURULAR_DATA.eyebrow,
      headingPrefix:
        typeof parsed.headingPrefix === "string"
          ? parsed.headingPrefix
          : DEFAULT_DUYURULAR_DATA.headingPrefix,
      headingAccent:
        typeof parsed.headingAccent === "string"
          ? parsed.headingAccent
          : DEFAULT_DUYURULAR_DATA.headingAccent,
      description:
        typeof parsed.description === "string"
          ? parsed.description
          : DEFAULT_DUYURULAR_DATA.description,
      ctaLabel:
        typeof parsed.ctaLabel === "string"
          ? parsed.ctaLabel
          : DEFAULT_DUYURULAR_DATA.ctaLabel,
      ctaHref:
        typeof parsed.ctaHref === "string"
          ? parsed.ctaHref
          : DEFAULT_DUYURULAR_DATA.ctaHref,
      announcements: sanitizeAnnouncements(parsed.announcements),
    };
  } catch {
    return DEFAULT_DUYURULAR_DATA;
  }
}

export async function GET() {
  try {
    const data = await readDuyurularJson();
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json(
      { ok: false, error: "duyurular.json okunamadı" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<DuyurularJsonData>;
    const current = await readDuyurularJson();

    const nextData: DuyurularJsonData = {
      eyebrow:
        typeof body.eyebrow === "string" ? body.eyebrow : current.eyebrow,
      headingPrefix:
        typeof body.headingPrefix === "string"
          ? body.headingPrefix
          : current.headingPrefix,
      headingAccent:
        typeof body.headingAccent === "string"
          ? body.headingAccent
          : current.headingAccent,
      description:
        typeof body.description === "string"
          ? body.description
          : current.description,
      ctaLabel:
        typeof body.ctaLabel === "string" ? body.ctaLabel : current.ctaLabel,
      ctaHref:
        typeof body.ctaHref === "string" ? body.ctaHref : current.ctaHref,
      announcements:
        body.announcements !== undefined
          ? sanitizeAnnouncements(body.announcements)
          : current.announcements,
    };

    await fs.mkdir(path.dirname(DUYURULAR_JSON_PATH), { recursive: true });
    await fs.writeFile(
      DUYURULAR_JSON_PATH,
      `${JSON.stringify(nextData, null, 2)}\n`,
      "utf-8"
    );

    return NextResponse.json({ ok: true, data: nextData });
  } catch {
    return NextResponse.json(
      { ok: false, error: "duyurular.json yazılamadı" },
      { status: 500 }
    );
  }
}