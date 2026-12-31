"use client";

import Link from "next/link";
import { notFound, usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState, type CSSProperties } from "react";
import Header from "@/app/components/Header/Header";
import Footer from "@/app/components/Footer/Footer";

import "./galeri.css";

export interface GaleriEkGorsel {
  url: string;
  alt: string;
}

export interface GaleriOgesi {
  id: string;
  aracAdi: string;
  kategori: string;
  tarih: string; // YYYY-MM-DD
  ozet: string;
  gorsel: string;
  gorselAlt: string;
  ekGorseller: GaleriEkGorsel[];
}

export interface GaleriSayfaVerisi {
  sayfaBasligi: string;
  etiket: string;
  geriButonMetni: string;
  geriButonHref: string;
  varsayilanGorsel: string;
  ogeler: GaleriOgesi[];
}

type SayfaOgesi = number | "ellipsis-left" | "ellipsis-right";

interface SeciliGaleriGorseli {
  src: string;
  alt: string;
}

interface AktifOnizleme {
  aracAdi: string;
  kategori: string;
  tarih: string;
  ozet: string;
  gorseller: SeciliGaleriGorseli[];
  aktifIndex: number;
}

interface SayfaDurumu {
  aktifSayfa: number;
  gecersizSayfa: boolean;
}

const STORAGE_KEY = "yoruk_galeri_live_cache_v1";
const SAYFA_BASI_KART = 6;
const MAKS_GECERLI_SAYFA = 10000;
const VARSAYILAN_GORSEL = "/images/none_img.webp";

const EMPTY_GALERI_VERISI: GaleriSayfaVerisi = {
  sayfaBasligi: "",
  etiket: "",
  geriButonMetni: "",
  geriButonHref: "",
  varsayilanGorsel: "",
  ogeler: [],
};

const TR_AYLAR = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
] as const;

export function formatGunAyYil(tarihStr: string): string {
  const parcalar = (tarihStr || "").trim().split("-");
  if (parcalar.length === 3) {
    const yil = Number(parcalar[0]);
    const ayIndex = Number(parcalar[1]) - 1;
    const gun = Number(parcalar[2]);

    if (
      Number.isInteger(yil) &&
      Number.isInteger(ayIndex) &&
      ayIndex >= 0 &&
      ayIndex < 12 &&
      Number.isInteger(gun) &&
      gun >= 1 &&
      gun <= 31
    ) {
      return `${gun} ${TR_AYLAR[ayIndex]} ${yil}`;
    }
  }

  return tarihStr;
}

function sayfaParametresiniDegerlendir(
  searchParams: URLSearchParams,
  toplamSayfa: number
): SayfaDurumu {
  const keys = Array.from(searchParams.keys());

  if (keys.some((k) => k !== "sayfa")) {
    return { aktifSayfa: 1, gecersizSayfa: true };
  }

  if (!searchParams.has("sayfa")) {
    return { aktifSayfa: 1, gecersizSayfa: false };
  }

  const raw = searchParams.get("sayfa");
  if (raw === null) {
    return { aktifSayfa: 1, gecersizSayfa: true };
  }

  const trimmed = raw.trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) {
    return { aktifSayfa: 1, gecersizSayfa: true };
  }

  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return { aktifSayfa: 1, gecersizSayfa: true };
  }

  const sinirliTavan = Math.max(1, Math.min(toplamSayfa, MAKS_GECERLI_SAYFA));
  if (parsed > sinirliTavan) {
    return { aktifSayfa: 1, gecersizSayfa: true };
  }

  return { aktifSayfa: parsed, gecersizSayfa: false };
}

function guvenliGorselUrl(aday: string | undefined, varsayilan: string): string {
  const deger = (aday ?? "").trim();
  if (!deger) return varsayilan;

  if (deger.startsWith("/") && !deger.startsWith("//")) {
    return deger;
  }

  try {
    const parsed = new URL(deger);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Geçersiz URL biçimi reddedilir
  }

  return varsayilan;
}

function normalizeGaleriVerisi(
  raw: unknown,
  fallback: GaleriSayfaVerisi = EMPTY_GALERI_VERISI
): GaleriSayfaVerisi {
  const obj =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};

  const hamOgeler = Array.isArray(obj.ogeler) ? obj.ogeler : fallback.ogeler;
  const ogeler: GaleriOgesi[] = hamOgeler
    .filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    )
    .map((item, idx) => {
      const hamEkGorseller = Array.isArray(item.ekGorseller)
        ? item.ekGorseller
        : [];

      const ekGorseller: GaleriEkGorsel[] = hamEkGorseller
        .filter(
          (ek): ek is Record<string, unknown> =>
            typeof ek === "object" && ek !== null
        )
        .map((ek) => ({
          url: typeof ek.url === "string" ? ek.url.trim() : "",
          alt: typeof ek.alt === "string" ? ek.alt.trim() : "",
        }));

      return {
        id:
          typeof item.id === "string" && item.id.trim()
            ? item.id.trim()
            : `galeri-${idx + 1}`,
        aracAdi: typeof item.aracAdi === "string" ? item.aracAdi.trim() : "",
        kategori:
          typeof item.kategori === "string" ? item.kategori.trim() : "",
        tarih: typeof item.tarih === "string" ? item.tarih.trim() : "",
        ozet: typeof item.ozet === "string" ? item.ozet.trim() : "",
        gorsel: typeof item.gorsel === "string" ? item.gorsel.trim() : "",
        gorselAlt:
          typeof item.gorselAlt === "string" ? item.gorselAlt.trim() : "",
        ekGorseller,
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
    ogeler,
  };
}

function readCachedGaleri(): GaleriSayfaVerisi {
  if (typeof window === "undefined") {
    return EMPTY_GALERI_VERISI;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_GALERI_VERISI;
    const parsed = JSON.parse(raw) as unknown;
    return normalizeGaleriVerisi(parsed, EMPTY_GALERI_VERISI);
  } catch {
    return EMPTY_GALERI_VERISI;
  }
}

function writeCachedGaleri(values: GaleriSayfaVerisi) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Depolama erişilemezse sessizce geçilir
  }
}

function sayfaNumaralariniOlustur(
  aktifSayfa: number,
  toplamSayfa: number
): SayfaOgesi[] {
  if (toplamSayfa <= 1) return [];

  if (toplamSayfa <= 7) {
    return Array.from({ length: toplamSayfa }, (_, i) => i + 1);
  }

  const pencereYaricapi = 2;
  const baslangic = Math.max(2, aktifSayfa - pencereYaricapi);
  const bitis = Math.min(toplamSayfa - 1, aktifSayfa + pencereYaricapi);

  const ogeler: SayfaOgesi[] = [1];

  if (baslangic > 2) {
    ogeler.push("ellipsis-left");
  }

  for (let p = baslangic; p <= bitis; p++) {
    ogeler.push(p);
  }

  if (bitis < toplamSayfa - 1) {
    ogeler.push("ellipsis-right");
  }

  ogeler.push(toplamSayfa);

  return ogeler;
}

function ogeleriGorsellereDonustur(
  oge: GaleriOgesi,
  fallbackImg: string
): SeciliGaleriGorseli[] {
  const anaSrc = guvenliGorselUrl(oge.gorsel, fallbackImg);
  const anaAlt =
    oge.gorselAlt && oge.gorselAlt.trim() !== ""
      ? oge.gorselAlt
      : oge.aracAdi || "";

  const liste: SeciliGaleriGorseli[] = [{ src: anaSrc, alt: anaAlt }];

  if (Array.isArray(oge.ekGorseller)) {
    oge.ekGorseller.forEach((ek, idx) => {
      const ekSrc = guvenliGorselUrl(ek.url, fallbackImg);
      const ekAlt =
        ek.alt && ek.alt.trim() !== ""
          ? ek.alt
          : oge.aracAdi
            ? `${oge.aracAdi} - ${idx + 1}`
            : "";
      liste.push({ src: ekSrc, alt: ekAlt });
    });
  }

  return liste;
}

function GaleriIcerik() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialCache = readCachedGaleri();
  const hasCachedData =
    Boolean(initialCache.sayfaBasligi) || initialCache.ogeler.length > 0;

  const [entered, setEntered] = useState(false);
  const [loading, setLoading] = useState(!hasCachedData);
  const [data, setData] = useState<GaleriSayfaVerisi>(initialCache);
  const [onizleme, setOnizleme] = useState<AktifOnizleme | null>(null);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setEntered(true);
      });
    });

    let active = true;

    const loadGaleriData = async () => {
      try {
        const res = await fetch(`/api/galeri-route?_t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;

        const json = (await res.json()) as {
          ok?: boolean;
          data?: unknown;
        };

        if (active && json?.ok && json?.data) {
          setData((prev) => {
            const next = normalizeGaleriVerisi(json.data, prev);
            writeCachedGaleri(next);
            return next;
          });
        }
      } catch {
        // Ağ hatasında mevcut veriler korunur
      } finally {
        if (active) setLoading(false);
      }
    };

    loadGaleriData();

    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!onizleme) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOnizleme(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onizleme]);

  const toplamKart = data.ogeler.length;
  const toplamSayfa = Math.max(1, Math.ceil(toplamKart / SAYFA_BASI_KART));

  const { aktifSayfa, gecersizSayfa } = useMemo(
    () =>
      loading
        ? { aktifSayfa: 1, gecersizSayfa: false }
        : sayfaParametresiniDegerlendir(searchParams, toplamSayfa),
    [loading, searchParams, toplamSayfa]
  );

  useEffect(() => {
    if (!loading && gecersizSayfa) {
      notFound();
    }
  }, [loading, gecersizSayfa]);

  const gorunenOgeler = useMemo(() => {
    const baslangicIndex = (aktifSayfa - 1) * SAYFA_BASI_KART;
    return data.ogeler.slice(baslangicIndex, baslangicIndex + SAYFA_BASI_KART);
  }, [data.ogeler, aktifSayfa]);

  const sayfaOgeleri = useMemo(
    () => sayfaNumaralariniOlustur(aktifSayfa, toplamSayfa),
    [aktifSayfa, toplamSayfa]
  );

  const sayfaDegistir = (hedefSayfa: number) => {
    const { aktifSayfa: sinirliSayfa } = sayfaParametresiniDegerlendir(
      new URLSearchParams({ sayfa: String(hedefSayfa) }),
      toplamSayfa
    );
    const params = new URLSearchParams(searchParams.toString());

    if (sinirliSayfa <= 1) {
      params.delete("sayfa");
    } else {
      params.set("sayfa", String(sinirliSayfa));
    }

    const queryString = params.toString();
    const hedefYol = pathname || "/galeri";
    router.replace(queryString ? `${hedefYol}?${queryString}` : hedefYol, {
      scroll: false,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!loading && gecersizSayfa) {
    return null;
  }

  const fallbackImg = guvenliGorselUrl(
    data.varsayilanGorsel,
    VARSAYILAN_GORSEL
  );
  const geriHref = guvenliGorselUrl(data.geriButonHref, "/");
  const baslangicKayit =
    toplamKart === 0 ? 0 : (aktifSayfa - 1) * SAYFA_BASI_KART + 1;
  const bitisKayit = Math.min(aktifSayfa * SAYFA_BASI_KART, toplamKart);

  const aktifGorsel =
    onizleme && onizleme.gorseller[onizleme.aktifIndex]
      ? onizleme.gorseller[onizleme.aktifIndex]
      : null;

  return (
    <div
      className={`galeri-page min-h-screen w-full ${
        entered ? "is-entered" : ""
      }`}
    >
      <Header />

      <main className="relative overflow-x-clip px-6 pt-32 pb-12 sm:px-10 sm:pt-36 sm:pb-14 lg:px-16 lg:pt-40 lg:pb-16 xl:px-20">
        <div className="mx-auto w-full max-w-7xl">
          <header
            style={{ "--enter-delay": "60ms" } as CSSProperties}
            className="galeri-enter flex flex-row items-center justify-between gap-3 border-b border-[#18181B]/15 pb-7 sm:items-end"
          >
            <div className="min-w-0">
              <div className="galeri-mono inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#18181B]/70 uppercase">
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-[#650826]"
                  aria-hidden="true"
                />
                <span className="truncate">{data.etiket}</span>
              </div>

              <h1 className="mt-2 text-3xl leading-[1.06] font-semibold tracking-[-0.035em] text-[#18181B] sm:mt-3 sm:text-5xl">
                {data.sayfaBasligi}
                <span className="galeri-title-dot">.</span>
              </h1>
            </div>

            <Link
              href={geriHref}
              className="galeri-mono inline-flex shrink-0 items-center gap-2 py-1 text-xs font-medium text-[#18181B]/75 transition-colors hover:text-[#18181B]"
            >
              <span aria-hidden="true">←</span>
              <span>{data.geriButonMetni || "Ana Sayfa"}</span>
            </Link>
          </header>

          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="galeri-flat-card p-6">
                <p className="text-sm text-[#18181B]/65">Galeri yükleniyor...</p>
              </div>
            </div>
          ) : toplamKart === 0 ? (
            <div
              style={{ "--enter-delay": "120ms" } as CSSProperties}
              className="galeri-flat-card galeri-enter mt-8 px-7 py-12 text-center sm:px-10"
            >
              <p className="text-sm font-medium text-[#18181B]/80">
                Henüz eklenmiş galeri görseli bulunmuyor.
              </p>
              <p className="mt-1.5 text-xs text-[#18181B]/55">
                Sayfayı yenileyiniz.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#18181B]/60">
                <span className="galeri-mono">
                  {baslangicKayit}-{bitisKayit} / {toplamKart} Toplam kart.
                </span>
                {toplamSayfa > 1 ? (
                  <span className="galeri-mono">
                    Sayfa {aktifSayfa} / {toplamSayfa}
                  </span>
                ) : null}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {gorunenOgeler.map((oge, index) => {
                  const gorseller = ogeleriGorsellereDonustur(oge, fallbackImg);
                  const kapak = gorseller[0];

                  return (
                    <button
                      key={oge.id || index}
                      type="button"
                      onClick={() =>
                        setOnizleme({
                          aracAdi: oge.aracAdi || "",
                          kategori: oge.kategori || "",
                          tarih: oge.tarih || "",
                          ozet: oge.ozet || "",
                          gorseller,
                          aktifIndex: 0,
                        })
                      }
                      style={
                        {
                          "--enter-delay": `${120 + index * 65}ms`,
                        } as CSSProperties
                      }
                      className="galeri-flat-card galeri-enter group relative aspect-[16/10] w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#650826]"
                    >
                      <div className="galeri-media-frame relative h-full w-full overflow-hidden">
                        <img
                          src={kapak.src}
                          alt={kapak.alt}
                          draggable={false}
                          onError={(e) => {
                            const fallbackUrl =
                              window.location.origin + VARSAYILAN_GORSEL;
                            if (e.currentTarget.src !== fallbackUrl) {
                              e.currentTarget.src = VARSAYILAN_GORSEL;
                            }
                          }}
                          className="galeri-media-img h-full w-full object-cover"
                        />

                        {oge.tarih ? (
                          <div className="galeri-hover-date pointer-events-none absolute top-3 left-3">
                            <time
                              dateTime={oge.tarih}
                              className="galeri-mono galeri-date-badge inline-block px-2.5 py-1 text-[11px] font-medium tracking-[0.06em]"
                            >
                              {formatGunAyYil(oge.tarih)}
                            </time>
                          </div>
                        ) : null}

                        <div className="galeri-hover-bar pointer-events-none absolute inset-x-0 bottom-0 flex items-center bg-gradient-to-t from-[#18181B]/85 via-[#18181B]/45 to-transparent px-4 pt-9 pb-3 text-white">
                          <span className="truncate text-sm font-semibold tracking-tight">
                            {oge.aracAdi}
                          </span>
                        </div>

                        {oge.kategori ? (
                          <span className="galeri-mono galeri-category-badge pointer-events-none absolute right-3 bottom-3 px-2.5 py-0.5 text-[11px] font-medium">
                            {oge.kategori}
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>

              {toplamSayfa > 1 ? (
                <nav
                  aria-label="Galeri sayfaları"
                  className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#18181B]/15 pt-6"
                >
                  <button
                    type="button"
                    onClick={() => sayfaDegistir(aktifSayfa - 1)}
                    disabled={aktifSayfa <= 1}
                    aria-label="Önceki sayfa"
                    className="galeri-flat-btn inline-flex h-10 w-10 items-center justify-center text-[#18181B] disabled:pointer-events-none disabled:opacity-40"
                  >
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
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {sayfaOgeleri.map((oge, idx) => {
                      if (oge === "ellipsis-left" || oge === "ellipsis-right") {
                        return (
                          <span
                            key={`${oge}-${idx}`}
                            className="galeri-mono inline-flex h-9 min-w-9 items-center justify-center px-1.5 text-xs text-[#18181B]/50 select-none"
                            aria-hidden="true"
                          >
                            ...
                          </span>
                        );
                      }

                      const aktifMi = oge === aktifSayfa;
                      return (
                        <button
                          key={oge}
                          type="button"
                          onClick={() => sayfaDegistir(oge)}
                          aria-current={aktifMi ? "page" : undefined}
                          className={`galeri-mono galeri-page-pill inline-flex h-9 w-9 items-center justify-center text-xs font-medium ${
                            aktifMi ? "is-active" : "text-[#18181B]/80"
                          }`}
                        >
                          {oge}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => sayfaDegistir(aktifSayfa + 1)}
                    disabled={aktifSayfa >= toplamSayfa}
                    aria-label="Sonraki sayfa"
                    className="galeri-flat-btn inline-flex h-10 w-10 items-center justify-center text-[#18181B] disabled:pointer-events-none disabled:opacity-40"
                  >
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
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </nav>
              ) : null}
            </>
          )}
        </div>
      </main>

      {onizleme && aktifGorsel ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={onizleme.aracAdi || "Galeri önizleme"}
          onClick={() => setOnizleme(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/65 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="galeri-modal-panel relative max-h-[90vh] w-full max-w-3xl overflow-y-auto p-4 sm:p-6"
          >
            <div className="mb-3 flex items-start justify-between gap-4 border-b border-[#18181B]/10 pb-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {onizleme.kategori ? (
                    <span className="galeri-mono galeri-category-badge px-2.5 py-0.5 text-[11px] font-medium">
                      {onizleme.kategori}
                    </span>
                  ) : null}
                  {onizleme.tarih ? (
                    <time
                      dateTime={onizleme.tarih}
                      className="galeri-mono text-xs text-[#18181B]/65"
                    >
                      {formatGunAyYil(onizleme.tarih)}
                    </time>
                  ) : null}
                </div>

                <p className="mt-1.5 truncate text-base font-semibold text-[#18181B] sm:text-lg">
                  {onizleme.aracAdi}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOnizleme(null)}
                aria-label="Önizlemeyi kapat"
                className="galeri-mono inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#18181B]/15 bg-white/80 text-xs font-medium text-[#18181B] transition-colors hover:bg-white"
              >
                ✕
              </button>
            </div>

            <div className="overflow-hidden rounded-xl bg-[#18181B]/5">
              <img
                src={aktifGorsel.src}
                alt={aktifGorsel.alt}
                draggable={false}
                onError={(e) => {
                  const fallbackFull =
                    window.location.origin + VARSAYILAN_GORSEL;
                  if (e.currentTarget.src !== fallbackFull) {
                    e.currentTarget.src = VARSAYILAN_GORSEL;
                  }
                }}
                className="max-h-[48vh] w-full object-contain"
              />
            </div>

            {onizleme.ozet ? (
              <p className="mt-3.5 text-sm leading-relaxed text-[#18181B]/78">
                {onizleme.ozet}
              </p>
            ) : null}

            {onizleme.gorseller.length > 1 ? (
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {onizleme.gorseller.map((g, idx) => (
                  <button
                    key={`${g.src}-${idx}`}
                    type="button"
                    onClick={() =>
                      setOnizleme((prev) =>
                        prev ? { ...prev, aktifIndex: idx } : null
                      )
                    }
                    aria-label={g.alt || `Görsel ${idx + 1}`}
                    className={`galeri-thumb-box h-14 w-20 bg-[#18181B]/5 sm:h-16 sm:w-24 ${
                      onizleme.aktifIndex === idx
                        ? "is-active opacity-100"
                        : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={g.src}
                      alt={g.alt}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <Footer />
    </div>
  );
}

export default function GaleriPage() {
  return (
    <Suspense
      fallback={
        <div className="galeri-page min-h-screen w-full">
          <Header />
          <main className="px-6 pt-32 pb-12 sm:px-10 sm:pt-36 sm:pb-14 lg:px-16 lg:pt-40 lg:pb-16 xl:px-20">
            <div className="mx-auto max-w-7xl">
              <p className="text-sm text-[#18181B]/65">Galeri yükleniyor...</p>
            </div>
          </main>
          <Footer />
        </div>
      }
    >
      <GaleriIcerik />
    </Suspense>
  );
}