import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

export interface SponsorCardItem {
  id: string;
  ad: string;
  altYazi: string;
  gorsel: string;
  gorselAlt: string;
  href: string;
  aktif: boolean;
}

const DATA_FILE_PATH = path.join(
  process.cwd(),
  "sanity",
  "data",
  "sponsor-card",
  "sponsor-card.json"
);

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null;
}

function normalizeCards(raw: unknown): SponsorCardItem[] {
  const root = isRecord(raw) ? raw : {};
  const list = Array.isArray(root.kartlar)
    ? root.kartlar
    : Array.isArray(raw)
      ? raw
      : [];

  return list.filter(isRecord).map((item, idx) => {
    const id =
      typeof item.id === "string" && item.id.trim()
        ? item.id.trim()
        : `sponsor-${idx + 1}`;
    const ad =
      typeof item.ad === "string" && item.ad.trim()
        ? item.ad.trim()
        : `Sponsor ${idx + 1}`;
    const altYazi = typeof item.altYazi === "string" ? item.altYazi.trim() : "";
    const gorsel =
      typeof item.gorsel === "string" && item.gorsel.trim()
        ? item.gorsel.trim()
        : `/images/sponsor logo/sponsor${idx + 1}.png`;
    const gorselAlt =
      typeof item.gorselAlt === "string" && item.gorselAlt.trim()
        ? item.gorselAlt.trim()
        : `${ad} Logosu`;
    const href = typeof item.href === "string" ? item.href.trim() : "";
    const aktif = typeof item.aktif === "boolean" ? item.aktif : true;

    return { id, ad, altYazi, gorsel, gorselAlt, href, aktif };
  });
}

async function readSponsorCards(): Promise<SponsorCardItem[]> {
  try {
    const fileContent = await fs.readFile(DATA_FILE_PATH, "utf-8");
    return normalizeCards(JSON.parse(fileContent));
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    const kartlar = await readSponsorCards();
    return NextResponse.json({ ok: true, data: { kartlar } });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Sponsor kartları yüklenemedi." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const replaceAll = Boolean(body?.replaceAll);
    const incomingList = Array.isArray(body?.kartlar)
      ? body.kartlar
      : body?.kart
        ? [body.kart]
        : null;

    if (!incomingList) {
      return NextResponse.json(
        { ok: false, error: "Geçerli kart verisi gönderilmedi." },
        { status: 400 }
      );
    }

    const normalizedIncoming = normalizeCards({ kartlar: incomingList });
    let updatedCards: SponsorCardItem[];

    if (replaceAll) {
      updatedCards = normalizedIncoming;
    } else {
      const existing = await readSponsorCards();
      const mergedMap = new Map<string, SponsorCardItem>();
      for (const item of existing) mergedMap.set(item.id, item);
      for (const item of normalizedIncoming) mergedMap.set(item.id, item);
      updatedCards = Array.from(mergedMap.values());
    }

    await fs.mkdir(path.dirname(DATA_FILE_PATH), { recursive: true });
    await fs.writeFile(
      DATA_FILE_PATH,
      JSON.stringify({ kartlar: updatedCards }, null, 2),
      "utf-8"
    );

    return NextResponse.json({ ok: true, data: { kartlar: updatedCards } });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Sponsor kartları kaydedilemedi." },
      { status: 500 }
    );
  }
}