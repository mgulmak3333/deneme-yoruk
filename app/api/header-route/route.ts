import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

type HeaderJsonPayload = {
  subTeamsLabel?: unknown;
  subTeamsHref?: unknown;
  aboutLabel?: unknown;
  aboutHref?: unknown;
  announcementsLabel?: unknown;
  announcementsHref?: unknown;
  sponsorsLabel?: unknown;
  sponsorsHref?: unknown;
  contactLabel?: unknown;
  contactHref?: unknown;
};

const cleanText = (value: unknown, fallback: string) => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  }
  return fallback;
};

const cleanHref = (value: unknown, fallback: string) => {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (
      trimmed.startsWith("/") ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://")
    ) {
      return trimmed;
    }
  }
  return fallback;
};

const getJsonFilePath = () =>
  path.join(process.cwd(), "sanity", "data", "header", "header.json");

export async function GET() {
  try {
    const raw = await readFile(getJsonFilePath(), "utf-8");
    const parsed = JSON.parse(raw) as HeaderJsonPayload;

    const data = {
      subTeamsLabel: cleanText(parsed.subTeamsLabel, "Duyurular"),
      subTeamsHref: cleanHref(parsed.subTeamsHref, "/#duyurular"),
      aboutLabel: cleanText(parsed.aboutLabel, "Takımlar"),
      aboutHref: cleanHref(parsed.aboutHref, "/#takimlar"),
      announcementsLabel: cleanText(parsed.announcementsLabel, "Hakkımızda"),
      announcementsHref: cleanHref(parsed.announcementsHref, "/#hakkimizda"),
      sponsorsLabel: cleanText(parsed.sponsorsLabel, "Sponsorlar"),
      sponsorsHref: cleanHref(parsed.sponsorsHref, "/#sponsorlar"),
      contactLabel: cleanText(parsed.contactLabel, "Sosyal Medya"),
      contactHref: cleanHref(parsed.contactHref, "/#sosyal_medya"),
    };

    return NextResponse.json({ ok: true, data });
  } catch (error) {
    console.error("header.json okunamadı:", error);
    return NextResponse.json(
      { ok: false, error: "JSON dosyası okunamadı" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as HeaderJsonPayload;

    const data = {
      subTeamsLabel: cleanText(body.subTeamsLabel, "Duyurular"),
      subTeamsHref: cleanHref(body.subTeamsHref, "/#duyurular"),
      aboutLabel: cleanText(body.aboutLabel, "Takımlar"),
      aboutHref: cleanHref(body.aboutHref, "/#takimlar"),
      announcementsLabel: cleanText(body.announcementsLabel, "Hakkımızda"),
      announcementsHref: cleanHref(body.announcementsHref, "/#hakkimizda"),
      sponsorsLabel: cleanText(body.sponsorsLabel, "Sponsorlar"),
      sponsorsHref: cleanHref(body.sponsorsHref, "/#sponsorlar"),
      contactLabel: cleanText(body.contactLabel, "Sosyal Medya"),
      contactHref: cleanHref(body.contactHref, "/#sosyal_medya"),
    };

    const filePath = getJsonFilePath();
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf-8");

    return NextResponse.json({ ok: true, data });
  } catch (error) {
    console.error("header.json yazılamadı:", error);
    return NextResponse.json(
      { ok: false, error: "JSON dosyasına yazılamadı" },
      { status: 500 }
    );
  }
}