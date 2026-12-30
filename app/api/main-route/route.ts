import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export interface MainJsonData {
  eyebrow: string;
  titleLine1: string;
  titleAccent: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  bottomLeftText: string;
  bottomRightText: string;
}

const DEFAULT_MAIN_DATA: MainJsonData = {
  eyebrow: "YÖRÜK TEKNOLOJİ TAKIMI",
  titleLine1: "Fikirden gerçeğe,",
  titleAccent: "gelecekten öteye.",
  description:
    "Farklı disiplinlerde mühendislik üretiyor, yenilikçi teknolojileri gerçeğe dönüştürüyoruz.",
  primaryCtaLabel: "Bizi Tanıyın",
  primaryCtaHref: "#hakkimizda",
  secondaryCtaLabel: "Projelerimizi Keşfet",
  secondaryCtaHref: "/projeler/ida",
  bottomLeftText: "Deniz · Kara · Hava · Roket · Robot",
  bottomRightText: "Otonom & Mühendislik",
};

const MAIN_JSON_PATH = path.join(
  process.cwd(),
  "sanity",
  "data",
  "main",
  "main.json"
);

function normalizeMainData(
  raw: Partial<MainJsonData> | null | undefined,
  fallback: MainJsonData
): MainJsonData {
  if (!raw || typeof raw !== "object") {
    return fallback;
  }

  return {
    eyebrow: typeof raw.eyebrow === "string" ? raw.eyebrow : fallback.eyebrow,
    titleLine1:
      typeof raw.titleLine1 === "string" ? raw.titleLine1 : fallback.titleLine1,
    titleAccent:
      typeof raw.titleAccent === "string"
        ? raw.titleAccent
        : fallback.titleAccent,
    description:
      typeof raw.description === "string"
        ? raw.description
        : fallback.description,
    primaryCtaLabel:
      typeof raw.primaryCtaLabel === "string"
        ? raw.primaryCtaLabel
        : fallback.primaryCtaLabel,
    primaryCtaHref:
      typeof raw.primaryCtaHref === "string"
        ? raw.primaryCtaHref
        : fallback.primaryCtaHref,
    secondaryCtaLabel:
      typeof raw.secondaryCtaLabel === "string"
        ? raw.secondaryCtaLabel
        : fallback.secondaryCtaLabel,
    secondaryCtaHref:
      typeof raw.secondaryCtaHref === "string"
        ? raw.secondaryCtaHref
        : fallback.secondaryCtaHref,
    bottomLeftText:
      typeof raw.bottomLeftText === "string"
        ? raw.bottomLeftText
        : fallback.bottomLeftText,
    bottomRightText:
      typeof raw.bottomRightText === "string"
        ? raw.bottomRightText
        : fallback.bottomRightText,
  };
}

async function readMainJson(): Promise<MainJsonData> {
  try {
    const raw = await fs.readFile(MAIN_JSON_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<MainJsonData>;
    return normalizeMainData(parsed, DEFAULT_MAIN_DATA);
  } catch {
    return DEFAULT_MAIN_DATA;
  }
}

export async function GET() {
  try {
    const data = await readMainJson();
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json(
      { ok: false, error: "main.json okunamadı" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<MainJsonData>;
    const current = await readMainJson();
    const nextData = normalizeMainData(body, current);

    await fs.mkdir(path.dirname(MAIN_JSON_PATH), { recursive: true });
    await fs.writeFile(
      MAIN_JSON_PATH,
      `${JSON.stringify(nextData, null, 2)}\n`,
      "utf-8"
    );

    return NextResponse.json({ ok: true, data: nextData });
  } catch {
    return NextResponse.json(
      { ok: false, error: "main.json yazılamadı" },
      { status: 500 }
    );
  }
}