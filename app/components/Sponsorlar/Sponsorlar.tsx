"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import sponsorlarJson from "../../../sanity/data/sponsorlar_section/sponsorlar.json";
import sponsorCardJson from "../../../sanity/data/sponsor-card/sponsor-card.json";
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
  const list = Array.isArray(root.kartlar) ? root.kartlar : [];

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
          : `/images/sponsor logo/sponsor${idx + 1}.png`,
      gorselAlt:
        typeof item.gorselAlt === "string" && item.gorselAlt.trim()
          ? item.gorselAlt.trim()
          : `Sponsor ${idx + 1} Logosu`,
      href: sanitizeHref(item.href),
      aktif: typeof item.aktif === "boolean" ? item.aktif : true,
    }))
    .filter((item) => item.aktif !== false);
}

const initialCards: SponsorCardItem[] = normalizeCards(sponsorCardJson);

const initialContent: SponsorlarContent = {
  headingPrefix: sponsorlarJson.headingPrefix ?? "Üretimimize güç veren",
  headingAccent: sponsorlarJson.headingAccent ?? "destekçilerimiz.",
  description:
    sponsorlarJson.description ??
    "Atölye altyapımızı, prototip üretimlerimizi ve saha çalışmalarımızı destekleyen paydaş kurum ve markalar.",
  countLabel: sponsorlarJson.countLabel ?? "08 SPONSOR",
};

export default function Sponsorlar() {
  const [content, setContent] = useState<SponsorlarContent>(initialContent);
  const [cards, setCards] = useState<SponsorCardItem[]>(initialCards);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/sponsorlar-route", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          result: { ok?: boolean; data?: Partial<SponsorlarContent> } | null
        ) => {
          if (!active || !result?.ok || !result.data) return;
          setContent((prev) => ({
            headingPrefix: result.data?.headingPrefix ?? prev.headingPrefix,
            headingAccent: result.data?.headingAccent ?? prev.headingAccent,
            description: result.data?.description ?? prev.description,
            countLabel: result.data?.countLabel ?? prev.countLabel,
          }));
        }
      )
      .catch(() => {});

    fetch("/api/sponsor-card-route", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          result: { ok?: boolean; data?: { kartlar?: unknown[] } } | null
        ) => {
          if (!active || !result?.ok || !result.data) return;
          setCards(normalizeCards(result.data));
        }
      )
      .catch(() => {});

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
    sponsorlarJson.countLabel ??
    `${String(cards.length).padStart(2, "0")} SPONSOR`;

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

                  const imgElement = (
                    <img
                      src={sponsor.gorsel}
                      alt={loopIndex === 0 ? sponsor.gorselAlt || "" : ""}
                      draggable={false}
                      className="sponsorlar-logo-img max-h-12 w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.06] sm:max-h-14"
                    />
                  );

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