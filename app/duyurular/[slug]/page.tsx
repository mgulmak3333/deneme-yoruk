"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState, type CSSProperties } from "react";
import Header from "@/app/components/Header/Header";
import Footer from "@/app/components/Footer/Footer";
import {
  formatGunAyYil,
  type DuyurularSayfaVerisi,
  type GaleriGorseli,
  type HaberOnIzleme,
} from "../page";

import "./detay_duyuru.css";

const STORAGE_KEY = "yoruk_duyurular_live_cache_v1";
const VARSAYILAN_GORSEL = "/images/none_img.jpg";

const EMPTY_DUYURULAR_VERISI: DuyurularSayfaVerisi = {
  sayfaBasligi: "",
  etiket: "",
  geriButonMetni: "",
  geriButonHref: "",
  varsayilanGorsel: "",
  haberler: [],
};

interface TamEkranGorsel {
  src: string;
  alt: string;
}

function normalizeDuyurularVerisi(
  raw: unknown,
  fallback: DuyurularSayfaVerisi = EMPTY_DUYURULAR_VERISI
): DuyurularSayfaVerisi {
  const obj =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};

  const hamHaberler = Array.isArray(obj.haberler)
    ? obj.haberler
    : fallback.haberler;

  const haberler: HaberOnIzleme[] = hamHaberler
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    )
    .map((item, idx) => {
      const hamGaleri = Array.isArray(item.galeriGorselleri)
        ? item.galeriGorselleri
        : [];

      const galeriGorselleri: GaleriGorseli[] = hamGaleri
        .filter(
          (g): g is Record<string, unknown> =>
            typeof g === "object" && g !== null
        )
        .map((g) => ({
          url: typeof g.url === "string" ? g.url.trim() : "",
          alt: typeof g.alt === "string" ? g.alt.trim() : "",
        }));

      const paragraflar = Array.isArray(item.paragraflar)
        ? item.paragraflar.filter((p): p is string => typeof p === "string")
        : [];

      return {
        id:
          typeof item.id === "string" && item.id.trim()
            ? item.id.trim()
            : `haber-${idx + 1}`,
        slug: typeof item.slug === "string" ? item.slug.trim() : "",
        baslik: typeof item.baslik === "string" ? item.baslik.trim() : "",
        altBaslik:
          typeof item.altBaslik === "string" ? item.altBaslik.trim() : "",
        tarih: typeof item.tarih === "string" ? item.tarih.trim() : "",
        kaynak: typeof item.kaynak === "string" ? item.kaynak.trim() : "",
        ozet: typeof item.ozet === "string" ? item.ozet.trim() : "",
        gorsel: typeof item.gorsel === "string" ? item.gorsel.trim() : "",
        gorselAlt:
          typeof item.gorselAlt === "string" ? item.gorselAlt.trim() : "",
        galeriGorselleri,
        paragraflar,
      };
    });

  return {
    sayfaBasligi:
      typeof obj.sayfaBasligi === "string"
        ? obj.sayfaBasligi.trim()
        : fallback.sayfaBasligi,
    etiket:
      typeof obj.etiket === "string" ? obj.etiket.trim() : fallback.etiket,
    geriButonMetni:
      typeof obj.geriButonMetni === "string"
        ? obj.geriButonMetni.trim()
        : fallback.geriButonMetni,
    geriButonHref:
      typeof obj.geriButonHref === "string"
        ? obj.geriButonHref.trim()
        : fallback.geriButonHref,
    varsayilanGorsel:
      typeof obj.varsayilanGorsel === "string"
        ? obj.varsayilanGorsel.trim()
        : fallback.varsayilanGorsel,
    haberler,
  };
}

function readCachedDuyurular(): DuyurularSayfaVerisi {
  if (typeof window === "undefined") {
    return EMPTY_DUYURULAR_VERISI;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_DUYURULAR_VERISI;
    const parsed = JSON.parse(raw) as unknown;
    return normalizeDuyurularVerisi(parsed, EMPTY_DUYURULAR_VERISI);
  } catch {
    return EMPTY_DUYURULAR_VERISI;
  }
}

function writeCachedDuyurular(values: DuyurularSayfaVerisi) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Depolama erişilemezse sessizce geçilir
  }
}

function TamEkranSimgesi() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M15 3h6v6" />
      <path d="M9 21H3v-6" />
      <path d="M21 3l-7 7" />
      <path d="M3 21l7-7" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.5v3.2h2.8V22h3.2z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.34 17.34V10.67H6.12V17.34H8.34ZM7.23 9.75C8.01 9.75 8.5 9.23 8.5 8.58C8.48 7.91 8.01 7.41 7.25 7.41C6.49 7.41 6 7.91 6 8.58C6 9.23 6.47 9.75 7.21 9.75H7.23ZM17.89 17.34V13.48C17.89 11.41 16.78 10.45 15.3 10.45C14.11 10.45 13.58 11.1 13.28 11.56V10.67H11.06C11.09 11.27 11.06 17.34 11.06 17.34H13.28V13.62C13.28 13.42 13.29 13.22 13.35 13.08C13.51 12.68 13.88 12.27 14.5 12.27C15.31 12.27 15.67 12.89 15.67 13.8V17.34H17.89Z" />
    </svg>
  );
}

function DuyuruDetayIcerik() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";

  const initialCache = readCachedDuyurular();
  const hasCachedData =
    Boolean(initialCache.sayfaBasligi) || initialCache.haberler.length > 0;

  const [entered, setEntered] = useState(false);
  const [loading, setLoading] = useState(!hasCachedData);
  const [tamEkranGorsel, setTamEkranGorsel] = useState<TamEkranGorsel | null>(
    null
  );
  const [data, setData] = useState<DuyurularSayfaVerisi>(initialCache);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setEntered(true);
      });
    });

    let active = true;

    const loadDuyuruDetayData = async () => {
      try {
        const res = await fetch(`/api/duyurular-page-route?_t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;

        const json = (await res.json()) as {
          ok?: boolean;
          data?: unknown;
        };

        if (active && json?.ok && json?.data) {
          setData((prev) => {
            const next = normalizeDuyurularVerisi(json.data, prev);
            writeCachedDuyurular(next);
            return next;
          });
        }
      } catch {
        // Ağ hatasında mevcut veriler korunur
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDuyuruDetayData();

    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!tamEkranGorsel) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTamEkranGorsel(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [tamEkranGorsel]);

  const haber: HaberOnIzleme | undefined = data.haberler.find(
    (item) => item.slug === slug
  );
  const fallbackImg = data.varsayilanGorsel || VARSAYILAN_GORSEL;

  const tumParagraflar = Array.isArray(haber?.paragraflar)
    ? haber.paragraflar.filter((p) => typeof p === "string" && p.trim() !== "")
    : [];
  const ilkParagraf =
    tumParagraflar.length > 0
      ? tumParagraflar[0]
      : haber?.ozet?.trim() || "";
  const sonrakiParagraflar =
    tumParagraflar.length > 1 ? tumParagraflar.slice(1) : [];

  const anaGorselSrc =
    haber?.gorsel && haber.gorsel.trim() !== "" ? haber.gorsel : fallbackImg;
  const anaGorselAlt =
    haber?.gorselAlt && haber.gorselAlt.trim() !== ""
      ? haber.gorselAlt
      : haber?.baslik || "Duyuru görseli";

  const mevcutUrl = () => {
    if (typeof window === "undefined") return "";
    return window.location.href;
  };

  const platformPaylas = (
    platform: "x" | "facebook" | "instagram" | "linkedin"
  ) => {
    const url = mevcutUrl();
    if (!url) return;

    const baslik = haber?.baslik || "Duyuru";
    const encodedUrl = encodeURIComponent(url);
    const encodedText = encodeURIComponent(baslik);

    if (platform === "x") {
      window.open(
        `https://x.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }

    if (platform === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }

    if (platform === "linkedin") {
      window.open(
        `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }

    if (platform === "instagram") {
      window.open("https://www.instagram.com/", "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div
      className={`duyurular-page min-h-screen w-full ${
        entered ? "is-entered" : ""
      }`}
    >
      <Header />

      <main className="relative overflow-x-clip px-6 pt-32 pb-12 sm:px-10 sm:pt-36 sm:pb-14 lg:px-16 lg:pt-40 lg:pb-16 xl:px-20">
        <div className="mx-auto w-full max-w-7xl">
          <div
            style={{ "--enter-delay": "80ms" } as CSSProperties}
            className="duyurular-enter flex flex-wrap items-center justify-between gap-4 border-b border-[#18181B]/15 pb-6"
          >
            <Link
              href="/duyurular"
              className="duyurular-mono inline-flex items-center gap-2 py-1 text-xs font-medium text-[#18181B]/75 transition-colors hover:text-[#18181B]"
            >
              <span aria-hidden="true">←</span>
              <span>Tüm Duyurular</span>
            </Link>

            <span className="duyurular-mono text-xs font-medium tracking-[0.12em] text-[#18181B]/60 uppercase">
              {data.etiket}
            </span>
          </div>

          {loading ? (
            <div
              style={{ "--enter-delay": "160ms" } as CSSProperties}
              className="duyurular-flat-card duyurular-enter mt-8 p-8"
            >
              <p className="duyurular-news-paragraph">Haber yükleniyor...</p>
            </div>
          ) : !haber ? (
            <div
              style={{ "--enter-delay": "160ms" } as CSSProperties}
              className="duyurular-flat-card duyurular-enter mt-8 px-7 py-12 text-center sm:px-10"
            >
              <p className="duyurular-news-subtitle text-[#18181B]">
                Haber bulunamadı.
              </p>
              <p className="duyurular-news-paragraph mx-auto mt-1.5 text-[#18181B]/60">
                Aradığınız duyuru kaldırılmış veya bağlantısı değişmiş olabilir.
              </p>
              <Link
                href="/duyurular"
                className="duyurular-mono mt-5 inline-flex items-center gap-2 py-1 text-xs font-medium text-[#18181B]/75 transition-colors hover:text-[#18181B]"
              >
                <span aria-hidden="true">←</span>
                <span>Duyurular Sayfasına Dön</span>
              </Link>
            </div>
          ) : (
            <article
              style={{ "--enter-delay": "160ms" } as CSSProperties}
              className="duyurular-enter mt-8"
            >
              <div className="flex flex-row items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs sm:gap-3">
                  <time
                    dateTime={haber.tarih}
                    className="duyurular-mono font-medium tracking-[0.08em] text-[#650826] uppercase"
                  >
                    {formatGunAyYil(haber.tarih)}
                  </time>
                  <span className="text-[#18181B]/30">•</span>
                  <span className="duyurular-source truncate">
                    Kaynak: {haber.kaynak || "YÖRÜ-K Haber Merkezi"}
                  </span>
                </div>

                {/* Mobilde de Sağda Kalan Sosyal İkonlar */}
                <div
                  role="group"
                  aria-label="Paylaşım seçenekleri"
                  className="flex shrink-0 items-center gap-2.5 text-[#18181B]/70 sm:gap-3.5"
                >
                  <button
                    type="button"
                    onClick={() => platformPaylas("x")}
                    aria-label="X üzerinde paylaş"
                    title="X"
                    className="inline-flex items-center justify-center transition-colors duration-200 hover:text-[#18181B]"
                  >
                    <XIcon />
                  </button>

                  <button
                    type="button"
                    onClick={() => platformPaylas("instagram")}
                    aria-label="Instagram"
                    title="Instagram"
                    className="inline-flex items-center justify-center transition-colors duration-200 hover:text-[#650826]"
                  >
                    <InstagramIcon />
                  </button>

                  <button
                    type="button"
                    onClick={() => platformPaylas("facebook")}
                    aria-label="Facebook üzerinde paylaş"
                    title="Facebook"
                    className="inline-flex items-center justify-center transition-colors duration-200 hover:text-[#18181B]"
                  >
                    <FacebookIcon />
                  </button>

                  <button
                    type="button"
                    onClick={() => platformPaylas("linkedin")}
                    aria-label="LinkedIn üzerinde paylaş"
                    title="LinkedIn"
                    className="inline-flex items-center justify-center transition-colors duration-200 hover:text-[#18181B]"
                  >
                    <LinkedInIcon />
                  </button>
                </div>
              </div>

              <h1 className="duyurular-news-title mt-3 text-3xl text-[#18181B] sm:text-4xl lg:text-5xl">
                {haber.baslik}
              </h1>

              {haber.altBaslik ? (
                <p className="duyurular-subtitle duyurular-news-subtitle mt-2.5">
                  {haber.altBaslik}
                </p>
              ) : null}

              {ilkParagraf ? (
                <p className="duyurular-news-paragraph mt-6">{ilkParagraf}</p>
              ) : null}

              <figure className="duyurular-flat-card relative mt-6 overflow-hidden">
                <div className="duyurular-media-frame relative overflow-hidden">
                  <img
                    src={anaGorselSrc}
                    alt={anaGorselAlt}
                    draggable={false}
                    onError={(e) => {
                      if (
                        e.currentTarget.src !==
                        window.location.origin + VARSAYILAN_GORSEL
                      ) {
                        e.currentTarget.src = VARSAYILAN_GORSEL;
                      }
                    }}
                    className="duyurular-media-img max-h-[380px] w-full object-cover sm:max-h-[420px]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setTamEkranGorsel({
                        src: anaGorselSrc,
                        alt: anaGorselAlt,
                      })
                    }
                    aria-label="Görseli tam ekranda izle"
                    title="Tam ekranda izle"
                    className="duyurular-flat-btn absolute right-3.5 bottom-3.5 inline-flex h-9 w-9 items-center justify-center text-[#18181B]"
                  >
                    <TamEkranSimgesi />
                  </button>
                </div>
              </figure>

              {sonrakiParagraflar.length > 0 ? (
                <div className="duyurular-news-paragraph mt-8 space-y-5">
                  {sonrakiParagraflar.map((paragraf, idx) => (
                    <p key={idx}>{paragraf}</p>
                  ))}
                </div>
              ) : null}

              {Array.isArray(haber.galeriGorselleri) &&
              haber.galeriGorselleri.length > 0 ? (
                <section className="mt-12 border-t border-[#18181B]/15 pt-8">
                  <h2 className="duyurular-news-subtitle text-[#18181B]">
                    Ek Görseller
                  </h2>

                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {haber.galeriGorselleri.map((gorsel, idx) => {
                      const galeriSrc =
                        gorsel.url && gorsel.url.trim() !== ""
                          ? gorsel.url
                          : fallbackImg;
                      const galeriAlt =
                        gorsel.alt && gorsel.alt.trim() !== ""
                          ? gorsel.alt
                          : `${haber.baslik} görsel ${idx + 1}`;

                      return (
                        <figure
                          key={`${galeriSrc}-${idx}`}
                          className="duyurular-flat-card relative overflow-hidden"
                        >
                          <div className="duyurular-media-frame relative aspect-[16/10] w-full overflow-hidden">
                            <img
                              src={galeriSrc}
                              alt={galeriAlt}
                              draggable={false}
                              onError={(e) => {
                                if (
                                  e.currentTarget.src !==
                                  window.location.origin + VARSAYILAN_GORSEL
                                ) {
                                  e.currentTarget.src = VARSAYILAN_GORSEL;
                                }
                              }}
                              className="duyurular-media-img h-full w-full object-cover"
                            />

                            <button
                              type="button"
                              onClick={() =>
                                setTamEkranGorsel({
                                  src: galeriSrc,
                                  alt: galeriAlt,
                                })
                              }
                              aria-label="Görseli tam ekranda izle"
                              title="Tam ekranda izle"
                              className="duyurular-flat-btn absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center text-[#18181B]"
                            >
                              <TamEkranSimgesi />
                            </button>
                          </div>
                        </figure>
                      );
                    })}
                  </div>
                </section>
              ) : null}
            </article>
          )}
        </div>
      </main>

      {tamEkranGorsel ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={tamEkranGorsel.alt}
          onClick={() => setTamEkranGorsel(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/85 p-4 backdrop-blur-md sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative inline-flex max-h-[92vh] max-w-[95vw] items-center justify-center"
          >
            <button
              type="button"
              onClick={() => setTamEkranGorsel(null)}
              aria-label="Tam ekrandan çık"
              className="duyurular-flat-btn duyurular-mono absolute top-3 right-3 z-10 inline-flex h-10 w-10 items-center justify-center text-sm font-medium text-[#18181B]"
            >
              ✕
            </button>

            <img
              src={tamEkranGorsel.src}
              alt={tamEkranGorsel.alt}
              draggable={false}
              className="max-h-[88vh] max-w-full rounded-xl object-contain shadow-2xl"
            />
          </div>
        </div>
      ) : null}

      <Footer />
    </div>
  );
}

export default function DuyuruDetayPage() {
  return (
    <Suspense
      fallback={
        <div className="duyurular-page min-h-screen w-full">
          <Header />
          <main className="px-6 pt-32 pb-12 sm:px-10 sm:pt-36 sm:pb-14 lg:px-16 lg:pt-40 lg:pb-16 xl:px-20">
            <div className="mx-auto max-w-7xl">
              <p className="duyurular-news-paragraph">Haber yükleniyor...</p>
            </div>
          </main>
          <Footer />
        </div>
      }
    >
      <DuyuruDetayIcerik />
    </Suspense>
  );
}