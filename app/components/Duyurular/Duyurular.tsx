"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import duyurularJson from "../../../sanity/data/duyurular_section/duyurular.json";
import "./Duyurular.css";

interface DuyuruBasligi {
  kod: string;
  etiket: string;
  baslik: string;
  detay: string;
}

interface DuyurularContent {
  eyebrow: string;
  headingPrefix: string;
  headingAccent: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  announcements: DuyuruBasligi[];
}

const initialContent: DuyurularContent = {
  eyebrow: duyurularJson.eyebrow ?? "GÜNCEL DUYURULAR",
  headingPrefix: duyurularJson.headingPrefix ?? "Takımdan",
  headingAccent: duyurularJson.headingAccent ?? "son gelişmeler.",
  description:
    duyurularJson.description ??
    "Yeni dönem başvuruları, atölye takvimleri ve saha süreçlerine dair tüm güncel paylaşımlar tek bir sayfada.",
  ctaLabel: duyurularJson.ctaLabel ?? "Duyurular Sayfasına Git",
  ctaHref: duyurularJson.ctaHref ?? "/duyurular",
  announcements: Array.isArray(duyurularJson.announcements)
    ? duyurularJson.announcements.map((item, idx) => ({
        kod: item.kod ?? String(idx + 1).padStart(2, "0"),
        etiket: item.etiket ?? "",
        baslik: item.baslik ?? "",
        detay: item.detay ?? "",
      }))
    : [],
};

export default function Duyurular() {
  const [content, setContent] = useState<DuyurularContent>(initialContent);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/duyurular-route", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (result: { ok?: boolean; data?: Partial<DuyurularContent> } | null) => {
          if (!active || !result?.ok || !result.data) return;
          setContent((prev) => ({
            eyebrow: result.data?.eyebrow ?? prev.eyebrow,
            headingPrefix: result.data?.headingPrefix ?? prev.headingPrefix,
            headingAccent: result.data?.headingAccent ?? prev.headingAccent,
            description: result.data?.description ?? prev.description,
            ctaLabel: result.data?.ctaLabel ?? prev.ctaLabel,
            ctaHref: result.data?.ctaHref ?? prev.ctaHref,
            announcements:
              Array.isArray(result.data?.announcements) &&
              result.data.announcements.length > 0
                ? result.data.announcements
                : prev.announcements,
          }));
        }
      )
      .catch(() => {
        // Başlangıç JSON verisi zaten yüklü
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
      id="duyurular"
      aria-labelledby="duyurular-heading"
      className={`duyurular-section relative w-full overflow-x-clip px-6 pt-16 pb-16 text-[#18181B] sm:px-10 sm:pt-20 sm:pb-20 lg:px-16 lg:pt-24 lg:pb-24 xl:px-20 ${
        isVisible ? "is-visible" : ""
      }`}
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Sol: Kutusuz, Güçlü Tipografi ve CTA */}
          <div
            style={{ "--reveal-delay": "60ms" } as CSSProperties}
            className="duyurular-reveal flex flex-col items-start lg:col-span-6"
          >
            <span className="duyurular-mono text-[11px] font-medium tracking-[0.2em] uppercase text-[#650826]">
              {content.eyebrow}
            </span>

            <h2
              id="duyurular-heading"
              className="duyurular-display mt-4 text-4xl font-semibold tracking-[-0.035em] text-[#18181B] sm:text-5xl lg:text-[60px]"
            >
              {content.headingPrefix}{" "}
              <span className="text-[#650826]">{content.headingAccent}</span>
            </h2>

            <p className="mt-5 max-w-lg text-base leading-[1.7] font-normal text-[#18181B]/68 sm:text-[17px]">
              {content.description}
            </p>

            <div className="mt-9">
              <Link
                href={content.ctaHref}
                className="duyurular-cta-btn inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-medium tracking-[-0.01em] text-white sm:text-[15px]"
              >
                <span>{content.ctaLabel}</span>
                <svg
                  className="h-4 w-4 transition-transform duration-300"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Sağ: Görselsiz, İnce Çizgili Tipografik Duyuru Dizin Alanı */}
          <div
            style={{ "--reveal-delay": "150ms" } as CSSProperties}
            className="duyurular-reveal lg:col-span-6 lg:pt-1"
          >
            <div className="divide-y divide-[#18181B]/12 border-y border-[#18181B]/12">
              {content.announcements.map((item, idx) => (
                <div
                  key={`${item.kod}-${item.baslik}-${idx}`}
                  className="duyurular-row py-6 transition-colors duration-200 sm:py-7"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="duyurular-mono text-[11px] font-medium tracking-[0.16em] uppercase text-[#650826]">
                      {item.etiket}
                    </span>
                    <span className="duyurular-mono text-xs text-[#18181B]/45">
                      {item.kod}
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg font-medium tracking-[-0.02em] text-[#18181B] sm:text-xl">
                    {item.baslik}
                  </h3>

                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#18181B]/65">
                    {item.detay}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}