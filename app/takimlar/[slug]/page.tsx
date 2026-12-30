"use client";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import sablonJson from "../../../sanity/data/takim_sablon/takim_sablon.json";
import takimlarLogoJson from "../../../sanity/data/takimlar_logo/takimlar_logo.json";

import "./alt_takimlar.css";

interface TakimDetay {
  slug: string;
  ad: string;
  alan: string;
  altBaslik: string;
  tanitim: string;
  takimHocasi?: string;
  paragrafSol: string;
  paragrafSag: string;
}

interface SablonConfig {
  backLabel: string;
  backHref: string;
  advisorHeading: string;
  takimlar: Record<string, TakimDetay>;
}

interface TakimLogoJsonEntry {
  id?: string;
  takimKodu?: string;
  takimAdi?: string;
  altAciklama?: string;
  logo?: string;
  logoAlt?: string;
  aktif?: boolean;
}

const STATIC_SAHA_GORSELLERI: Record<
  string,
  { gorsel: string; gorselAlt: string }
> = {
  ida: {
    gorsel: "/images/toplu foto/ida.jpeg",
    gorselAlt: "İDA saha ve atölye görseli",
  },
  ika: {
    gorsel: "/images/toplu foto/ika.jpeg",
    gorselAlt: "İKA takımı.",
  },
  iha: {
    gorsel: "/images/toplu foto/iha.jpeg",
    gorselAlt: "İHA takımı.",
  },
  roket: {
    gorsel: "/images/toplu foto/roket.jpeg",
    gorselAlt: "Roket takımı.",
  },
  robot: {
    gorsel: "/images/toplu foto/robot.jpeg",
    gorselAlt: "Robot takımı.",
  },
};

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null;
}

function getStr(
  rec: Record<string, unknown>,
  key: string,
  fallback = ""
): string {
  const val = rec[key];
  return typeof val === "string" ? val : fallback;
}

function normalizeKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildLogoMap(
  raw: unknown
): Record<string, { logo: string; logoAlt?: string }> {
  const root = isRecord(raw) ? raw : {};
  const list = Array.isArray(root.logolar)
    ? root.logolar
    : Array.isArray(raw)
      ? raw
      : [];

  const map: Record<string, { logo: string; logoAlt?: string }> = {};

  for (const item of list) {
    if (!isRecord(item)) continue;
    if (item.aktif === false) continue;

    const logoUrl = getStr(item, "logo").trim();
    if (!logoUrl) continue;

    const logoAlt = getStr(item, "logoAlt").trim() || undefined;
    const rawAd = getStr(item, "takimAdi").trim();
    const rawId = getStr(item, "id").trim().toLowerCase();
    const rawKod = getStr(item, "takimKodu").trim();

    const keys = new Set<string>();
    if (rawAd) {
      keys.add(rawAd.toLowerCase());
      const normAd = normalizeKey(rawAd);
      if (normAd) keys.add(normAd);
    }
    if (rawId) {
      keys.add(rawId);
      const cleanId = rawId.replace(/^takim-logo-/, "");
      if (cleanId) keys.add(cleanId);
    }
    if (rawKod) {
      keys.add(`kod-${rawKod}`);
    }

    for (const key of keys) {
      map[key] = { logo: logoUrl, logoAlt };
    }
  }

  return map;
}

function buildSablonConfig(raw: unknown): SablonConfig {
  const root = isRecord(raw) ? raw : {};
  const rawMap = isRecord(root.takimlar) ? root.takimlar : {};
  const map: Record<string, TakimDetay> = {};

  for (const [key, entry] of Object.entries(rawMap)) {
    if (!isRecord(entry)) continue;
    const cleanKey = key.trim().toLowerCase();
    if (!cleanKey) continue;

    map[cleanKey] = {
      slug: getStr(entry, "slug", cleanKey).trim().toLowerCase() || cleanKey,
      ad: getStr(entry, "ad", cleanKey.toUpperCase()),
      alan: getStr(entry, "alan"),
      altBaslik: getStr(entry, "altBaslik"),
      tanitim: getStr(entry, "tanitim"),
      takimHocasi: getStr(entry, "takimHocasi"),
      paragrafSol: getStr(entry, "paragrafSol"),
      paragrafSag: getStr(entry, "paragrafSag"),
    };
  }

  return {
    backLabel: getStr(root, "backLabel", "Alt Takımlar"),
    backHref: getStr(root, "backHref", "/#takimlar"),
    advisorHeading: getStr(root, "advisorHeading", "Akademik Danışman"),
    takimlar: map,
  };
}

const initialConfig: SablonConfig = buildSablonConfig(sablonJson);
const initialLogoMap = buildLogoMap(takimlarLogoJson);

export default function TakimDetayPage() {
  const routeParams = useParams<{ slug?: string | string[] }>();
  const rawSlug = Array.isArray(routeParams?.slug)
    ? routeParams.slug[0]
    : routeParams?.slug;

  const [config, setConfig] = useState<SablonConfig>(initialConfig);
  const [logoMap, setLogoMap] =
    useState<Record<string, { logo: string; logoAlt?: string }>>(
      initialLogoMap
    );

  const slugKey = rawSlug ? rawSlug.toLowerCase() : "";
  const takim = slugKey ? config.takimlar[slugKey] : undefined;
  const sahaGorsel = slugKey ? STATIC_SAHA_GORSELLERI[slugKey] : undefined;

  const matchedLogo =
    (slugKey ? logoMap[slugKey] : undefined) ||
    (slugKey ? logoMap[normalizeKey(slugKey)] : undefined) ||
    (takim?.ad ? logoMap[normalizeKey(takim.ad)] : undefined);

  const aktifLogo = matchedLogo?.logo ?? "";
  const aktifLogoAlt =
    matchedLogo?.logoAlt || `${takim?.ad ?? ""} Alt Takımı Logosu`;

  const [entered, setEntered] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/takim-sablon-route", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((result: { ok?: boolean; data?: unknown } | null) => {
        if (!active || !result?.ok || !result.data) return;
        setConfig(buildSablonConfig(result.data));
      })
      .catch(() => {
        // Başlangıç JSON verisi zaten yüklü
      });

    fetch("/api/takim-logolar-route", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          result: {
            ok?: boolean;
            data?: { logolar?: TakimLogoJsonEntry[] };
          } | null
        ) => {
          if (!active || !result?.ok || !result.data) return;
          setLogoMap(buildLogoMap(result.data));
        }
      )
      .catch(() => {
        // Başlangıç logo JSON verisi zaten yüklü
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setEntered(false);
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setEntered(true);
      });
    });

    return () => window.cancelAnimationFrame(raf);
  }, [rawSlug]);

  if (!rawSlug || !takim) {
    notFound();
  }

  const hocaAdi = takim.takimHocasi?.trim();

  return (
    <div
      className={`alt-takim-page min-h-screen w-full ${
        entered ? "is-entered" : ""
      }`}
    >
      <Header />

      <main className="alt-takim-main relative overflow-x-clip px-6 pt-32 pb-16 sm:px-10 sm:pt-36 sm:pb-20 lg:px-16 lg:pt-40 lg:pb-24 xl:px-20">
        <div className="mx-auto w-full max-w-7xl">
          <section className="alt-takim-card alt-takim-enter px-7 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">
            {/* Üst Satır: Alan Etiketi + Geri Dönüş */}
            <div
              style={{ "--enter-delay": "60ms" } as CSSProperties}
              className="alt-takim-enter flex items-center justify-between gap-4"
            >
              <span className="alt-takim-mono inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#18181B]/72 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#650826]" />
                <span>{takim.alan}</span>
              </span>

              <Link
                href={config.backHref}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#18181B]/65 transition-colors hover:text-[#18181B]"
              >
                <span aria-hidden="true">←</span>
                <span>{config.backLabel}</span>
              </Link>
            </div>

            {/* Logo + Normal Noktalı Başlık */}
            <div
              style={{ "--enter-delay": "130ms" } as CSSProperties}
              className="alt-takim-enter mt-7 flex items-center gap-4 sm:gap-5"
            >
              {aktifLogo ? (
                <img
                  src={aktifLogo}
                  alt={aktifLogoAlt}
                  draggable={false}
                  className="h-16 w-16 shrink-0 rounded-full object-contain sm:h-[74px] sm:w-[74px]"
                />
              ) : null}

              <div className="min-w-0">
                <h1 className="text-3xl leading-[1.06] font-semibold tracking-[-0.03em] text-[#18181B] sm:text-4xl">
                  {takim.ad}
                  <span className="alt-takim-title-dot">.</span>
                </h1>
                <p className="alt-takim-mono mt-1.5 text-xs tracking-[0.04em] text-[#18181B]/58 sm:text-[13px]">
                  {takim.altBaslik}
                </p>
              </div>
            </div>

            {/* Alt Başlığın Altında Kısa Tanıtım Yazısı */}
            <p
              style={{ "--enter-delay": "200ms" } as CSSProperties}
              className="alt-takim-enter mt-4 max-w-2xl text-sm leading-relaxed text-[#18181B]/68"
            >
              {takim.tanitim}
            </p>

            {/* Hakkımızda ile Aynı En-Boy Oranına Sahip Tek Görsel Kutusu */}
            <div
              style={{ "--enter-delay": "260ms" } as CSSProperties}
              className="alt-takim-enter relative mt-6"
            >
              <div className="alt-takim-slider-frame relative z-10 aspect-[16/10] w-full overflow-hidden rounded-[12px] sm:aspect-[16/9]">
                {sahaGorsel?.gorsel ? (
                  <img
                    src={sahaGorsel.gorsel}
                    alt={sahaGorsel.gorselAlt}
                    draggable={false}
                    className="h-full w-full rounded-[12px] object-cover"
                  />
                ) : null}
              </div>
            </div>

            {/* 2'ye Bölünmüş Paragraf Metni */}
            <div
              style={{ "--enter-delay": "330ms" } as CSSProperties}
              className="alt-takim-enter mt-9 border-t border-[#18181B]/8 pt-8"
            >
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
                <p className="text-[15px] leading-[1.72] text-[#18181B]/76 sm:text-base">
                  {takim.paragrafSol}
                </p>
                <p className="text-[15px] leading-[1.72] text-[#18181B]/76 sm:text-base">
                  {takim.paragrafSag}
                </p>
              </div>
            </div>

            {/* Kart İçinde Paragrafların Altında Takım Hocası Satırı */}
            {hocaAdi ? (
              <div
                style={{ "--enter-delay": "400ms" } as CSSProperties}
                className="alt-takim-hoca-row alt-takim-enter"
              >
                <div className="alt-takim-hoca-avatar" aria-hidden="true">
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>

                <div className="shrink-0">
                  <span className="alt-takim-mono block text-[11px] font-medium tracking-[0.15em] text-[#650826]/80 uppercase">
                    {config.advisorHeading}
                  </span>
                  <p className="mt-0.5 text-[15px] font-medium tracking-[-0.015em] text-[#18181B]/90 sm:text-base">
                    {hocaAdi}
                  </p>
                </div>

                <span aria-hidden="true" className="alt-takim-hoca-line" />
              </div>
            ) : null}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}