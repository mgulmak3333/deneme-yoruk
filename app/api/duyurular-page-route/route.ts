import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";

export interface DuyuruGaleriItem {
  url: string;
  alt: string;
}

export interface DuyuruHaberItem {
  id: string;
  slug: string;
  baslik: string;
  altBaslik: string;
  tarih: string;
  kaynak: string;
  ozet: string;
  gorsel: string;
  gorselAlt: string;
  galeriGorselleri: DuyuruGaleriItem[];
  paragraflar: string[];
}

export interface DuyurularPageData {
  sayfaBasligi: string;
  etiket: string;
  geriButonMetni: string;
  geriButonHref: string;
  varsayilanGorsel: string;
  haberler: DuyuruHaberItem[];
}

const DATA_DIR = path.join(process.cwd(), "sanity", "data", "duyurular");
const DATA_FILE = path.join(DATA_DIR, "duyurular_page.json");

const DEFAULT_DATA: DuyurularPageData = {
  sayfaBasligi: "Duyurular",
  etiket: "Güncel Haberler",
  geriButonMetni: "Ana Sayfa",
  geriButonHref: "/",
  varsayilanGorsel: "/images/none_img.jpg",
  haberler: [],
};

function slugify(input: string, fallback: string): string {
  const map: Record<string, string> = {
    ç: "c",
    ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    ş: "s",
    ü: "u",
  };
  const cleaned = (input || fallback || "haber")
    .trim()
    .toLowerCase()
    .replace(/[çğıİöşü]/g, (ch) => map[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || "haber";
}

function normalizeData(raw: unknown): DuyurularPageData {
  const obj = (typeof raw === "object" && raw !== null ? raw : {}) as Record<
    string,
    unknown
  >;

  const varsayilanGorsel =
    typeof obj.varsayilanGorsel === "string" && obj.varsayilanGorsel.trim()
      ? obj.varsayilanGorsel.trim()
      : "/images/none_img.jpg";

  const rawHaberler = Array.isArray(obj.haberler) ? obj.haberler : [];

  const haberler: DuyuruHaberItem[] = rawHaberler.map((item, idx) => {
    const h = (typeof item === "object" && item !== null ? item : {}) as Record<
      string,
      unknown
    >;

    const baslik =
      typeof h.baslik === "string" && h.baslik.trim()
        ? h.baslik.trim()
        : `Haber ${idx + 1}`;
    const altBaslik =
      typeof h.altBaslik === "string" ? h.altBaslik.trim() : "";
    const slug = slugify(
      typeof h.slug === "string" ? h.slug : "",
      baslik
    );
    const id =
      typeof h.id === "string" && h.id.trim()
        ? h.id.trim()
        : `haber-${idx + 1}`;
    const tarih =
      typeof h.tarih === "string" && h.tarih.trim()
        ? h.tarih.trim()
        : new Date().toISOString().slice(0, 10);
    const kaynak =
      typeof h.kaynak === "string" && h.kaynak.trim()
        ? h.kaynak.trim()
        : "YÖRÜ-K Haber Merkezi";

    const rawGorsel =
      typeof h.gorsel === "string" ? h.gorsel.trim() : "";
    const gorsel =
      !rawGorsel || rawGorsel.toLowerCase() === "none"
        ? varsayilanGorsel
        : rawGorsel;

    const gorselAlt =
      typeof h.gorselAlt === "string" && h.gorselAlt.trim()
        ? h.gorselAlt.trim()
        : baslik;

    const rawGaleri = Array.isArray(h.galeriGorselleri)
      ? h.galeriGorselleri
      : [];
    const galeriGorselleri: DuyuruGaleriItem[] = rawGaleri
      .map((g, gIdx) => {
        const gObj = (typeof g === "object" && g !== null ? g : {}) as Record<
          string,
          unknown
        >;
        const url = typeof gObj.url === "string" ? gObj.url.trim() : "";
        if (!url || url.toLowerCase() === "none") return null;
        const alt =
          typeof gObj.alt === "string" && gObj.alt.trim()
            ? gObj.alt.trim()
            : `${baslik} - Görsel ${gIdx + 1}`;
        return { url, alt };
      })
      .filter((entry): entry is DuyuruGaleriItem => entry !== null);

    const paragraflar = Array.isArray(h.paragraflar)
      ? h.paragraflar.map((p) => String(p ?? "").trim()).filter(Boolean)
      : [];

    const ozet =
      typeof h.ozet === "string" && h.ozet.trim()
        ? h.ozet.trim()
        : altBaslik || paragraflar[0] || "Detaylar için haberi açın.";

    return {
      id,
      slug,
      baslik,
      altBaslik,
      tarih,
      kaynak,
      ozet,
      gorsel,
      gorselAlt,
      galeriGorselleri,
      paragraflar,
    };
  });

  return {
    sayfaBasligi:
      typeof obj.sayfaBasligi === "string" && obj.sayfaBasligi.trim()
        ? obj.sayfaBasligi.trim()
        : "Duyurular",
    etiket:
      typeof obj.etiket === "string" && obj.etiket.trim()
        ? obj.etiket.trim()
        : "Güncel Haberler",
    geriButonMetni:
      typeof obj.geriButonMetni === "string" && obj.geriButonMetni.trim()
        ? obj.geriButonMetni.trim()
        : "Ana Sayfa",
    geriButonHref:
      typeof obj.geriButonHref === "string" && obj.geriButonHref.trim()
        ? obj.geriButonHref.trim()
        : "/",
    varsayilanGorsel,
    haberler,
  };
}

export async function readDuyurularPageData(): Promise<DuyurularPageData> {
  try {
    const content = await fs.readFile(DATA_FILE, "utf8");
    return normalizeData(JSON.parse(content));
  } catch {
    return DEFAULT_DATA;
  }
}

export async function GET() {
  try {
    const data = await readDuyurularPageData();
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "JSON okunamadı.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const normalized = normalizeData(body);

    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(
      DATA_FILE,
      `${JSON.stringify(normalized, null, 2)}\n`,
      "utf8"
    );

    return NextResponse.json({ ok: true, data: normalized });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "JSON yazılamadı.",
      },
      { status: 500 }
    );
  }
}