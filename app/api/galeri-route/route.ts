import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

const GALERI_KATEGORILERI = [
  "İDA",
  "İHA",
  "İKA",
  "Roket",
  "Robot",
] as const;

const VARSAYILAN_GORSEL = "/images/none_img.jpg";

export interface GaleriEkGorsel {
  url: string;
  alt: string;
}

export interface GaleriOgesi {
  id: string;
  aracAdi: string;
  kategori: string;
  tarih: string;
  ozet: string;
  gorsel: string;
  gorselAlt: string;
  ekGorseller: GaleriEkGorsel[];
}

export interface GaleriSayfaVerisi {
  sayfaBasligi: string;
  etiket: string;
  geriButonMetni: string;
  geriButonHref: string;
  varsayilanGorsel: string;
  ogeler: GaleriOgesi[];
}

const VARSAYILAN_VERI: GaleriSayfaVerisi = {
  sayfaBasligi: "Galeri",
  etiket: "Araç ve Saha Arşivi",
  geriButonMetni: "Ana Sayfa",
  geriButonHref: "/",
  varsayilanGorsel: VARSAYILAN_GORSEL,
  ogeler: [],
};

const VERI_YOLU = path.join(
  process.cwd(),
  "sanity",
  "data",
  "galeri",
  "galeri.json"
);

function guvenliString(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val : fallback;
}

function guvenliGorsel(aday: unknown, fallback: string): string {
  const str = typeof aday === "string" ? aday.trim() : "";
  if (!str) return fallback;
  if (str.startsWith("/") && !str.startsWith("//")) return str;
  try {
    const parsed = new URL(str);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Geçersiz URL yoksayılır
  }
  return fallback;
}

function guvenliKategori(val: unknown): string {
  const str = typeof val === "string" ? val.trim() : "";
  if ((GALERI_KATEGORILERI as readonly string[]).includes(str)) {
    return str;
  }
  return GALERI_KATEGORILERI[0];
}

function normalizeEkGorseller(
  raw: unknown,
  fallback: string
): GaleriEkGorsel[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    )
    .map((item) => ({
      url: guvenliGorsel(item.url ?? item.gorselUrl, fallback),
      alt: guvenliString(item.alt, ""),
    }));
}

function normalizeOge(
  raw: unknown,
  index: number,
  fallback: string
): GaleriOgesi | null {
  if (typeof raw !== "object" || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  const aracAdi = guvenliString(obj.aracAdi).trim();
  const gorsel = guvenliGorsel(obj.gorsel ?? obj.gorselUrl, fallback);

  if (!aracAdi && !gorsel) return null;

  return {
    id: guvenliString(obj.id, `galeri-${index + 1}`),
    aracAdi: aracAdi || `Araç ${index + 1}`,
    kategori: guvenliKategori(obj.kategori),
    tarih: guvenliString(obj.tarih, ""),
    ozet: guvenliString(obj.ozet, ""),
    gorsel,
    gorselAlt: guvenliString(
      obj.gorselAlt,
      aracAdi || `Galeri görseli ${index + 1}`
    ),
    ekGorseller: normalizeEkGorseller(obj.ekGorseller, fallback),
  };
}

function normalizeSayfaVerisi(raw: unknown): GaleriSayfaVerisi {
  const obj =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};

  const varsayilanGorsel = guvenliGorsel(
    obj.varsayilanGorsel ?? obj.varsayilanGorselUrl,
    VARSAYILAN_GORSEL
  );

  const ogeler = Array.isArray(obj.ogeler)
    ? obj.ogeler
        .map((item, i) => normalizeOge(item, i, varsayilanGorsel))
        .filter((item): item is GaleriOgesi => item !== null)
    : [];

  return {
    sayfaBasligi: guvenliString(obj.sayfaBasligi, VARSAYILAN_VERI.sayfaBasligi),
    etiket: guvenliString(obj.etiket, VARSAYILAN_VERI.etiket),
    geriButonMetni: guvenliString(
      obj.geriButonMetni,
      VARSAYILAN_VERI.geriButonMetni
    ),
    geriButonHref: guvenliGorsel(
      obj.geriButonHref,
      VARSAYILAN_VERI.geriButonHref
    ),
    varsayilanGorsel,
    ogeler,
  };
}

export async function GET() {
  try {
    const fileContent = await fs.readFile(VERI_YOLU, "utf-8");
    const parsed = JSON.parse(fileContent);
    const data = normalizeSayfaVerisi(parsed);
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json({
      ok: true,
      data: VARSAYILAN_VERI,
    });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const kaynak =
      typeof body === "object" && body !== null && "data" in body
        ? (body as { data: unknown }).data
        : body;

    const normalized = normalizeSayfaVerisi(kaynak);
    await fs.mkdir(path.dirname(VERI_YOLU), { recursive: true });
    await fs.writeFile(
      VERI_YOLU,
      `${JSON.stringify(normalized, null, 2)}\n`,
      "utf-8"
    );

    return NextResponse.json({ ok: true, data: normalized });
  } catch {
    return NextResponse.json(
      { ok: false, error: "galeri.json kaydedilemedi." },
      { status: 500 }
    );
  }
}