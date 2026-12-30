import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export interface SponsorlarJsonData {
  headingPrefix: string;
  headingAccent: string;
  description: string;
  countLabel: string;
}

const DEFAULT_SPONSORLAR_DATA: SponsorlarJsonData = {
  headingPrefix: "Üretimimize güç veren",
  headingAccent: "destekçilerimiz.",
  description:
    "Atölye altyapımızı, prototip üretimlerimizi ve saha çalışmalarımızı destekleyen paydaş kurum ve markalar.",
  countLabel: "08 SPONSOR",
};

const SPONSORLAR_JSON_PATH = path.join(
  process.cwd(),
  "sanity",
  "data",
  "sponsorlar_section",
  "sponsorlar.json"
);

function normalizeSponsorlarData(
  raw: Partial<SponsorlarJsonData> | null | undefined,
  fallback: SponsorlarJsonData
): SponsorlarJsonData {
  if (!raw || typeof raw !== "object") {
    return fallback;
  }

  return {
    headingPrefix:
      typeof raw.headingPrefix === "string"
        ? raw.headingPrefix
        : fallback.headingPrefix,
    headingAccent:
      typeof raw.headingAccent === "string"
        ? raw.headingAccent
        : fallback.headingAccent,
    description:
      typeof raw.description === "string"
        ? raw.description
        : fallback.description,
    countLabel:
      typeof raw.countLabel === "string" ? raw.countLabel : fallback.countLabel,
  };
}

async function readSponsorlarJson(): Promise<SponsorlarJsonData> {
  try {
    const raw = await fs.readFile(SPONSORLAR_JSON_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<SponsorlarJsonData>;
    return normalizeSponsorlarData(parsed, DEFAULT_SPONSORLAR_DATA);
  } catch {
    return DEFAULT_SPONSORLAR_DATA;
  }
}

export async function GET() {
  try {
    const data = await readSponsorlarJson();
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json(
      { ok: false, error: "sponsorlar.json okunamadı" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<SponsorlarJsonData>;
    const current = await readSponsorlarJson();
    const nextData = normalizeSponsorlarData(body, current);

    await fs.mkdir(path.dirname(SPONSORLAR_JSON_PATH), { recursive: true });
    await fs.writeFile(
      SPONSORLAR_JSON_PATH,
      `${JSON.stringify(nextData, null, 2)}\n`,
      "utf-8"
    );

    return NextResponse.json({ ok: true, data: nextData });
  } catch {
    return NextResponse.json(
      { ok: false, error: "sponsorlar.json yazılamadı" },
      { status: 500 }
    );
  }
}