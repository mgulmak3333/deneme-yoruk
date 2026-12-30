"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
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

const STORAGE_KEY = "yoruk_takimlar_live_cache_v1";

const TEAM_SLOTS: Array<{
  code: string;
  href: string;
  spanClass: string;
  fallbackLogo: string;
}> = [
  {
    code: "01",
    href: "/takimlar/ida",
    spanClass: "lg:col-span-3",
    fallbackLogo: "/images/takimlar_logo/ida.png",
  },
  {
    code: "02",
    href: "/takimlar/ika",
    spanClass: "lg:col-span-3",
    fallbackLogo: "/images/takimlar_logo/ika.png",
  },
  {
    code: "03",
    href: "/takimlar/iha",
    spanClass: "lg:col-span-2",
    fallbackLogo: "/images/takimlar_logo/iha.png",
  },
  {
    code: "04",
    href: "/takimlar/roket",
    spanClass: "lg:col-span-2",
    fallbackLogo: "/images/takimlar_logo/roket.png",
  },
  {
    code: "05",
    href: "/takimlar/robot",
    spanClass: "sm:col-span-2 lg:col-span-2",
    fallbackLogo: "/images/takimlar_logo/robot.png",
  },
];

const EMPTY_TAKIMLAR_CONTENT: TakimlarContent = {
  headingPrefix: "",
  headingAccent: "",
  sectionDescription: "",
  ctaLabel: "",
  teams: [],
};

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

  if (rawList.length === 0 || teams.length === 0) {
    return teams;
  }

  return teams.map((team, idx) => {
    const matched =
      rawList.find(
        (entry) =>
          entry &&
          entry.aktif !== false &&
          ((entry.takimAdi &&
            team.title &&
            entry.takimAdi.trim().toLowerCase() ===
              team.title.trim().toLowerCase()) ||
            (entry.takimKodu &&
              team.code &&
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
        : team.logoAlt ||
          (team.title ? `${team.title} Alt Takımı Logosu` : "");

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
    const slot = TEAM_SLOTS[idx] ?? {
      code: String(idx + 1).padStart(2, "0"),
      href: "/",
      spanClass: "lg:col-span-2",
      fallbackLogo: "",
    };
    const fallback = baseTeams[idx];
    const obj =
      item && typeof item === "object" ? (item as Partial<SubTeam>) : {};

    const title =
      typeof obj.title === "string" && obj.title.trim()
        ? obj.title.trim()
        : (fallback?.title ?? "");

    const logo =
      typeof obj.logo === "string" && obj.logo.trim()
        ? obj.logo.trim()
        : fallback?.logo || slot.fallbackLogo;

    return {
      code:
        typeof obj.code === "string" && obj.code.trim()
          ? obj.code.trim()
          : fallback?.code || slot.code,
      title,
      domain:
        typeof obj.domain === "string" && obj.domain.trim()
          ? obj.domain.trim()
          : (fallback?.domain ?? ""),
      subtitle:
        typeof obj.subtitle === "string" && obj.subtitle.trim()
          ? obj.subtitle.trim()
          : (fallback?.subtitle ?? ""),
      desc:
        typeof obj.desc === "string" && obj.desc.trim()
          ? obj.desc.trim()
          : (fallback?.desc ?? ""),
      logo,
      logoAlt:
        typeof obj.logoAlt === "string" && obj.logoAlt.trim()
          ? obj.logoAlt.trim()
          : fallback?.logoAlt || (title ? `${title} Alt Takımı Logosu` : ""),
      href:
        typeof obj.href === "string" && obj.href.trim()
          ? obj.href.trim()
          : fallback?.href || slot.href,
      spanClass: fallback?.spanClass || slot.spanClass,
    };
  });
}

function normalizeTakimlarContent(
  source?: Partial<TakimlarContent> | null,
  fallback?: TakimlarContent
): TakimlarContent {
  const base = fallback ?? EMPTY_TAKIMLAR_CONTENT;
  return {
    headingPrefix:
      typeof source?.headingPrefix === "string"
        ? source.headingPrefix.trim()
        : base.headingPrefix,
    headingAccent:
      typeof source?.headingAccent === "string"
        ? source.headingAccent.trim()
        : base.headingAccent,
    sectionDescription:
      typeof source?.sectionDescription === "string"
        ? source.sectionDescription.trim()
        : base.sectionDescription,
    ctaLabel:
      typeof source?.ctaLabel === "string"
        ? source.ctaLabel.trim()
        : base.ctaLabel,
    teams: mergeTeams(source?.teams, base.teams),
  };
}

function readCachedTakimlar(): TakimlarContent {
  if (typeof window === "undefined") {
    return EMPTY_TAKIMLAR_CONTENT;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_TAKIMLAR_CONTENT;
    const parsed = JSON.parse(raw) as Partial<TakimlarContent>;
    return normalizeTakimlarContent(parsed, EMPTY_TAKIMLAR_CONTENT);
  } catch {
    return EMPTY_TAKIMLAR_CONTENT;
  }
}

function writeCachedTakimlar(values: TakimlarContent) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Depolama erişilemezse sessizce geçilir
  }
}

export default function Takimlar() {
  const [content, setContent] = useState<TakimlarContent>(() =>
    readCachedTakimlar()
  );
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let active = true;

    const loadTakimlarData = async () => {
      try {
        const [takimlarRes, logoRes] = await Promise.all([
          fetch(`/api/takimlar-route?_t=${Date.now()}`, { cache: "no-store" }),
          fetch(`/api/takim-logolar-route?_t=${Date.now()}`, {
            cache: "no-store",
          }),
        ]);

        const takimlarJson = takimlarRes.ok
          ? ((await takimlarRes.json()) as {
              ok?: boolean;
              data?: Partial<TakimlarContent>;
            })
          : null;

        const logoJson = logoRes.ok
          ? ((await logoRes.json()) as {
              ok?: boolean;
              data?: { logolar?: unknown[] };
            })
          : null;

        if (!active) return;

        setContent((prev) => {
          let next = prev;

          if (takimlarJson?.ok && takimlarJson.data) {
            next = normalizeTakimlarContent(takimlarJson.data, next);
          }

          if (logoJson?.ok && logoJson.data) {
            next = {
              ...next,
              teams: applyTeamLogos(next.teams, logoJson.data),
            };
          }

          writeCachedTakimlar(next);
          return next;
        });
      } catch {
        // Ağ hatasında mevcut veriler korunur
      }
    };

    loadTakimlarData();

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
                    style={
                      { "--inner-delay": `${cardBaseDelay + 90}ms` } as CSSProperties
                    }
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
                    style={
                      { "--inner-delay": `${cardBaseDelay + 170}ms` } as CSSProperties
                    }
                    className="card-inner-reveal mt-8 flex items-center gap-4"
                  >
                    {team.logo ? (
                      <img
                        src={team.logo}
                        alt={
                          team.logoAlt ||
                          (team.title ? `${team.title} Alt Takımı Logosu` : "")
                        }
                        draggable={false}
                        className="apple-team-logo h-11 w-auto shrink-0 object-contain transition-transform duration-500 group-hover:scale-[1.04] sm:h-12"
                      />
                    ) : null}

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
                    style={
                      { "--inner-delay": `${cardBaseDelay + 240}ms` } as CSSProperties
                    }
                    className="card-inner-reveal mt-5 max-w-md text-sm leading-relaxed text-[#18181B]/72"
                  >
                    {team.desc}
                  </p>
                </div>

                {/* Kart İçi 4: Alt Minimal İndeks Satırı */}
                <div
                  style={
                    { "--inner-delay": `${cardBaseDelay + 300}ms` } as CSSProperties
                  }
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