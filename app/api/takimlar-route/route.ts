import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export interface TakimlarTeamItem {
  code: string;
  title: string;
  domain: string;
  subtitle: string;
  desc: string;
  href: string;
}

export interface TakimlarJsonData {
  headingPrefix: string;
  headingAccent: string;
  sectionDescription: string;
  ctaLabel: string;
  teams: TakimlarTeamItem[];
}

const DEFAULT_TAKIMLAR_DATA: TakimlarJsonData = {
  headingPrefix: "Sahada görev alan",
  headingAccent: "mühendislik birimleri.",
  sectionDescription:
    "Denizden gökyüzüne, otonom araçlardan roket ve robotik sistemlere uzanan beş uzman alt takım.",
  ctaLabel: "İncele",
  teams: [
    {
      code: "01",
      title: "İDA",
      domain: "Deniz",
      subtitle: "İnsansız Deniz Aracı",
      desc: "Otonom rota takibi, engel kaçınma ve su üstü görev sistemleri için deniz mühendisliği mimarisi.",
      href: "/takimlar/ida",
    },
    {
      code: "02",
      title: "İKA",
      domain: "Kara",
      subtitle: "İnsansız Kara Aracı",
      desc: "Zorlu arazi koşullarında yüksek dayanım, sensör füzyonu ve otonom sürüş sistemleri.",
      href: "/takimlar/ika",
    },
    {
      code: "03",
      title: "İHA",
      domain: "Hava",
      subtitle: "İnsansız Hava Aracı",
      desc: "Uçuş kontrolü, telemetri ve görüntü işleme ile hassas otonom görev icrası.",
      href: "/takimlar/iha",
    },
    {
      code: "04",
      title: "Roket",
      domain: "Roket",
      subtitle: "Yüksek İrtifa Sistemleri",
      desc: "Aviyonik mimari, kurtarma sistemleri ve itki mühendisliğine odaklı yüksek irtifa çözümleri.",
      href: "/takimlar/roket",
    },
    {
      code: "05",
      title: "Robot",
      domain: "Robot",
      subtitle: "Otonom Robotik Sistemler",
      desc: "Kinematik tasarım, gömülü kontrol ve akıllı görev algoritmalarıyla otonom robotik.",
      href: "/takimlar/robot",
    },
  ],
};

const TAKIMLAR_JSON_PATH = path.join(
  process.cwd(),
  "sanity",
  "data",
  "takimlar_section",
  "takimlar.json"
);

function sanitizeTeams(rawTeams: unknown): TakimlarTeamItem[] {
  if (!Array.isArray(rawTeams) || rawTeams.length === 0) {
    return DEFAULT_TAKIMLAR_DATA.teams;
  }

  return rawTeams.map((item, idx) => {
    const fallback =
      DEFAULT_TAKIMLAR_DATA.teams[idx] ?? DEFAULT_TAKIMLAR_DATA.teams[0];
    const obj =
      item && typeof item === "object"
        ? (item as Partial<TakimlarTeamItem>)
        : {};

    return {
      code: typeof obj.code === "string" ? obj.code : fallback.code,
      title: typeof obj.title === "string" ? obj.title : fallback.title,
      domain: typeof obj.domain === "string" ? obj.domain : fallback.domain,
      subtitle:
        typeof obj.subtitle === "string" ? obj.subtitle : fallback.subtitle,
      desc: typeof obj.desc === "string" ? obj.desc : fallback.desc,
      href: typeof obj.href === "string" ? obj.href : fallback.href,
    };
  });
}

async function readTakimlarJson(): Promise<TakimlarJsonData> {
  try {
    const raw = await fs.readFile(TAKIMLAR_JSON_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<TakimlarJsonData>;

    return {
      headingPrefix:
        typeof parsed.headingPrefix === "string"
          ? parsed.headingPrefix
          : DEFAULT_TAKIMLAR_DATA.headingPrefix,
      headingAccent:
        typeof parsed.headingAccent === "string"
          ? parsed.headingAccent
          : DEFAULT_TAKIMLAR_DATA.headingAccent,
      sectionDescription:
        typeof parsed.sectionDescription === "string"
          ? parsed.sectionDescription
          : DEFAULT_TAKIMLAR_DATA.sectionDescription,
      ctaLabel:
        typeof parsed.ctaLabel === "string"
          ? parsed.ctaLabel
          : DEFAULT_TAKIMLAR_DATA.ctaLabel,
      teams: sanitizeTeams(parsed.teams),
    };
  } catch {
    return DEFAULT_TAKIMLAR_DATA;
  }
}

export async function GET() {
  try {
    const data = await readTakimlarJson();
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json(
      { ok: false, error: "takimlar.json okunamadı" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<TakimlarJsonData>;
    const current = await readTakimlarJson();

    const nextData: TakimlarJsonData = {
      headingPrefix:
        typeof body.headingPrefix === "string"
          ? body.headingPrefix
          : current.headingPrefix,
      headingAccent:
        typeof body.headingAccent === "string"
          ? body.headingAccent
          : current.headingAccent,
      sectionDescription:
        typeof body.sectionDescription === "string"
          ? body.sectionDescription
          : current.sectionDescription,
      ctaLabel:
        typeof body.ctaLabel === "string" ? body.ctaLabel : current.ctaLabel,
      teams: body.teams !== undefined ? sanitizeTeams(body.teams) : current.teams,
    };

    await fs.mkdir(path.dirname(TAKIMLAR_JSON_PATH), { recursive: true });
    await fs.writeFile(
      TAKIMLAR_JSON_PATH,
      `${JSON.stringify(nextData, null, 2)}\n`,
      "utf-8"
    );

    return NextResponse.json({ ok: true, data: nextData });
  } catch {
    return NextResponse.json(
      { ok: false, error: "takimlar.json yazılamadı" },
      { status: 500 }
    );
  }
}