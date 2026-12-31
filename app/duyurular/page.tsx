"use client";

import Link from "next/link";
import { notFound, usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState, type CSSProperties } from "react";
import Header from "@/app/components/Header/Header";
import Footer from "@/app/components/Footer/Footer";

import "./duyurular.css";

export interface GaleriGorseli {
  url: string;
  alt: string;
}

export interface HaberOnIzleme {
  id: string;
  slug: string;
  baslik: string;
  altBaslik: string;
  tarih: string; // YYYY-MM-DD
  kaynak: string;
  ozet: string;
  gorsel: string;
  gorselAlt: string;
  galeriGorselleri: GaleriGorseli[];
  paragraflar: string[];
}

export interface DuyurularSayfaVerisi {
  sayfaBasligi: string;
  etiket: string;
  geriButonMetni: string;
  geriButonHref: string;
  varsayilanGorsel: string;
  haberler: HaberOnIzleme[];
}

type SayfaOgesi = number | "ellipsis-left" | "ellipsis-right";

interface SayfaDurumu {
  aktifSayfa: number;
  gecersizSayfa: boolean;
}

const STORAGE_KEY = "yoruk_duyurular_live_cache_v1";
const SAYFA_BASI_HABER = 6;
const MAKS_GECERLI_SAYFA = 10000;
const VARSAYILAN_GORSEL = "/images/none_img.webp";

const EMPTY_DUYURULAR_VERISI: DuyurularSayfaVerisi = {
  sayfaBasligi: "",
  etiket: "",
  geriButonMetni: "",
  geriButonHref: "",
  varsayilanGorsel: "",
  haberler: [],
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
  const parcalar = tarihStr.trim().split("-");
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

function guvenliSlug(slug: string | undefined): string {
  const temiz = (slug ?? "").trim().replace(/^\/+|\/+$/g, "");
  return encodeURIComponent(temiz);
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

function DuyurularIcerik() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialCache = readCachedDuyurular();
  const hasCachedData =
    Boolean(initialCache.sayfaBasligi) || initialCache.haberler.length > 0;

  const [entered, setEntered] = useState(false);
  const [loading, setLoading] = useState(!hasCachedData);
  const [data, setData] = useState<DuyurularSayfaVerisi>(initialCache);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setEntered(true);
      });
    });

    let active = true;

    const loadDuyurularData = async () => {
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

    loadDuyurularData();

    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const toplamHaber = data.haberler.length;
  const toplamSayfa = Math.max(1, Math.ceil(toplamHaber / SAYFA_BASI_HABER));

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

  const gorunenHaberler = useMemo(() => {
    const baslangicIndex = (aktifSayfa - 1) * SAYFA_BASI_HABER;
    return data.haberler.slice(baslangicIndex, baslangicIndex + SAYFA_BASI_HABER);
  }, [data.haberler, aktifSayfa]);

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
    const hedefYol = pathname || "/duyurular";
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
    toplamHaber === 0 ? 0 : (aktifSayfa - 1) * SAYFA_BASI_HABER + 1;
  const bitisKayit = Math.min(aktifSayfa * SAYFA_BASI_HABER, toplamHaber);

  return (
    <div
      className={`duyurular-page min-h-screen w-full ${
        entered ? "is-entered" : ""
      }`}
    >
      <Header />

      <main className="relative overflow-x-clip px-6 pt-32 pb-12 sm:px-10 sm:pt-36 sm:pb-14 lg:px-16 lg:pt-40 lg:pb-16 xl:px-20">
        <div className="mx-auto w-full max-w-7xl">
          <header
            style={{ "--enter-delay": "60ms" } as CSSProperties}
            className="duyurular-enter flex flex-row items-center justify-between gap-3 border-b border-[#18181B]/15 pb-7 sm:items-end"
          >
            <div className="min-w-0">
              <div className="duyurular-mono inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] text-[#18181B]/70 uppercase">
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-[#650826]"
                  aria-hidden="true"
                />
                <span className="truncate">{data.etiket}</span>
              </div>

              <h1 className="mt-2 text-3xl leading-[1.06] font-semibold tracking-[-0.035em] text-[#18181B] sm:mt-3 sm:text-5xl">
                {data.sayfaBasligi}
                <span className="duyurular-title-dot">.</span>
              </h1>
            </div>

            <Link
              href={geriHref}
              className="duyurular-mono inline-flex shrink-0 items-center gap-2 py-1 text-xs font-medium text-[#18181B]/75 transition-colors hover:text-[#18181B]"
            >
              <span aria-hidden="true">←</span>
              <span>{data.geriButonMetni || "Ana Sayfa"}</span>
            </Link>
          </header>

          {loading ? (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="duyurular-flat-card p-6">
                <p className="text-sm text-[#18181B]/65">
                  Haberler yükleniyor...
                </p>
              </div>
            </div>
          ) : toplamHaber === 0 ? (
            <div
              style={{ "--enter-delay": "120ms" } as CSSProperties}
              className="duyurular-flat-card duyurular-enter mt-8 px-7 py-12 text-center sm:px-10"
            >
              <p className="text-sm font-medium text-[#18181B]/80">
                Henüz eklenmiş haber bulunmuyor.
              </p>
              <p className="mt-1.5 text-xs text-[#18181B]/55">
                Sayfayı yenileyiniz.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#18181B]/60">
                <span className="duyurular-mono">
                  {baslangicKayit}-{bitisKayit} / Toplam haber sayısı {toplamHaber}
                </span>
                {toplamSayfa > 1 ? (
                  <span className="duyurular-mono">
                    Sayfa {aktifSayfa} / {toplamSayfa}
                  </span>
                ) : null}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {gorunenHaberler.map((haber, index) => {
                  const gorselSrc = guvenliGorselUrl(haber.gorsel, fallbackImg);
                  const gorselAlt =
                    haber.gorselAlt && haber.gorselAlt.trim() !== ""
                      ? haber.gorselAlt
                      : haber.baslik;
                  const ekGorselSayisi = Array.isArray(haber.galeriGorselleri)
                    ? haber.galeriGorselleri.length
                    : 0;
                  const detayHref = `/duyurular/${guvenliSlug(haber.slug)}`;

                  return (
                    <article
                      key={haber.id || haber.slug || index}
                      style={
                        {
                          "--enter-delay": `${120 + index * 65}ms`,
                        } as CSSProperties
                      }
                      className="duyurular-flat-card duyurular-enter group flex flex-col justify-between overflow-hidden"
                    >
                      <div>
                        <Link
                          href={detayHref}
                          className="duyurular-media-frame block aspect-[16/10] w-full overflow-hidden"
                        >
                          <img
                            src={gorselSrc}
                            alt={gorselAlt}
                            draggable={false}
                            onError={(e) => {
                              const fallbackUrl =
                                window.location.origin + VARSAYILAN_GORSEL;
                              if (e.currentTarget.src !== fallbackUrl) {
                                e.currentTarget.src = VARSAYILAN_GORSEL;
                              }
                            }}
                            className="duyurular-media-img h-full w-full object-cover"
                          />
                        </Link>

                        <div className="p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <time
                              dateTime={haber.tarih}
                              className="duyurular-mono text-[11px] font-medium tracking-[0.08em] text-[#650826] uppercase"
                            >
                              {formatGunAyYil(haber.tarih)}
                            </time>

                            {ekGorselSayisi > 0 ? (
                              <span className="duyurular-mono text-[11px] text-[#71717A]">
                                +{ekGorselSayisi} görsel
                              </span>
                            ) : null}
                          </div>

                          <h2 className="mt-2 text-lg leading-snug font-semibold tracking-[-0.02em] text-[#18181B]">
                            <Link
                              href={detayHref}
                              className="transition-colors group-hover:text-[#650826]"
                            >
                              {haber.baslik}
                            </Link>
                          </h2>

                          {haber.altBaslik ? (
                            <p className="duyurular-subtitle mt-1 text-sm font-medium leading-snug">
                              {haber.altBaslik}
                            </p>
                          ) : null}

                          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#18181B]/72">
                            {haber.ozet}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 border-t border-[#18181B]/10 bg-white/40 px-6 py-4">
                        <span className="duyurular-source truncate text-xs">
                          Kaynak: {haber.kaynak || "YÖRÜ-K Haber Merkezi"}
                        </span>

                        <Link
                          href={detayHref}
                          className="duyurular-read-cta duyurular-mono inline-flex shrink-0 items-center gap-1.5 text-xs font-medium tracking-[0.04em] text-[#18181B]"
                        >
                          <span>Oku</span>
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>

              {toplamSayfa > 1 ? (
                <nav
                  aria-label="Duyuru sayfaları"
                  className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#18181B]/15 pt-6"
                >
                  <button
                    type="button"
                    onClick={() => sayfaDegistir(aktifSayfa - 1)}
                    disabled={aktifSayfa <= 1}
                    aria-label="Önceki sayfa"
                    className="duyurular-flat-btn inline-flex h-10 w-10 items-center justify-center text-[#18181B] disabled:pointer-events-none disabled:opacity-40"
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
                            className="duyurular-mono inline-flex h-9 min-w-9 items-center justify-center px-1.5 text-xs text-[#18181B]/50 select-none"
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
                          className={`duyurular-mono duyurular-page-pill inline-flex h-9 w-9 items-center justify-center text-xs font-medium ${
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
                    className="duyurular-flat-btn inline-flex h-10 w-10 items-center justify-center text-[#18181B] disabled:pointer-events-none disabled:opacity-40"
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

      <Footer />
    </div>
  );
}

export default function DuyurularPage() {
  return (
    <Suspense
      fallback={
        <div className="duyurular-page min-h-screen w-full">
          <Header />
          <main className="px-6 pt-32 pb-12">
            <div className="mx-auto max-w-7xl">
              <p className="text-sm text-[#18181B]/65">Haberler yükleniyor...</p>
            </div>
          </main>
          <Footer />
        </div>
      }
    >
      <DuyurularIcerik />
    </Suspense>
  );
}