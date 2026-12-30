import React, { useCallback, useState } from "react";
import {
  defineArrayMember,
  defineField,
  defineType,
  PatchEvent,
  set,
  useClient,
  useFormValue,
  type StringInputProps,
} from "sanity";
import type {
  DuyurularPageData,
  DuyuruGaleriItem,
  DuyuruHaberItem,
} from "@/app/api/duyurular-page-route/route";

interface SanityAssetRef {
  _ref?: string;
}

interface SanityImageValue {
  asset?: SanityAssetRef;
  alt?: string;
}

interface EkGorselFormItem {
  _key?: string;
  resim?: SanityImageValue;
  url?: string;
  alt?: string;
}

interface HaberFormItem {
  _key?: string;
  id?: string;
  baslik?: string;
  altBaslik?: string;
  slug?: string;
  tarih?: string;
  kaynak?: string;
  ozet?: string;
  resim?: SanityImageValue;
  gorsel?: string;
  gorselAlt?: string;
  galeriGorselleri?: EkGorselFormItem[];
  paragraflar?: string[];
}

interface DuyurularFormRoot {
  sayfaBasligi?: string;
  etiket?: string;
  geriButonMetni?: string;
  geriButonHref?: string;
  varsayilanGorsel?: string;
  haberler?: HaberFormItem[];
}

const VARSAYILAN_GORSEL = "/images/none_img.jpg";
const VARSAYILAN_KAYNAK = "YÖRÜ-K Haber Merkezi";

function slugOlustur(metin: string, yedek: string): string {
  const trHarfler: Record<string, string> = {
    ç: "c",
    ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    ş: "s",
    ü: "u",
  };
  const temiz = (metin || yedek || "haber")
    .trim()
    .toLowerCase()
    .replace(/[çğıİöşü]/g, (ch) => trHarfler[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return temiz || "haber";
}

function otomatikHaberIdOlustur(
  haber: HaberFormItem | undefined,
  index: number,
  kullanilanIdler?: Set<string>
): string {
  const mevcutId = (haber?.id ?? "").trim();
  if (mevcutId) {
    return mevcutId;
  }

  const hamTarih = (haber?.tarih ?? "").trim();
  const tarihKodu =
    hamTarih.replace(/[^0-9]/g, "").slice(0, 8) ||
    new Date().toISOString().slice(0, 10).replace(/-/g, "");

  const baslikSlug = slugOlustur(
    haber?.slug || haber?.baslik || "",
    `haber-${index + 1}`
  ).slice(0, 32);

  let aday = `haber-${tarihKodu}-${baslikSlug || index + 1}`;
  if (kullanilanIdler) {
    let sayac = 2;
    while (kullanilanIdler.has(aday)) {
      aday = `haber-${tarihKodu}-${baslikSlug || index + 1}-${sayac}`;
      sayac += 1;
    }
    kullanilanIdler.add(aday);
  }

  return aday;
}

function OtomatikHaberIdInput(props: StringInputProps) {
  const doc = useFormValue([]) as DuyurularFormRoot | undefined;
  const path = props.path;
  const haberIndex =
    Array.isArray(path) && path[0] === "haberler" && typeof path[1] === "number"
      ? path[1]
      : 0;
  const haberItem = Array.isArray(doc?.haberler)
    ? doc.haberler[haberIndex]
    : undefined;

  const handleUret = () => {
    const hamTarih = (haberItem?.tarih ?? "").trim();
    const tarihKodu =
      hamTarih.replace(/[^0-9]/g, "").slice(0, 8) ||
      new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const baslikSlug = slugOlustur(
      haberItem?.slug || haberItem?.baslik || "",
      `haber-${haberIndex + 1}`
    ).slice(0, 32);
    const kisaEk = Math.random().toString(36).slice(2, 6);
    const yeniId = `haber-${tarihKodu}-${baslikSlug}-${kisaEk}`;
    props.onChange(PatchEvent.from([set(yeniId)]));
  };

  return React.createElement(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: "0.45rem" } },
    React.createElement("input", {
      type: "text",
      value: props.value ?? "",
      placeholder: "Boş bırakılırsa otomatik oluşturulur",
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        props.onChange(PatchEvent.from([set(e.target.value)])),
      style: {
        width: "100%",
        padding: "0.5rem 0.65rem",
        borderRadius: "0.35rem",
        border: "1px solid rgba(255,255,255,0.16)",
        backgroundColor: "#14171f",
        color: "#f9fafb",
        fontSize: "0.85rem",
      },
    }),
    React.createElement(
      "button",
      {
        type: "button",
        onClick: handleUret,
        style: {
          alignSelf: "flex-start",
          padding: "0.35rem 0.7rem",
          borderRadius: "0.35rem",
          border: "1px solid rgba(255,255,255,0.16)",
          backgroundColor: "#1f2430",
          color: "#e5e7eb",
          fontSize: "0.75rem",
          fontWeight: 600,
          cursor: "pointer",
        },
      },
      "Otomatik ID Oluştur"
    )
  );
}

function DuyurularJsonSenkronInput(_props: StringInputProps) {
  const doc = useFormValue([]) as DuyurularFormRoot | undefined;
  const client = useClient({ apiVersion: "2024-01-01" });

  const [durum, setDurum] = useState<
    "idle" | "reading" | "saving" | "ok" | "err"
  >("idle");
  const [mesaj, setMesaj] = useState("");
  const [onizleme, setOnizleme] = useState("");

  const gorselCoz = useCallback(
    async (
      resimObj: SanityImageValue | undefined,
      mevcutUrl: string | undefined
    ): Promise<string> => {
      const ref = resimObj?.asset?._ref;
      if (ref) {
        try {
          const asset = await client.fetch<{ url?: string } | null>(
            `*[_id == $id][0]{ url }`,
            { id: ref }
          );
          if (asset?.url) return asset.url;
        } catch {
          // Asset çözülemezse yedek değer kullanılır
        }
      }

      const temiz = (mevcutUrl ?? "").trim();
      if (!temiz || temiz.toLowerCase() === "none") {
        return VARSAYILAN_GORSEL;
      }
      return temiz;
    },
    [client]
  );

  const handleJsonOku = async () => {
    setDurum("reading");
    setMesaj("");
    try {
      const res = await fetch("/api/duyurular-page-route", {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: DuyurularPageData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON okunamadı.");
      }
      setOnizleme(JSON.stringify(json.data, null, 2));
      setDurum("ok");
      setMesaj("sanity/data/duyurular/duyurular_page.json okundu.");
    } catch {
      setDurum("err");
      setMesaj("JSON okunurken hata oluştu.");
    }
  };

  const handleJsonKaydet = async () => {
    setDurum("saving");
    setMesaj("");
    try {
      const hamHaberler = Array.isArray(doc?.haberler) ? doc.haberler : [];
      const hazirHaberler: DuyuruHaberItem[] = [];
      const kullanilanIdler = new Set<string>();

      for (let i = 0; i < hamHaberler.length; i++) {
        const h = hamHaberler[i];
        const baslik = (h?.baslik ?? "").trim() || `Haber ${i + 1}`;
        const altBaslik = (h?.altBaslik ?? "").trim();
        const kaynak = (h?.kaynak ?? "").trim() || VARSAYILAN_KAYNAK;
        const tarih =
          (h?.tarih ?? "").trim() || new Date().toISOString().slice(0, 10);
        const slug = slugOlustur(h?.slug ?? "", baslik);
        const id = otomatikHaberIdOlustur(h, i, kullanilanIdler);

        const gorsel = await gorselCoz(h?.resim, h?.gorsel);
        const gorselAlt =
          (h?.gorselAlt ?? "").trim() ||
          (h?.resim?.alt ?? "").trim() ||
          baslik;

        const hamGaleri = Array.isArray(h?.galeriGorselleri)
          ? h.galeriGorselleri
          : [];
        const galeriGorselleri: DuyuruGaleriItem[] = [];

        for (let gIdx = 0; gIdx < hamGaleri.length; gIdx++) {
          const gItem = hamGaleri[gIdx];
          const url = await gorselCoz(gItem?.resim, gItem?.url);
          if (!url || url.toLowerCase() === "none") continue;
          const alt =
            (gItem?.alt ?? "").trim() ||
            (gItem?.resim?.alt ?? "").trim() ||
            `${baslik} - Görsel ${gIdx + 1}`;
          galeriGorselleri.push({ url, alt });
        }

        const paragraflar = Array.isArray(h?.paragraflar)
          ? h.paragraflar.map((p) => String(p ?? "").trim()).filter(Boolean)
          : [];

        const ozet =
          (h?.ozet ?? "").trim() ||
          altBaslik ||
          paragraflar[0] ||
          "Detaylar için haberi açın.";

        hazirHaberler.push({
          id,
          slug,
          baslik,
          altBaslik,
          tarih,
          kaynak,
          ozet,
          gorsel,
          gorselAlt,
          galeriGorselleri,
          paragraflar,
        });
      }

      const payload: DuyurularPageData = {
        sayfaBasligi: (doc?.sayfaBasligi ?? "").trim() || "Duyurular",
        etiket: (doc?.etiket ?? "").trim() || "Güncel Haberler",
        geriButonMetni: (doc?.geriButonMetni ?? "").trim() || "Ana Sayfa",
        geriButonHref: (doc?.geriButonHref ?? "").trim() || "/",
        varsayilanGorsel:
          (doc?.varsayilanGorsel ?? "").trim() || VARSAYILAN_GORSEL,
        haberler: hazirHaberler,
      };

      const res = await fetch("/api/duyurular-page-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: DuyurularPageData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON yazılamadı.");
      }

      setOnizleme(JSON.stringify(json.data, null, 2));
      setDurum("ok");
      setMesaj("sanity/data/duyurular/duyurular_page.json güncellendi.");
    } catch {
      setDurum("err");
      setMesaj("JSON yazılırken hata oluştu.");
    }
  };

  const mesgul = durum === "reading" || durum === "saving";

  return React.createElement(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: "0.6rem" } },
    React.createElement(
      "div",
      { style: { display: "flex", gap: "0.5rem", flexWrap: "wrap" } },
      React.createElement(
        "button",
        {
          type: "button",
          onClick: handleJsonOku,
          disabled: mesgul,
          style: {
            padding: "0.5rem 0.9rem",
            borderRadius: "0.45rem",
            border: "1px solid rgba(255,255,255,0.16)",
            backgroundColor: "#181b22",
            color: "#f3f4f6",
            fontWeight: 600,
            cursor: mesgul ? "not-allowed" : "pointer",
          },
        },
        durum === "reading" ? "Okunuyor..." : "duyurular_page.json Oku"
      ),
      React.createElement(
        "button",
        {
          type: "button",
          onClick: handleJsonKaydet,
          disabled: mesgul,
          style: {
            padding: "0.5rem 0.9rem",
            borderRadius: "0.45rem",
            border: "1px solid rgba(255,255,255,0.16)",
            backgroundColor: "#2563eb",
            color: "#ffffff",
            fontWeight: 600,
            cursor: mesgul ? "not-allowed" : "pointer",
          },
        },
        durum === "saving" ? "Kaydediliyor..." : "duyurular_page.json'a Kaydet"
      )
    ),
    mesaj
      ? React.createElement(
          "span",
          {
            style: {
              fontSize: "0.8rem",
              color: durum === "err" ? "#f87171" : "#4ade80",
            },
          },
          mesaj
        )
      : null,
    onizleme
      ? React.createElement(
          "pre",
          {
            style: {
              margin: 0,
              padding: "0.65rem",
              borderRadius: "0.45rem",
              backgroundColor: "#111318",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#e5e7eb",
              fontSize: "0.78rem",
              overflowX: "auto",
            },
          },
          onizleme
        )
      : null
  );
}

function JsonFormaYukleInput(props: StringInputProps) {
  const doc = useFormValue([]) as DuyurularFormRoot | undefined;
  const [durum, setDurum] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [mesaj, setMesaj] = useState("");

  const handleFormaYukle = async () => {
    setDurum("loading");
    setMesaj("");
    try {
      const res = await fetch("/api/duyurular-page-route", {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: DuyurularPageData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON okunamadı.");
      }

      const d = json.data;
      const mevcut = Array.isArray(doc?.haberler) ? doc.haberler : [];
      const gelen = Array.isArray(d.haberler) ? d.haberler : [];
      const kullanilanIdler = new Set<string>();

      const birlesik: HaberFormItem[] = gelen.map((h, idx) => {
        const onceki = mevcut.find(
          (m) => m?.id === h.id || m?.slug === h.slug
        );
        const gorselTemiz = (h.gorsel ?? "").trim();
        const gorselDegeri =
          !gorselTemiz || gorselTemiz === VARSAYILAN_GORSEL
            ? "none"
            : gorselTemiz;

        const oncekiGaleri = Array.isArray(onceki?.galeriGorselleri)
          ? onceki.galeriGorselleri
          : [];
        const yeniGaleri: EkGorselFormItem[] = Array.isArray(
          h.galeriGorselleri
        )
          ? h.galeriGorselleri.map((gItem, gIdx) => ({
              _key: oncekiGaleri[gIdx]?._key || `galeri-${idx}-${gIdx}`,
              ...(oncekiGaleri[gIdx]?.resim
                ? { resim: oncekiGaleri[gIdx].resim }
                : {}),
              url: gItem.url || "",
              alt: gItem.alt || "",
            }))
          : [];

        const cozulmusId = otomatikHaberIdOlustur(
          { id: h.id, slug: h.slug, baslik: h.baslik, tarih: h.tarih },
          idx,
          kullanilanIdler
        );

        return {
          _key: onceki?._key || `haber-${idx}-${Date.now()}`,
          id: cozulmusId,
          baslik: h.baslik || "",
          altBaslik: h.altBaslik || "",
          slug: h.slug || "",
          tarih: h.tarih || new Date().toISOString().slice(0, 10),
          kaynak: h.kaynak || VARSAYILAN_KAYNAK,
          ozet: h.ozet || "",
          ...(onceki?.resim ? { resim: onceki.resim } : {}),
          gorsel: gorselDegeri,
          gorselAlt: h.gorselAlt || "",
          galeriGorselleri: yeniGaleri,
          paragraflar: Array.isArray(h.paragraflar) ? h.paragraflar : [],
        };
      });

      props.onChange(
        PatchEvent.from([
          set(d.sayfaBasligi || "Duyurular", ["sayfaBasligi"]),
          set(d.etiket || "Güncel Haberler", ["etiket"]),
          set(d.geriButonMetni || "Ana Sayfa", ["geriButonMetni"]),
          set(d.geriButonHref || "/", ["geriButonHref"]),
          set(d.varsayilanGorsel || VARSAYILAN_GORSEL, ["varsayilanGorsel"]),
          set(birlesik, ["haberler"]),
        ])
      );

      setDurum("ok");
      setMesaj("JSON kayıtları forma aktarıldı.");
    } catch {
      setDurum("err");
      setMesaj("JSON kayıtları aktarılırken hata oluştu.");
    }
  };

  return React.createElement(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: "0.4rem" } },
    React.createElement(
      "button",
      {
        type: "button",
        onClick: handleFormaYukle,
        disabled: durum === "loading",
        style: {
          alignSelf: "flex-start",
          padding: "0.42rem 0.78rem",
          borderRadius: "0.4rem",
          border: "1px solid rgba(255,255,255,0.16)",
          backgroundColor: "#1f2430",
          color: "#f9fafb",
          fontWeight: 600,
          cursor: durum === "loading" ? "not-allowed" : "pointer",
        },
      },
      durum === "loading" ? "Aktarılıyor..." : "JSON'daki Haberleri Forma Yükle"
    ),
    mesaj
      ? React.createElement(
          "span",
          {
            style: {
              fontSize: "0.78rem",
              color: durum === "err" ? "#f87171" : "#4ade80",
            },
          },
          mesaj
        )
      : null
  );
}

export const duyurularPageSettings = defineType({
  name: "duyurularPageSettings",
  title: "Duyurular Sayfası",
  type: "document",
  fields: [
    defineField({
      name: "sayfaBasligi",
      title: "Sayfa Başlığı",
      type: "string",
      initialValue: "Duyurular",
      description: "/duyurular sayfasının en üstünde görünen ana başlık.",
      placeholder: "Duyurular",
    }),
    defineField({
      name: "etiket",
      title: "Üst Etiket",
      type: "string",
      initialValue: "Güncel Haberler",
      description: "Sayfa başlığının hemen üstünde yer alan küçük kategori etiketi.",
      placeholder: "Güncel Haberler",
    }),
    defineField({
      name: "geriButonMetni",
      title: "Geri Buton Metni",
      type: "string",
      initialValue: "Ana Sayfa",
      description: "Üst sağdaki geri dönüş butonunun yazısı.",
      placeholder: "Ana Sayfa",
    }),
    defineField({
      name: "geriButonHref",
      title: "Geri Buton Bağlantısı",
      type: "string",
      initialValue: "/",
      description: "Geri butonuna tıklandığında gidilecek sayfa adresi.",
      placeholder: "/",
    }),
    defineField({
      name: "varsayilanGorsel",
      title: "Varsayılan Görsel Yolu",
      type: "string",
      initialValue: VARSAYILAN_GORSEL,
      description:
        "Kapak görseli yüklenmediğinde kullanılacak yedek görsel yolu.",
      placeholder: "/images/none_img.jpg",
    }),
    defineField({
      name: "haberler",
      title: "Haberler",
      type: "array",
      description:
        "Her haber /duyurular listesinde kart, /duyurular/[slug] adresinde detay sayfası olarak görünür.",
      initialValue: [],
      of: [
        defineArrayMember({
          type: "object",
          name: "haber",
          title: "Haber",
          fields: [
            defineField({
              name: "id",
              title: "Haber ID (Otomatik)",
              type: "string",
              description:
                "Boş bırakılırsa JSON'a kaydederken otomatik oluşturulur; isterseniz butondan yenileyebilir veya elle girebilirsiniz.",
              components: {
                input: OtomatikHaberIdInput,
              },
            }),
            defineField({
              name: "baslik",
              title: "Ana Haber Başlığı",
              type: "string",
              description: "Kartta ve detay sayfasında ana başlık olarak görünür.",
              placeholder: "Ana başlığı girin",
            }),
            defineField({
              name: "altBaslik",
              title: "Alt Başlık (Grimsi Vurgu)",
              type: "string",
              description: "Ana başlığın altında grimsi tonda görünen tamamlayıcı başlık.",
              placeholder: "Alt başlığı girin",
            }),
            defineField({
              name: "slug",
              title: "Slug (URL Adresi)",
              type: "string",
              description:
                "Detay sayfası bağlantısı: /duyurular/BURASI. Küçük harf ve tire (-) kullanın.",
              placeholder: "ornek-haber-slug",
            }),
            defineField({
              name: "tarih",
              title: "Yayın Tarihi (YYYY-MM-DD)",
              type: "string",
              description:
                "Yalnızca Gün-Ay-Yıl olarak gösterilir (saat/dakika görünmez).",
              placeholder: "2026-12-27",
            }),
            defineField({
              name: "kaynak",
              title: "Haber Kaynağı",
              type: "string",
              description: "Kart ve detay sayfasında 'Kaynak: ...' olarak gösterilir.",
              placeholder: "YÖRÜ-K Haber Merkezi",
            }),
            defineField({
              name: "ozet",
              title: "Ön İzleme Özeti",
              type: "text",
              rows: 3,
              description: "/duyurular listesinde kart içinde görünen kısa özet.",
              placeholder: "Haberin kısa özeti...",
            }),
            defineField({
              name: "resim",
              title: "Kapak Görseli Yükle",
              type: "image",
              options: {
                hotspot: true,
              },
              description:
                "Bilgisayardan kapak görseli yükleyin. Yüklenmezse varsayılan görsel kullanılır.",
            }),
            defineField({
              name: "gorselAlt",
              title: "Kapak Görseli Alt Metni (alt)",
              type: "string",
              description:
                "Kapak görseli için alt metin ve görsel altı açıklama.",
              placeholder: "Kapak görselinin alt metni",
            }),
            defineField({
              name: "galeriGorselleri",
              title: "Ek Görseller (Birden Fazla Resim İçin)",
              type: "array",
              description:
                "Detay sayfasında birden fazla görsel göstermek için resim yükleyip her görselin kendi alt metnini yazın.",
              of: [
                defineArrayMember({
                  type: "object",
                  name: "ekGorsel",
                  title: "Ek Görsel Kaydı",
                  fields: [
                    defineField({
                      name: "resim",
                      title: "Ek Görsel Dosyası Yükle",
                      type: "image",
                      options: {
                        hotspot: true,
                      },
                      description: "Ek görsel dosyasını buradan yükleyin.",
                    }),
                    defineField({
                      name: "alt",
                      title: "Ek Görsel Alt Metni (alt)",
                      type: "string",
                      description:
                        "Bu ek görsele ait alt metin (her görsel için ayrı yazılır).",
                      placeholder: "Bu ek görselin alt metni",
                    }),
                  ],
                  preview: {
                    select: {
                      title: "alt",
                      media: "resim",
                    },
                    prepare({ title, media }) {
                      return {
                        title: title || "Alt metin girilmedi",
                        media,
                      };
                    },
                  },
                }),
              ],
            }),
            defineField({
              name: "paragraflar",
              title: "Detay Sayfası Paragrafları",
              type: "array",
              description:
                "İlk paragraf başlık ve alt başlığın altında (resmin hemen üstünde), sonraki paragraflar ise resmin altında gösterilir.",
              of: [
                defineArrayMember({
                  type: "text",
                  name: "paragraf",
                  title: "Paragraf Metni",
                  rows: 3,
                  placeholder: "Haber paragrafını buraya yazın...",
                }),
              ],
            }),
          ],
          preview: {
            select: {
              title: "baslik",
              subtitle: "altBaslik",
              tarih: "tarih",
              media: "resim",
            },
            prepare({ title, subtitle, tarih, media }) {
              const meta = [subtitle, tarih].filter(Boolean).join(" · ");
              return {
                title: title || "Başlıksız Haber",
                subtitle: meta || "Alt başlık ve tarih girilmedi",
                media,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "formdanYukle",
      title: "JSON'dan Forma Aktar",
      type: "string",
      readOnly: true,
      description:
        "duyurular_page.json verilerini Studio form alanlarına doldurmak için kullanın.",
      components: {
        input: JsonFormaYukleInput,
      },
    }),
    defineField({
      name: "syncJson",
      title: "JSON Dosyası Senkronizasyonu",
      type: "string",
      readOnly: true,
      description:
        "Formdaki haberleri ve yüklenen görselleri duyurular_page.json dosyasına kaydedin veya mevcut JSON'u okuyun.",
      components: {
        input: DuyurularJsonSenkronInput,
      },
    }),
  ],
  preview: {
    select: {
      title: "sayfaBasligi",
      subtitle: "etiket",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Duyurular Sayfası",
        subtitle: subtitle || "duyurular_page.json Yönetimi",
      };
    },
  },
});