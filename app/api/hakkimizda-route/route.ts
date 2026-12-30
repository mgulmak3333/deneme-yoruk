import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export interface HakkimizdaJsonData {
  headingPrefix: string;
  headingAccent: string;
  sectionDescription: string;
  paragraphLeft: string;
  paragraphRight: string;
  overlayCaption: string;
}

const DEFAULT_HAKKIMIZDA_DATA: HakkimizdaJsonData = {
  headingPrefix: "Fikirden sahaya",
  headingAccent: "tek ruhla çalışan ekip.",
  sectionDescription:
    "YÖRÜ-K Teknoloji Takımı; disiplinlerarası mühendislik yaklaşımı, saha deneyimi ve ortak üretim kültürüyle geleceğin sistemlerini geliştirir.",
  paragraphLeft:
    "YÖRÜ-K Teknoloji Takımı, teorik bilgiyi atölye ve saha çalışmalarıyla birleştiren öğrenci üyelerinden oluşur. Her yeni dönemde ortak hedefler etrafında toplanır, planlı çalışma ve deneme-yanılma süreçleriyle fikirleri çalışan prototiplere dönüştürürüz.",
  paragraphRight:
    "Mekanik, elektronik, yazılım ve tasarım birimlerimiz birbirini tamamlayan bir uyum içinde ilerler. Bilgi paylaşımı, takım içi dayanışma ve sürekli öğrenme alışkanlığı sayesinde edindiğimiz deneyimleri yeni katılan üyelerle aktararak kalıcı bir üretim kültürü sürdürürüz.",
  overlayCaption: "YÖRÜ-K Teknoloji Takımı Üyeleri",
};

const HAKKIMIZDA_JSON_PATH = path.join(
  process.cwd(),
  "sanity",
  "data",
  "hakkimizda_section",
  "hakkimizda.json"
);

async function readHakkimizdaJson(): Promise<HakkimizdaJsonData> {
  try {
    const raw = await fs.readFile(HAKKIMIZDA_JSON_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<HakkimizdaJsonData>;

    return {
      headingPrefix:
        typeof parsed.headingPrefix === "string"
          ? parsed.headingPrefix
          : DEFAULT_HAKKIMIZDA_DATA.headingPrefix,
      headingAccent:
        typeof parsed.headingAccent === "string"
          ? parsed.headingAccent
          : DEFAULT_HAKKIMIZDA_DATA.headingAccent,
      sectionDescription:
        typeof parsed.sectionDescription === "string"
          ? parsed.sectionDescription
          : DEFAULT_HAKKIMIZDA_DATA.sectionDescription,
      paragraphLeft:
        typeof parsed.paragraphLeft === "string"
          ? parsed.paragraphLeft
          : DEFAULT_HAKKIMIZDA_DATA.paragraphLeft,
      paragraphRight:
        typeof parsed.paragraphRight === "string"
          ? parsed.paragraphRight
          : DEFAULT_HAKKIMIZDA_DATA.paragraphRight,
      overlayCaption:
        typeof parsed.overlayCaption === "string"
          ? parsed.overlayCaption
          : DEFAULT_HAKKIMIZDA_DATA.overlayCaption,
    };
  } catch {
    return DEFAULT_HAKKIMIZDA_DATA;
  }
}

export async function GET() {
  try {
    const data = await readHakkimizdaJson();
    return NextResponse.json({ ok: true, data });
  } catch {
    return NextResponse.json(
      { ok: false, error: "hakkimizda.json okunamadı" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<HakkimizdaJsonData>;
    const current = await readHakkimizdaJson();

    const nextData: HakkimizdaJsonData = {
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
      paragraphLeft:
        typeof body.paragraphLeft === "string"
          ? body.paragraphLeft
          : current.paragraphLeft,
      paragraphRight:
        typeof body.paragraphRight === "string"
          ? body.paragraphRight
          : current.paragraphRight,
      overlayCaption:
        typeof body.overlayCaption === "string"
          ? body.overlayCaption
          : current.overlayCaption,
    };

    await fs.mkdir(path.dirname(HAKKIMIZDA_JSON_PATH), { recursive: true });
    await fs.writeFile(
      HAKKIMIZDA_JSON_PATH,
      `${JSON.stringify(nextData, null, 2)}\n`,
      "utf-8"
    );

    return NextResponse.json({ ok: true, data: nextData });
  } catch {
    return NextResponse.json(
      { ok: false, error: "hakkimizda.json yazılamadı" },
      { status: 500 }
    );
  }
}