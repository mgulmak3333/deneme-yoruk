"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./Sponsorlar.css";

interface SponsorCardItem {
  id: string;
  gorsel: string;
  gorselAlt?: string;
  href?: string;
  aktif?: boolean;
}

interface SponsorlarContent {
  headingPrefix: string;
  headingAccent: string;
  description: string;
  countLabel: string;
}

interface SponsorlarCachePayload {
  content: SponsorlarContent;
  cards: SponsorCardItem[];
}

const STORAGE_KEY = "yoruk_sponsorlar_live_cache_v1";

const EMPTY_SPONSORLAR_CONTENT: SponsorlarContent = {
  headingPrefix: "",
  headingAccent: "",
  description: "",
  countLabel: "",
};

const EMPTY_CACHE_PAYLOAD: SponsorlarCachePayload = {
  content: EMPTY_SPONSORLAR_CONTENT,
  cards: [],
};

function sanitizeHref(rawHref: unknown): string {
  if (typeof rawHref !== "string") return "";
  const trimmed = rawHref.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Geçersiz URL yok sayılır
  }

  return "";
}

function isExternalUrl(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function normalizeCards(raw: unknown): SponsorCardItem[] {
  const root =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};
  const list = Array.isArray(root.kartlar)
    ? root.kartlar
    : Array.isArray(raw)
      ? raw
      : [];

  return list
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    )
    .map((item, idx) => ({
      id:
        typeof item.id === "string" && item.id.trim()
          ? item.id.trim()
          : `sponsor-${idx + 1}`,
      gorsel:
        typeof item.gorsel === "string" && item.gorsel.trim()
          ? item.gorsel.trim()
          : "",
      gorselAlt:
        typeof item.gorselAlt === "string" && item.gorselAlt.trim()
          ? item.gorselAlt.trim()
          : "",
      href: sanitizeHref(item.href),
      aktif: typeof item.aktif === "boolean" ? item.aktif : true,
    }))
    .filter((item) => item.aktif !== false);
}

function normalizeSponsorlarContent(
  source?: Partial<SponsorlarContent> | null,
  fallback?: SponsorlarContent
): SponsorlarContent {
  const base = fallback ?? EMPTY_SPONSORLAR_CONTENT;
  return {
    headingPrefix:
      typeof source?.headingPrefix === "string"
        ? source.headingPrefix.trim()
        : base.headingPrefix,
    headingAccent:
      typeof source?.headingAccent === "string"
        ? source.headingAccent.trim()
        : base.headingAccent,
    description:
      typeof source?.description === "string"
        ? source.description.trim()
        : base.description,
    countLabel:
      typeof source?.countLabel === "string"
        ? source.countLabel.trim()
        : base.countLabel,
  };
}

function readCachedSponsorlar(): SponsorlarCachePayload {
  if (typeof window === "undefined") {
    return EMPTY_CACHE_PAYLOAD;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_CACHE_PAYLOAD;
    const parsed = JSON.parse(raw) as Partial<SponsorlarCachePayload>;
    return {
      content: normalizeSponsorlarContent(
        parsed?.content,
        EMPTY_SPONSORLAR_CONTENT
      ),
      cards: normalizeCards(parsed?.cards),
    };
  } catch {
    return EMPTY_CACHE_PAYLOAD;
  }
}

function writeCachedSponsorlar(payload: SponsorlarCachePayload) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Depolama erişilemezse sessizce geçilir
  }
}

export default function Sponsorlar() {
  const initialCache = readCachedSponsorlar();
  const [content, setContent] = useState<SponsorlarContent>(
    initialCache.content
  );
  const [cards, setCards] = useState<SponsorCardItem[]>(initialCache.cards);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let active = true;

    const loadSponsorlarData = async () => {
      try {
        const [sponsorlarRes, cardRes] = await Promise.all([
          fetch(`/api/sponsorlar-route?_t=${Date.now()}`, {
            cache: "no-store",
          }),
          fetch(`/api/sponsor-card-route?_t=${Date.now()}`, {
            cache: "no-store",
          }),
        ]);

        const sponsorlarJson = sponsorlarRes.ok
          ? ((await sponsorlarRes.json()) as {
              ok?: boolean;
              data?: Partial<SponsorlarContent>;
            })
          : null;

        const cardJson = cardRes.ok
          ? ((await cardRes.json()) as {
              ok?: boolean;
              data?: { kartlar?: unknown[] };
            })
          : null;

        if (!active) return;

        setContent((prevContent) => {
          const nextContent =
            sponsorlarJson?.ok && sponsorlarJson.data
              ? normalizeSponsorlarContent(sponsorlarJson.data, prevContent)
              : prevContent;

          setCards((prevCards) => {
            const nextCards =
              cardJson?.ok && cardJson.data
                ? normalizeCards(cardJson.data)
                : prevCards;

            writeCachedSponsorlar({
              content: nextContent,
              cards: nextCards,
            });

            return nextCards;
          });

          return nextContent;
        });
      } catch {
        // Ağ hatasında mevcut veriler korunur
      }
    };

    loadSponsorlarData();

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

  const computedCountLabel =
    cards.length > 0 ? `${String(cards.length).padStart(2, "0")} SPONSOR` : "";

  return (
    <section
      ref={sectionRef}
      id="sponsorlar"
      aria-labelledby="sponsorlar-heading"
      className={`sponsorlar-section relative w-full overflow-x-clip px-6 pt-16 pb-16 text-[#18181B] sm:px-10 sm:pt-20 sm:pb-20 lg:px-16 lg:pt-24 lg:pb-24 xl:px-20 ${
        isVisible ? "is-visible" : ""
      }`}
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end md:pb-10">
          <h2
            id="sponsorlar-heading"
            style={{ "--reveal-delay": "60ms" } as CSSProperties}
            className="sponsorlar-reveal sponsorlar-display text-3xl font-medium tracking-[-0.03em] text-[#18181B]/95 sm:text-5xl"
          >
            {content.headingPrefix}{" "}
            <span className="text-[#650826]">{content.headingAccent}</span>
          </h2>

          <p
            style={{ "--reveal-delay": "150ms" } as CSSProperties}
            className="sponsorlar-reveal max-w-md text-xs leading-relaxed text-[#18181B]/65 sm:text-sm"
          >
            {content.description}
          </p>
        </div>

        <div
          style={{ "--reveal-delay": "220ms" } as CSSProperties}
          className="sponsorlar-reveal sponsorlar-stream relative py-5 sm:py-6"
        >
          <div
            className={`sponsorlar-track flex w-max items-center ${
              isPaused ? "is-paused" : ""
            }`}
          >
            {[0, 1].map((loopIndex) => (
              <div
                key={loopIndex}
                aria-hidden={loopIndex === 1}
                className="flex shrink-0 items-center gap-6 pr-6 lg:gap-8 lg:pr-8"
              >
                {cards.map((sponsor) => {
                  const safeHref = sanitizeHref(sponsor.href);
                  const external = isExternalUrl(safeHref);
                  const cardClassName =
                    "sponsorlar-logo-pill group flex h-24 w-44 shrink-0 items-center justify-center rounded-[28px] px-6 sm:h-28 sm:w-52";

                  const imgElement = sponsor.gorsel ? (
                    <img
                      src={sponsor.gorsel}
                      alt={loopIndex === 0 ? sponsor.gorselAlt || "" : ""}
                      draggable={false}
                      className="sponsorlar-logo-img max-h-12 w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.06] sm:max-h-14"
                    />
                  ) : null;

                  if (safeHref) {
                    return (
                      <Link
                        key={`${loopIndex}-${sponsor.id}`}
                        href={safeHref}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                        tabIndex={loopIndex === 1 ? -1 : undefined}
                        aria-label={
                          loopIndex === 0
                            ? `${sponsor.gorselAlt || "Sponsor"} sayfasına git`
                            : undefined
                        }
                        className={`${cardClassName} cursor-pointer`}
                      >
                        {imgElement}
                      </Link>
                    );
                  }

                  return (
                    <div
                      key={`${loopIndex}-${sponsor.id}`}
                      className={cardClassName}
                    >
                      {imgElement}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{ "--reveal-delay": "300ms" } as CSSProperties}
          className="sponsorlar-reveal mt-6 flex items-center justify-between gap-4 border-t border-[#18181B]/10 pt-5"
        >
          <span className="sponsorlar-mono text-[11px] tracking-[0.16em] uppercase text-[#18181B]/55">
            {content.countLabel || computedCountLabel}
          </span>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? "Akışı başlat" : "Akışı durdur"}
            title={isPaused ? "Akışı başlat" : "Akışı durdur"}
            className="sponsorlar-control-btn inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#18181B]/80"
          >
            {isPaused ? (
              <svg
                className="h-3.5 w-3.5 translate-x-[0.5px]"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M7 5.5v13l11-6.5-11-6.5z" />
              </svg>
            ) : (
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="6.5" y="5.5" width="3.5" height="13" rx="1" />
                <rect x="14" y="5.5" width="3.5" height="13" rx="1" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}