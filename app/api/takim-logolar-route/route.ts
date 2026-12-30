import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

export interface TakimLogoItem {
  id: string;
  takimKodu: string;
  takimAdi: string;
  altAciklama: string;
  logo: string;
  logoAlt: string;
  aktif: boolean;
}

export interface TakimlarLogoFileData {
  baslik: string;
  logolar: TakimLogoItem[];
}

const DATA_FILE_PATH = path.join(
  process.cwd(),
  "sanity",
  "data",
  "takimlar_logo",
  "takimlar_logo.json"
);

const VARSAYILAN_LOGOLAR = [
  "/images/takimlar_logo/ida.png",
  "/images/takimlar_logo/ika.png",
  "/images/takimlar_logo/iha.png",
  "/images/takimlar_logo/roket.png",
  "/images/takimlar_logo/robot.png",
];

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null;
}

function normalizeLogos(raw: unknown): TakimLogoItem[] {
  const root = isRecord(raw) ? raw : {};
  const list = Array.isArray(root.logolar)
    ? root.logolar
    : Array.isArray(raw)
      ? raw
      : [];

  return list.filter(isRecord).map((item, idx) => {
    const takimAdi =
      typeof item.takimAdi === "string" && item.takimAdi.trim()
        ? item.takimAdi.trim()
        : `Takım ${idx + 1}`;
    const takimKodu =
      typeof item.takimKodu === "string" && item.takimKodu.trim()
        ? item.takimKodu.trim()
        : String(idx + 1).padStart(2, "0");
    const id =
      typeof item.id === "string" && item.id.trim()
        ? item.id.trim()
        : `takim-logo-${idx + 1}`;
    const altAciklama =
      typeof item.altAciklama === "string" ? item.altAciklama.trim() : "";
    const logo =
      typeof item.logo === "string" && item.logo.trim()
        ? item.logo.trim()
        : VARSAYILAN_LOGOLAR[idx] ?? "/images/takimlar_logo/ida.png";
    const logoAlt =
      typeof item.logoAlt === "string" && item.logoAlt.trim()
        ? item.logoAlt.trim()
        : `${takimAdi} Alt Takımı Logosu`;
    const aktif = typeof item.aktif === "boolean" ? item.aktif : true;

    return {
      id,
      takimKodu,
      takimAdi,
      altAciklama,
      logo,
      logoAlt,
      aktif,
    };
  });
}

async function readTakimlarLogoData(): Promise<TakimlarLogoFileData> {
  try {
    const fileContent = await fs.readFile(DATA_FILE_PATH, "utf-8");
    const parsed = JSON.parse(fileContent);
    const baslik =
      isRecord(parsed) && typeof parsed.baslik === "string" && parsed.baslik.trim()
        ? parsed.baslik.trim()
        : "Alt Takım Logoları";
    return {
      baslik,
      logolar: normalizeLogos(parsed),
    };
  } catch {
    return {
      baslik: "Alt Takım Logoları",
      logolar: [],
    };
  }
}

export async function GET() {
  try {
    const data = await readTakimlarLogoData();
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Alt takım logoları yüklenemedi." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const incomingList = Array.isArray(body?.logolar)
      ? body.logolar
      : Array.isArray(body?.kartlar)
        ? body.kartlar
        : null;

    if (!incomingList) {
      return NextResponse.json(
        { ok: false, error: "Geçerli logo verisi gönderilmedi." },
        { status: 400 }
      );
    }

    const baslik =
      typeof body?.baslik === "string" && body.baslik.trim()
        ? body.baslik.trim()
        : "Alt Takım Logoları";

    const updatedLogos = normalizeLogos({ logolar: incomingList });
    const nextData: TakimlarLogoFileData = {
      baslik,
      logolar: updatedLogos,
    };

    await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
    await fs.writeFile(
      DATA_FILE_PATH,
      JSON.stringify(nextData, null, 2),
      "utf-8"
    );

    return NextResponse.json({ ok: true, data: nextData });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Alt takım logoları kaydedilemedi." },
      { status: 500 }
    );
  }
}