"use client";

import { Suspense, useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import footerJson from "../../../sanity/data/footer/footer.json";
import "./Footer.css";

interface NavItem {
  label: string;
  href: string;
  sectionId?: string;
}

interface LinkItem {
  name: string;
  href: string;
}

interface FooterContent {
  description: string;
  teamBadgeLabel: string;
  exploreHeading: string;
  developersHeading: string;
  socialHeading: string;
  copyrightOwner: string;
  copyrightSuffix: string;
  backToTopLabel: string;
  navigationItems: NavItem[];
  developers: LinkItem[];
  socialLinks: LinkItem[];
}

function normalizeNavItems(raw: unknown): NavItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => ({
      label: typeof item.label === "string" ? item.label : "",
      href: typeof item.href === "string" ? item.href : "/",
      sectionId: typeof item.sectionId === "string" ? item.sectionId : "",
    }));
}

function normalizeLinkItems(raw: unknown): LinkItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((item) => ({
      name: typeof item.name === "string" ? item.name : "",
      href: typeof item.href === "string" ? item.href : "",
    }));
}

function buildContent(raw: unknown): FooterContent {
  const obj =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};

  return {
    description: typeof obj.description === "string" ? obj.description : "",
    teamBadgeLabel:
      typeof obj.teamBadgeLabel === "string" ? obj.teamBadgeLabel : "",
    exploreHeading:
      typeof obj.exploreHeading === "string" ? obj.exploreHeading : "Keşfet",
    developersHeading:
      typeof obj.developersHeading === "string"
        ? obj.developersHeading
        : "Geliştiriciler",
    socialHeading:
      typeof obj.socialHeading === "string" ? obj.socialHeading : "Sosyal Medya",
    copyrightOwner:
      typeof obj.copyrightOwner === "string" ? obj.copyrightOwner : "",
    copyrightSuffix:
      typeof obj.copyrightSuffix === "string" ? obj.copyrightSuffix : "",
    backToTopLabel:
      typeof obj.backToTopLabel === "string"
        ? obj.backToTopLabel
        : "Yukarı çık",
    navigationItems: normalizeNavItems(obj.navigationItems),
    developers: normalizeLinkItems(obj.developers),
    socialLinks: normalizeLinkItems(obj.socialLinks),
  };
}

const initialContent: FooterContent = buildContent(footerJson);

function FooterIcerik() {
  const pathname = usePathname();
  const [content, setContent] = useState<FooterContent>(initialContent);
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    let active = true;

    fetch("/api/footer-route", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((result: { ok?: boolean; data?: unknown } | null) => {
        if (!active || !result?.ok || !result.data) return;
        setContent(buildContent(result.data));
      })
      .catch(() => {
        // Başlangıç JSON verisi zaten yüklü
      });

    return () => {
      active = false;
    };
  }, []);

  if (pathname?.startsWith("/studio")) {
    return null;
  }

  const handleSectionClick = (
    e: MouseEvent<HTMLAnchorElement>,
    sectionId?: string
  ) => {
    if (!sectionId) return;
    if (pathname === "/") {
      const target = document.getElementById(sectionId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="site-footer relative w-full overflow-x-clip px-6 pt-12 pb-10 text-[#18181B] sm:px-10 sm:pt-14 lg:px-16 lg:pt-16 xl:px-20">
      <div className="mx-auto w-full max-w-7xl">
        <div className="footer-surface rounded-[32px] p-8 sm:p-10 lg:p-12">
          <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between lg:gap-16">
            {/* Marka ve Kısa Tanım */}
            <div className="max-w-xs shrink-0">
              <Link href="/" className="inline-flex items-center">
                <img
                  src="/images/web logo/head_logo.svg"
                  alt="YÖRÜ-K Teknoloji Takımı Logo"
                  className="h-9 w-auto object-contain"
                />
              </Link>

              <p className="mt-5 text-sm leading-relaxed text-[#18181B]/70">
                {content.description}
              </p>

              <div className="mt-6 inline-flex items-center gap-2.5 text-xs font-medium text-[#18181B]/65">
                <span
                  className="h-2 w-2 rounded-full bg-[#650826]"
                  aria-hidden="true"
                />
                <span>{content.teamBadgeLabel}</span>
              </div>
            </div>

            {/* Tek Grup Halinde Eşit Aralıklı Listeler */}
            <div className="flex flex-col gap-9 sm:flex-row sm:items-start sm:gap-14 lg:mr-4 lg:gap-16 xl:mr-6 xl:gap-20">
              {/* Keşfet */}
              <div className="shrink-0">
                <h2 className="footer-mono text-[11px] font-medium tracking-[0.14em] text-[#18181B]/45 uppercase">
                  {content.exploreHeading}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {content.navigationItems.map((item, idx) => (
                    <li key={`${item.label}-${idx}`}>
                      <Link
                        href={item.href}
                        onClick={(e) => handleSectionClick(e, item.sectionId)}
                        className="footer-link inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#18181B]/75"
                      >
                        <span>{item.label}</span>
                        <span className="footer-link-arrow text-xs text-[#650826]">
                          ↗
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Geliştiriciler */}
              <div className="shrink-0">
                <h2 className="footer-mono text-[11px] font-medium tracking-[0.14em] text-[#18181B]/45 uppercase">
                  {content.developersHeading}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {content.developers.map((dev, idx) => (
                    <li key={`${dev.name}-${idx}`}>
                      <a
                        href={dev.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-link inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#18181B]/75"
                      >
                        <span>{dev.name}</span>
                        <span className="footer-link-arrow text-xs text-[#650826]">
                          ↗
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sosyal Medya */}
              <div id="sosyal_medya" className="shrink-0">
                <h2 className="footer-mono text-[11px] font-medium tracking-[0.14em] text-[#18181B]/45 uppercase">
                  {content.socialHeading}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {content.socialLinks.map((social, idx) => (
                    <li key={`${social.name}-${idx}`}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="footer-link inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#18181B]/75"
                      >
                        <span>{social.name}</span>
                        <span className="footer-link-arrow text-xs text-[#650826]">
                          ↗
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Alt Bilgi Çizgisi */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#18181B]/10 pt-6 text-xs text-[#18181B]/60 sm:flex-row sm:items-center">
            <p>
              © {currentYear ?? ""} {content.copyrightOwner}.{" "}
              {content.copyrightSuffix}
            </p>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 font-medium text-[#18181B]/75 transition-colors hover:text-[#650826]"
            >
              <span>{content.backToTopLabel}</span>
              <span aria-hidden="true">↑</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function Footer() {
  return (
    <Suspense fallback={null}>
      <FooterIcerik />
    </Suspense>
  );
}