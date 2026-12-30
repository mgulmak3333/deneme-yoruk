import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

export interface TakimDetay {
  slug: string;
  ad: string;
  alan: string;
  altBaslik: string;
  tanitim: string;
  takimHocasi: string;
  paragrafSol: string;
  paragrafSag: string;
}

export interface TakimSablonData {
  backLabel: string;
  backHref: string;
  advisorHeading: string;
  takimlar: Record<string, TakimDetay>;
}

const JSON_PATH = path.join(
  process.cwd(),
  "sanity",
  "data",
  "takim_sablon",
  "takim_sablon.json"
);

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null;
}

function getString(
  rec: Record<string, unknown>,
  key: string,
  fallback = ""
): string {
  const val = rec[key];
  return typeof val === "string" ? val : fallback;
}

function parseTakimMap(rawMap: unknown): Record<string, TakimDetay> {
  if (!isRecord(rawMap)) return {};
  const map: Record<string, TakimDetay> = {};

  for (const [key, entry] of Object.entries(rawMap)) {
    if (!isRecord(entry)) continue;
    const cleanKey = key.trim().toLowerCase();
    if (!cleanKey) continue;

    const slugVal =
      getString(entry, "slug", cleanKey).trim().toLowerCase() || cleanKey;

    map[cleanKey] = {
      slug: slugVal,
      ad: getString(entry, "ad", cleanKey.toUpperCase()),
      alan: getString(entry, "alan"),
      altBaslik: getString(entry, "altBaslik"),
      tanitim: getString(entry, "tanitim"),
      takimHocasi: getString(entry, "takimHocasi"),
      paragrafSol: getString(entry, "paragrafSol"),
      paragrafSag: getString(entry, "paragrafSag"),
    };
  }

  return map;
}

function parseSablonData(raw: unknown): TakimSablonData {
  const obj = isRecord(raw) ? raw : {};

  return {
    backLabel: getString(obj, "backLabel", "Alt Takımlar"),
    backHref: getString(obj, "backHref", "/#takimlar"),
    advisorHeading: getString(obj, "advisorHeading", "Akademik Danışman"),
    takimlar: parseTakimMap(obj.takimlar),
  };
}

async function readSablonJson(): Promise<TakimSablonData> {
  const raw = await fs.readFile(JSON_PATH, "utf-8");
  const parsed: unknown = JSON.parse(raw);
  return parseSablonData(parsed);
}

export async function GET() {
  try {
    const data = await readSablonJson();
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json(
      { ok: false, error: "takim_sablon.json okunamadı" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json();
    const current = await readSablonJson();
    const incoming = parseSablonData(body);

    const nextData: TakimSablonData = {
      backLabel: incoming.backLabel || current.backLabel,
      backHref: incoming.backHref || current.backHref,
      advisorHeading: incoming.advisorHeading || current.advisorHeading,
      takimlar: {
        ...current.takimlar,
        ...incoming.takimlar,
      },
    };

    await fs.mkdir(path.dirname(JSON_PATH), { recursive: true });
    await fs.writeFile(
      JSON_PATH,
      `${JSON.stringify(nextData, null, 2)}\n`,
      "utf-8"
    );

    return NextResponse.json({ ok: true, data: nextData });
  } catch {
    return NextResponse.json(
      { ok: false, error: "takim_sablon.json yazılamadı" },
      { status: 500 }
    );
  }
}