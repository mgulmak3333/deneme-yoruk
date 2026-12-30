"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./Header.css";

export interface HeaderTextsProp {
  subTeamsLabel?: string | null;
  subTeamsHref?: string | null;
  aboutLabel?: string | null;
  aboutHref?: string | null;
  announcementsLabel?: string | null;
  announcementsHref?: string | null;
  sponsorsLabel?: string | null;
  sponsorsHref?: string | null;
  contactLabel?: string | null;
  contactHref?: string | null;
}

interface HeaderProps {
  customTexts?: HeaderTextsProp;
}

type HeaderValues = {
  subTeamsLabel: string;
  subTeamsHref: string;
  aboutLabel: string;
  aboutHref: string;
  announcementsLabel: string;
  announcementsHref: string;
  sponsorsLabel: string;
  sponsorsHref: string;
  contactLabel: string;
  contactHref: string;
};

const STORAGE_KEY = "yoruk_header_live_cache_v1";

const EMPTY_HEADER_VALUES: HeaderValues = {
  subTeamsLabel: "",
  subTeamsHref: "",
  aboutLabel: "",
  aboutHref: "",
  announcementsLabel: "",
  announcementsHref: "",
  sponsorsLabel: "",
  sponsorsHref: "",
  contactLabel: "",
  contactHref: "",
};

const normalizeHeaderValues = (
  source?: Partial<HeaderTextsProp> | null
): HeaderValues => ({
  subTeamsLabel: source?.subTeamsLabel?.trim() ?? "",
  subTeamsHref: source?.subTeamsHref?.trim() ?? "",
  aboutLabel: source?.aboutLabel?.trim() ?? "",
  aboutHref: source?.aboutHref?.trim() ?? "",
  announcementsLabel: source?.announcementsLabel?.trim() ?? "",
  announcementsHref: source?.announcementsHref?.trim() ?? "",
  sponsorsLabel: source?.sponsorsLabel?.trim() ?? "",
  sponsorsHref: source?.sponsorsHref?.trim() ?? "",
  contactLabel: source?.contactLabel?.trim() ?? "",
  contactHref: source?.contactHref?.trim() ?? "",
});

const readCachedHeader = (customTexts?: HeaderTextsProp): HeaderValues => {
  const propValues = normalizeHeaderValues(customTexts);
  const hasPropValues = Object.values(propValues).some((v) => v.length > 0);
  if (hasPropValues) {
    return propValues;
  }

  if (typeof window === "undefined") {
    return EMPTY_HEADER_VALUES;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_HEADER_VALUES;
    const parsed = JSON.parse(raw) as Partial<HeaderValues>;
    return normalizeHeaderValues(parsed);
  } catch {
    return EMPTY_HEADER_VALUES;
  }
};

const writeCachedHeader = (values: HeaderValues) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Depolama erişilemezse sessizce geçilir
  }
};

const extractSectionId = (href: string): string | null => {
  if (href.startsWith("/#")) {
    return href.slice(2).trim() || null;
  }
  if (href.startsWith("#")) {
    return href.slice(1).trim() || null;
  }
  return null;
};

export default function Header({ customTexts }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [liveHeader, setLiveHeader] = useState<HeaderValues>(() =>
    readCachedHeader(customTexts)
  );

  useEffect(() => {
    let active = true;

    const loadHeaderData = async () => {
      try {
        const res = await fetch(`/api/header-route?_t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;

        const json = (await res.json()) as {
          ok?: boolean;
          data?: Partial<HeaderValues>;
        };

        if (active && json.ok && json.data) {
          const nextValues = normalizeHeaderValues(json.data);
          setLiveHeader(nextValues);
          writeCachedHeader(nextValues);
        }
      } catch {
        // Ağ hatasında mevcut değerler korunur
      }
    };

    loadHeaderData();

    return () => {
      active = false;
    };
  }, [pathname]);

  const propValues = normalizeHeaderValues(customTexts);

  const resolved: HeaderValues = {
    subTeamsLabel: propValues.subTeamsLabel || liveHeader.subTeamsLabel,
    subTeamsHref: propValues.subTeamsHref || liveHeader.subTeamsHref || "/",
    aboutLabel: propValues.aboutLabel || liveHeader.aboutLabel,
    aboutHref: propValues.aboutHref || liveHeader.aboutHref || "/",
    announcementsLabel:
      propValues.announcementsLabel || liveHeader.announcementsLabel,
    announcementsHref:
      propValues.announcementsHref || liveHeader.announcementsHref || "/",
    sponsorsLabel: propValues.sponsorsLabel || liveHeader.sponsorsLabel,
    sponsorsHref: propValues.sponsorsHref || liveHeader.sponsorsHref || "/",
    contactLabel: propValues.contactLabel || liveHeader.contactLabel,
    contactHref: propValues.contactHref || liveHeader.contactHref || "/",
  };

  const navItems = [
    { label: resolved.subTeamsLabel, href: resolved.subTeamsHref },
    { label: resolved.aboutLabel, href: resolved.aboutHref },
    { label: resolved.announcementsLabel, href: resolved.announcementsHref },
    { label: resolved.sponsorsLabel, href: resolved.sponsorsHref },
  ];

  const contactText = resolved.contactLabel;
  const contactHref = resolved.contactHref;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (pathname?.startsWith("/studio")) {
    return null;
  }

  const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileMenuOpen(false);
    const sectionId = extractSectionId(href);
    if (pathname === "/" && sectionId) {
      const target = document.getElementById(sectionId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <header
      className={`site-header ${scrolled ? "is-scrolled" : "is-top"} ${
        mobileMenuOpen ? "is-mobile-open" : ""
      }`}
    >
      <div className="site-header-bar">
        <div className="site-header-inner">
          <Link
            href="/"
            className="brand-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <img
              src="/images/web logo/head_logo.svg"
              alt="YÖRÜ-K Logo"
              className="brand-logo"
            />
          </Link>

          <nav className="desktop-nav-pill" aria-label="Ana Menü">
            {navItems.map((item, idx) => (
              <Link
                key={`${item.href}-${idx}`}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className="nav-pill"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="desktop-cta-wrap">
            <Link
              href={contactHref}
              onClick={(e) => handleLinkClick(e, contactHref)}
              className="cta-button"
            >
              <span>{contactText}</span>
              <svg
                className="cta-arrow"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path d="M7 17L17 7M7 7h10v10" />
              </svg>
            </Link>
          </div>

          <div className="hamburger">
            <input
              className="checkbox"
              type="checkbox"
              checked={mobileMenuOpen}
              onChange={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menüyü aç veya kapat"
            />
            <svg fill="none" viewBox="0 0 50 50" height={36} width={36}>
              <path
                className="lineTop line"
                strokeLinecap="round"
                strokeWidth={4.5}
                stroke="currentColor"
                d="M6 11L44 11"
              />
              <path
                className="lineMid line"
                strokeLinecap="round"
                strokeWidth={4.5}
                stroke="currentColor"
                d="M6 24H43"
              />
              <path
                className="lineBottom line"
                strokeLinecap="round"
                strokeWidth={4.5}
                stroke="currentColor"
                d="M6 37H43"
              />
            </svg>
          </div>
        </div>
      </div>

      <div
        className={`mobile-drawer ${mobileMenuOpen ? "is-open" : "is-closed"}`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="mobile-drawer-card">
          <div className="mobile-drawer-list">
            {navItems.map((item, idx) => (
              <Link
                key={`${item.href}-mobile-${idx}`}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className="mobile-nav-link"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <Link
            href={contactHref}
            onClick={(e) => handleLinkClick(e, contactHref)}
            className="mobile-cta-button"
          >
            {contactText}
          </Link>
        </div>
      </div>
    </header>
  );
}