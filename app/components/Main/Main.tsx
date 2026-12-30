"use client";

import Link from "next/link";
import { useEffect, useState, type MouseEvent } from "react";
import mainJson from "../../../sanity/data/main/main.json";
import "./Main.css";

interface MainContent {
  eyebrow: string;
  titleLine1: string;
  titleAccent: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  bottomLeftText: string;
  bottomRightText: string;
}

const initialContent: MainContent = {
  eyebrow: mainJson.eyebrow ?? "YÖRÜK TEKNOLOJİ TAKIMI",
  titleLine1: mainJson.titleLine1 ?? "Fikirden gerçeğe,",
  titleAccent: mainJson.titleAccent ?? "gelecekten öteye.",
  description:
    mainJson.description ??
    "Farklı disiplinlerde mühendislik üretiyor, yenilikçi teknolojileri gerçeğe dönüştürüyoruz.",
  primaryCtaLabel: mainJson.primaryCtaLabel ?? "Bizi Tanıyın",
  primaryCtaHref: mainJson.primaryCtaHref ?? "#hakkimizda",
  secondaryCtaLabel: mainJson.secondaryCtaLabel ?? "Projelerimizi Keşfet",
  secondaryCtaHref: mainJson.secondaryCtaHref ?? "/projeler/ida",
  bottomLeftText:
    mainJson.bottomLeftText ?? "Deniz · Kara · Hava · Roket · Robot",
  bottomRightText: mainJson.bottomRightText ?? "Otonom & Mühendislik",
};

export default function Main() {
  const [content, setContent] = useState<MainContent>(initialContent);

  useEffect(() => {
    let active = true;

    fetch("/api/main-route", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (result: { ok?: boolean; data?: Partial<MainContent> } | null) => {
          if (!active || !result?.ok || !result.data) return;
          setContent((prev) => ({
            eyebrow: result.data?.eyebrow ?? prev.eyebrow,
            titleLine1: result.data?.titleLine1 ?? prev.titleLine1,
            titleAccent: result.data?.titleAccent ?? prev.titleAccent,
            description: result.data?.description ?? prev.description,
            primaryCtaLabel: result.data?.primaryCtaLabel ?? prev.primaryCtaLabel,
            primaryCtaHref: result.data?.primaryCtaHref ?? prev.primaryCtaHref,
            secondaryCtaLabel:
              result.data?.secondaryCtaLabel ?? prev.secondaryCtaLabel,
            secondaryCtaHref:
              result.data?.secondaryCtaHref ?? prev.secondaryCtaHref,
            bottomLeftText: result.data?.bottomLeftText ?? prev.bottomLeftText,
            bottomRightText:
              result.data?.bottomRightText ?? prev.bottomRightText,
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

  const handlePrimaryCtaClick = (e: MouseEvent<HTMLAnchorElement>) => {
    const href = content.primaryCtaHref;
    if (!href) return;

    const hashIndex = href.indexOf("#");
    if (hashIndex === -1) return;

    const targetId = href.slice(hashIndex + 1);
    if (!targetId) return;

    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.location.hash !== `#${targetId}`) {
        window.history.replaceState(null, "", `#${targetId}`);
      }
    }
  };

  return (
    <main className="hero-static relative flex min-h-dvh w-full flex-col justify-between overflow-x-clip px-6 pt-24 pb-5 text-[#18181B] sm:px-10 lg:px-16 lg:pb-6 xl:px-20">
      {/* Ana İçerik Alanı */}
      <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-8 py-4 lg:grid-cols-12 lg:gap-10 lg:py-6">
        {/* Sol Sütun (Mobilde Ortalanmış, Masaüstünde Sol Hizalı): Metinler ve Butonlar */}
        <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
          <div className="hero-mono hero-reveal-up hero-delay-1 inline-flex items-center gap-2 text-xs leading-none font-medium tracking-[0.14em] text-[#18181B]/75 uppercase sm:text-[11px]">
            {/* Masaüstünde Bordo Nokta (Mobilde Gizli) */}
            <span className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-[#650826] lg:inline-block" />

            {/* Mobilde Bordo Noktanın Yerine En Solda Aktif Rozet Logo */}
            <img
              src="/images/web logo/yoru-k_logo.svg"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="hero-mobile-badge h-[1.15em] w-auto shrink-0 object-contain align-middle lg:hidden"
            />

            <span className="leading-none">{content.eyebrow}</span>
          </div>

          <h1 className="hero-display hero-display-shadow hero-reveal-up hero-delay-2 mt-3.5 text-[42px] font-medium tracking-[-0.03em] text-[#18181B]/95 sm:mt-4 sm:text-6xl md:text-[62px]">
            {content.titleLine1}
            <span className="hero-accent-shadow mt-1 block text-[#650826]">
              {content.titleAccent}
            </span>
          </h1>

          <p className="hero-reveal-up hero-delay-3 mt-4 max-w-xl text-[15px] leading-relaxed font-normal text-[#18181B]/70 sm:text-base">
            {content.description}
          </p>

          <div className="hero-reveal-up hero-delay-4 mt-7 flex flex-wrap items-center justify-center gap-3.5 sm:mt-8 lg:justify-start">
            <Link
              href={content.primaryCtaHref}
              onClick={handlePrimaryCtaClick}
              className="hero-glass-primary inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-[13.5px] font-medium text-white sm:px-6 sm:text-sm"
            >
              <span>{content.primaryCtaLabel}</span>
              <svg
                className="hero-btn-arrow h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M7 17L17 7M7 7h10v10" />
              </svg>
            </Link>

            <Link
              href={content.secondaryCtaHref}
              className="hero-glass-secondary inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-[13.5px] font-medium text-[#18181B] sm:px-6 sm:text-sm"
            >
              <span>{content.secondaryCtaLabel}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#650826]" />
            </Link>
          </div>
        </div>

        {/* Masaüstü Sağ Sütun: Teknoloji Takımı Vektör Görseli (Mobilde İptal) */}

        <div className="hidden items-center justify-end lg:col-span-6 lg:flex">
          <img
            src="/images/tank1.png"
            alt="YÖRÜ-K Aracı"
            draggable={false}
            className="hero-team-art hero-reveal-art hero-delay-2 h-[21rem] w-full object-contain object-right xl:h-[26rem]"
          />
        </div>
      </div>

      {/* En Alt Yatay Çizgi Üzerinde Bilgi Şeridi */}
      <div className="hero-mono relative mx-auto w-full max-w-7xl pt-3">
        {/* Ortadan Sağ ve Sola Uzanan Çizgi */}
        <span aria-hidden="true" className="hero-divider-line" />

        <div className="hero-footer-fade flex items-center justify-between gap-2 overflow-x-auto text-[9.5px] whitespace-nowrap sm:flex-wrap sm:gap-3 sm:overflow-visible sm:text-[11px]">
          <div className="flex items-center gap-1.5 text-[#18181B]/75">
            <span className="h-1 w-1 rounded-full bg-[#650826] sm:h-1.5 sm:w-1.5" />
            <span>{content.bottomLeftText}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[#18181B]/75 sm:gap-2">
            <span className="h-1 w-1 rounded-full bg-[#650826] sm:h-1.5 sm:w-1.5" />
            <span>{content.bottomRightText}</span>
          </div>
        </div>
      </div>
    </main>
  );
}