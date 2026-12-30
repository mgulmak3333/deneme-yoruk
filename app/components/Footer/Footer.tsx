"use client";

import { Suspense, useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

const STORAGE_KEY = "yoruk_footer_live_cache_v1";

const EMPTY_FOOTER_CONTENT: FooterContent = {
  description: "",
  teamBadgeLabel: "",
  exploreHeading: "",
  developersHeading: "",
  socialHeading: "",
  copyrightOwner: "",
  copyrightSuffix: "",
  backToTopLabel: "",
  navigationItems: [],
  developers: [],
  socialLinks: [],
};

function normalizeNavItems(raw: unknown): NavItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    )
    .map((item) => ({
      label: typeof item.label === "string" ? item.label.trim() : "",
      href:
        typeof item.href === "string" && item.href.trim()
          ? item.href.trim()
          : "/",
      sectionId:
        typeof item.sectionId === "string" ? item.sectionId.trim() : "",
    }));
}

function normalizeLinkItems(raw: unknown): LinkItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    )
    .map((item) => ({
      name: typeof item.name === "string" ? item.name.trim() : "",
      href: typeof item.href === "string" ? item.href.trim() : "",
    }));
}

function buildContent(
  raw: unknown,
  fallback: FooterContent = EMPTY_FOOTER_CONTENT
): FooterContent {
  const obj =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};

  return {
    description:
      typeof obj.description === "string"
        ? obj.description.trim()
        : fallback.description,
    teamBadgeLabel:
      typeof obj.teamBadgeLabel === "string"
        ? obj.teamBadgeLabel.trim()
        : fallback.teamBadgeLabel,
    exploreHeading:
      typeof obj.exploreHeading === "string"
        ? obj.exploreHeading.trim()
        : fallback.exploreHeading,
    developersHeading:
      typeof obj.developersHeading === "string"
        ? obj.developersHeading.trim()
        : fallback.developersHeading,
    socialHeading:
      typeof obj.socialHeading === "string"
        ? obj.socialHeading.trim()
        : fallback.socialHeading,
    copyrightOwner:
      typeof obj.copyrightOwner === "string"
        ? obj.copyrightOwner.trim()
        : fallback.copyrightOwner,
    copyrightSuffix:
      typeof obj.copyrightSuffix === "string"
        ? obj.copyrightSuffix.trim()
        : fallback.copyrightSuffix,
    backToTopLabel:
      typeof obj.backToTopLabel === "string"
        ? obj.backToTopLabel.trim()
        : fallback.backToTopLabel,
    navigationItems: Array.isArray(obj.navigationItems)
      ? normalizeNavItems(obj.navigationItems)
      : fallback.navigationItems,
    developers: Array.isArray(obj.developers)
      ? normalizeLinkItems(obj.developers)
      : fallback.developers,
    socialLinks: Array.isArray(obj.socialLinks)
      ? normalizeLinkItems(obj.socialLinks)
      : fallback.socialLinks,
  };
}

function readCachedFooter(): FooterContent {
  if (typeof window === "undefined") {
    return EMPTY_FOOTER_CONTENT;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_FOOTER_CONTENT;
    const parsed = JSON.parse(raw) as unknown;
    return buildContent(parsed, EMPTY_FOOTER_CONTENT);
  } catch {
    return EMPTY_FOOTER_CONTENT;
  }
}

function writeCachedFooter(values: FooterContent) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Depolama erişilemezse sessizce geçilir
  }
}

function FooterIcerik() {
  const pathname = usePathname();
  const [content, setContent] = useState<FooterContent>(() => readCachedFooter());
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    let active = true;

    const loadFooterData = async () => {
      try {
        const res = await fetch(`/api/footer-route?_t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;

        const result = (await res.json()) as {
          ok?: boolean;
          data?: unknown;
        };

        if (active && result.ok && result.data) {
          setContent((prev) => {
            const next = buildContent(result.data, prev);
            writeCachedFooter(next);
            return next;
          });
        }
      } catch {
        // Ağ hatasında mevcut veriler korunur
      }
    };

    loadFooterData();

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