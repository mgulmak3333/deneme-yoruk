"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import takimlarJson from "../../../sanity/data/takimlar_section/takimlar.json";
import takimlarLogoJson from "../../../sanity/data/takimlar_logo/takimlar_logo.json";
import "./Takimlar.css";

interface SubTeam {
  code: string;
  title: string;
  domain: string;
  subtitle: string;
  desc: string;
  logo: string;
  logoAlt?: string;
  href: string;
  spanClass: string;
}

interface TakimlarContent {
  headingPrefix: string;
  headingAccent: string;
  sectionDescription: string;
  ctaLabel: string;
  teams: SubTeam[];
}

interface TakimLogoEntry {
  id?: string;
  takimKodu?: string;
  takimAdi?: string;
  altAciklama?: string;
  logo?: string;
  logoAlt?: string;
  aktif?: boolean;
}

const DEFAULT_SUB_TEAMS: SubTeam[] = [
  {
    code: "01",
    title: "İDA",
    domain: "Deniz",
    subtitle: "İnsansız Deniz Aracı",
    desc: "Otonom rota takibi, engel kaçınma ve su üstü görev sistemleri için deniz mühendisliği mimarisi.",
    logo: "/images/takimlar_logo/ida.png",
    logoAlt: "İDA Alt Takımı Logosu",
    href: "/takimlar/ida",
    spanClass: "lg:col-span-3",
  },
  {
    code: "02",
    title: "İKA",
    domain: "Kara",
    subtitle: "İnsansız Kara Aracı",
    desc: "Zorlu arazi koşullarında yüksek dayanım, sensör füzyonu ve otonom sürüş sistemleri.",
    logo: "/images/takimlar_logo/ika.png",
    logoAlt: "İKA Alt Takımı Logosu",
    href: "/takimlar/ika",
    spanClass: "lg:col-span-3",
  },
  {
    code: "03",
    title: "İHA",
    domain: "Hava",
    subtitle: "İnsansız Hava Aracı",
    desc: "Uçuş kontrolü, telemetri ve görüntü işleme ile hassas otonom görev icrası.",
    logo: "/images/takimlar_logo/iha.png",
    logoAlt: "İHA Alt Takımı Logosu",
    href: "/takimlar/iha",
    spanClass: "lg:col-span-2",
  },
  {
    code: "04",
    title: "Roket",
    domain: "Roket",
    subtitle: "Yüksek İrtifa Sistemleri",
    desc: "Aviyonik mimari, kurtarma sistemleri ve itki mühendisliğine odaklı yüksek irtifa çözümleri.",
    logo: "/images/takimlar_logo/roket.png",
    logoAlt: "Roket Alt Takımı Logosu",
    href: "/takimlar/roket",
    spanClass: "lg:col-span-2",
  },
  {
    code: "05",
    title: "Robot",
    domain: "Robot",
    subtitle: "Otonom Robotik Sistemler",
    desc: "Kinematik tasarım, gömülü kontrol ve akıllı görev algoritmalarıyla otonom robotik.",
    logo: "/images/takimlar_logo/robot.png",
    logoAlt: "Robot Alt Takımı Logosu",
    href: "/takimlar/robot",
    spanClass: "sm:col-span-2 lg:col-span-2",
  },
];

function applyTeamLogos(teams: SubTeam[], rawLogoData: unknown): SubTeam[] {
  const root =
    rawLogoData && typeof rawLogoData === "object"
      ? (rawLogoData as Record<string, unknown>)
      : {};
  const rawList = Array.isArray(root.logolar)
    ? (root.logolar as TakimLogoEntry[])
    : Array.isArray(rawLogoData)
      ? (rawLogoData as TakimLogoEntry[])
      : [];

  if (rawList.length === 0) {
    return teams;
  }

  return teams.map((team, idx) => {
    const matched =
      rawList.find(
        (entry) =>
          entry &&
          entry.aktif !== false &&
          ((entry.takimAdi &&
            entry.takimAdi.trim().toLowerCase() ===
              team.title.trim().toLowerCase()) ||
            (entry.takimKodu &&
              entry.takimKodu.trim() === team.code.trim()))
      ) ?? rawList[idx];

    if (!matched || matched.aktif === false) {
      return team;
    }

    const nextLogo =
      typeof matched.logo === "string" && matched.logo.trim()
        ? matched.logo.trim()
        : team.logo;

    const nextSubtitle =
      typeof matched.altAciklama === "string" && matched.altAciklama.trim()
        ? matched.altAciklama.trim()
        : team.subtitle;

    const nextLogoAlt =
      typeof matched.logoAlt === "string" && matched.logoAlt.trim()
        ? matched.logoAlt.trim()
        : `${team.title} Alt Takımı Logosu`;

    return {
      ...team,
      subtitle: nextSubtitle,
      logo: nextLogo,
      logoAlt: nextLogoAlt,
    };
  });
}

function mergeTeams(rawTeams: unknown, baseTeams: SubTeam[]): SubTeam[] {
  if (!Array.isArray(rawTeams) || rawTeams.length === 0) {
    return baseTeams;
  }

  return rawTeams.map((item, idx) => {
    const fallback =
      baseTeams[idx] ?? DEFAULT_SUB_TEAMS[idx] ?? DEFAULT_SUB_TEAMS[0];
    const obj =
      item && typeof item === "object" ? (item as Partial<SubTeam>) : {};

    return {
      code: typeof obj.code === "string" ? obj.code : fallback.code,
      title: typeof obj.title === "string" ? obj.title : fallback.title,
      domain: typeof obj.domain === "string" ? obj.domain : fallback.domain,
      subtitle:
        typeof obj.subtitle === "string" ? obj.subtitle : fallback.subtitle,
      desc: typeof obj.desc === "string" ? obj.desc : fallback.desc,
      logo:
        typeof obj.logo === "string" && obj.logo.trim()
          ? obj.logo.trim()
          : fallback.logo,
      logoAlt: fallback.logoAlt,
      href: typeof obj.href === "string" ? obj.href : fallback.href,
      spanClass: fallback.spanClass,
    };
  });
}

const initialContent: TakimlarContent = {
  headingPrefix: takimlarJson.headingPrefix ?? "Sahada görev alan",
  headingAccent: takimlarJson.headingAccent ?? "mühendislik birimleri.",
  sectionDescription:
    takimlarJson.sectionDescription ??
    "Denizden gökyüzüne, otonom araçlardan roket ve robotik sistemlere uzanan beş uzman alt takım.",
  ctaLabel: takimlarJson.ctaLabel ?? "İncele",
  teams: applyTeamLogos(
    mergeTeams(takimlarJson.teams, DEFAULT_SUB_TEAMS),
    takimlarLogoJson
  ),
};

export default function Takimlar() {
  const [content, setContent] = useState<TakimlarContent>(initialContent);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/takimlar-route", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (result: { ok?: boolean; data?: Partial<TakimlarContent> } | null) => {
          if (!active || !result?.ok || !result.data) return;
          setContent((prev) => ({
            headingPrefix: result.data?.headingPrefix ?? prev.headingPrefix,
            headingAccent: result.data?.headingAccent ?? prev.headingAccent,
            sectionDescription:
              result.data?.sectionDescription ?? prev.sectionDescription,
            ctaLabel: result.data?.ctaLabel ?? prev.ctaLabel,
            teams: mergeTeams(result.data?.teams, prev.teams),
          }));
        }
      )
      .catch(() => {
        // Başlangıç JSON verisi zaten yüklü
      });

    fetch("/api/takim-logolar-route", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          result: { ok?: boolean; data?: { logolar?: unknown[] } } | null
        ) => {
          if (!active || !result?.ok || !result.data) return;
          setContent((prev) => ({
            ...prev,
            teams: applyTeamLogos(prev.teams, result.data),
          }));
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
    const target = sectionRef.current;
    if (!target) return;

    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="takimlar"
      aria-labelledby="takimlar-heading"
      className={`takimlar-section relative w-full overflow-x-clip px-6 pt-20 pb-16 text-[#18181B] sm:px-10 sm:pt-24 sm:pb-20 lg:px-16 lg:pt-28 lg:pb-24 xl:px-20 ${
        isVisible ? "is-visible" : ""
      }`}
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Üst Başlık Alanı */}
        <div className="flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end md:pb-10">
          <h2
            id="takimlar-heading"
            style={{ "--reveal-delay": "60ms" } as CSSProperties}
            className="takimlar-reveal takimlar-display text-3xl font-medium tracking-[-0.03em] text-[#18181B]/95 sm:text-5xl"
          >
            {content.headingPrefix}{" "}
            <span className="text-[#650826]">{content.headingAccent}</span>
          </h2>

          <p
            style={{ "--reveal-delay": "150ms" } as CSSProperties}
            className="takimlar-reveal max-w-md text-xs leading-relaxed text-[#18181B]/65 sm:text-sm"
          >
            {content.sectionDescription}
          </p>
        </div>

        {/* Apple Tarzı Cam Kart Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
          {content.teams.map((team, index) => {
            const cardBaseDelay = 200 + index * 90;

            return (
              <Link
                key={`${team.code}-${team.title}-${index}`}
                href={team.href}
                style={{ "--reveal-delay": `${cardBaseDelay}ms` } as CSSProperties}
                className={`takimlar-reveal apple-glass-card group relative flex min-h-[296px] flex-col justify-between overflow-hidden rounded-[32px] p-7 ${team.spanClass}`}
              >
                {/* İç Cam Işık Yansıması */}
                <span aria-hidden="true" className="apple-glass-sheen" />

                <div className="relative z-10">
                  {/* Kart İçi 1: Kalıpsız Domain Yazısı + Sağda İnce Yönlendirme */}
                  <div
                    style={{ "--inner-delay": `${cardBaseDelay + 90}ms` } as CSSProperties}
                    className="card-inner-reveal flex items-center justify-between gap-4"
                  >
                    <span className="apple-domain takimlar-mono inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.14em] uppercase">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#650826]" />
                      <span>{team.domain}</span>
                    </span>

                    <span className="apple-chevron inline-flex items-center gap-1 text-xs font-medium text-[#18181B]/55 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#650826]">
                      <span>{content.ctaLabel}</span>
                      <svg
                        className="h-3.5 w-3.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </div>

                  {/* Kart İçi 2: Sağdaki Yazıyla Aynı Yükseklikte Kutusuz Logo + Başlık */}
                  <div
                    style={{ "--inner-delay": `${cardBaseDelay + 170}ms` } as CSSProperties}
                    className="card-inner-reveal mt-8 flex items-center gap-4"
                  >
                    <img
                      src={team.logo}
                      alt={team.logoAlt || `${team.title} Alt Takımı Logosu`}
                      draggable={false}
                      className="apple-team-logo h-11 w-auto shrink-0 object-contain transition-transform duration-500 group-hover:scale-[1.04] sm:h-12"
                    />

                    <div className="flex flex-col justify-center">
                      <h3 className="takimlar-title text-2xl leading-none font-medium tracking-[-0.025em] text-[#18181B] transition-colors duration-300 group-hover:text-[#650826] sm:text-[28px]">
                        {team.title}
                      </h3>
                      <p className="takimlar-mono mt-1.5 text-[11px] leading-none text-[#18181B]/58">
                        {team.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Kart İçi 3: Kısa ve Net Açıklama */}
                  <p
                    style={{ "--inner-delay": `${cardBaseDelay + 240}ms` } as CSSProperties}
                    className="card-inner-reveal mt-5 max-w-md text-sm leading-relaxed text-[#18181B]/72"
                  >
                    {team.desc}
                  </p>
                </div>

                {/* Kart İçi 4: Alt Minimal İndeks Satırı */}
                <div
                  style={{ "--inner-delay": `${cardBaseDelay + 300}ms` } as CSSProperties}
                  className="card-inner-reveal relative z-10 mt-8 flex items-center justify-between pt-2"
                >
                  <span className="takimlar-mono text-[11px] tracking-[0.16em] text-[#18181B]/40">
                    {team.code}
                  </span>
                  <span className="h-[1px] w-10 bg-[#18181B]/12 transition-all duration-500 group-hover:w-16 group-hover:bg-[#650826]/45" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}