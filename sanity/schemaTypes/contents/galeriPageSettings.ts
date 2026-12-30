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

const KATEGORILER = ["İDA", "İHA", "İKA", "Roket", "Robot"] as const;
const VARSAYILAN_GORSEL = "/images/none_img.jpg";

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

interface GaleriOgesiFormItem {
  _key?: string;
  id?: string;
  aracAdi?: string;
  kategori?: string;
  tarih?: string;
  ozet?: string;
  resim?: SanityImageValue;
  gorsel?: string;
  gorselAlt?: string;
  ekGorseller?: EkGorselFormItem[];
}

interface GaleriFormRoot {
  sayfaBasligi?: string;
  etiket?: string;
  geriButonMetni?: string;
  geriButonHref?: string;
  varsayilanGorsel?: string;
  ogeler?: GaleriOgesiFormItem[];
}

interface JsonEkGorsel {
  url: string;
  alt: string;
}

interface JsonGaleriOgesi {
  id: string;
  aracAdi: string;
  kategori: string;
  tarih: string;
  ozet: string;
  gorsel: string;
  gorselAlt: string;
  ekGorseller: JsonEkGorsel[];
}

interface JsonSayfaVerisi {
  sayfaBasligi: string;
  etiket: string;
  geriButonMetni: string;
  geriButonHref: string;
  varsayilanGorsel: string;
  ogeler: JsonGaleriOgesi[];
}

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
  const temiz = (metin || yedek || "galeri")
    .trim()
    .toLowerCase()
    .replace(/[çğıİöşü]/g, (ch) => trHarfler[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return temiz || "galeri";
}

function guvenliKategori(val: string | undefined): string {
  const temiz = (val ?? "").trim();
  return (KATEGORILER as readonly string[]).includes(temiz)
    ? temiz
    : KATEGORILER[0];
}

function otomatikIdOlustur(
  oge: GaleriOgesiFormItem | undefined,
  index: number,
  kullanilanIdler?: Set<string>
): string {
  const mevcut = (oge?.id ?? "").trim();
  if (mevcut) {
    if (kullanilanIdler) kullanilanIdler.add(mevcut);
    return mevcut;
  }

  const adSlug = slugOlustur(oge?.aracAdi || "", `arac-${index + 1}`).slice(
    0,
    28
  );
  const kisaEk = Math.random().toString(36).slice(2, 6);
  let aday = `galeri-${adSlug}-${kisaEk}`;

  if (kullanilanIdler) {
    let sayac = 2;
    while (kullanilanIdler.has(aday)) {
      aday = `galeri-${adSlug}-${kisaEk}-${sayac}`;
      sayac += 1;
    }
    kullanilanIdler.add(aday);
  }
  return aday;
}

function GaleriJsonSenkronInput(props: StringInputProps) {
  const doc = useFormValue([]) as GaleriFormRoot | undefined;
  const client = useClient({ apiVersion: "2024-01-01" });

  const [durum, setDurum] = useState<
    "idle" | "reading" | "saving" | "ok" | "err"
  >("idle");
  const [mesaj, setMesaj] = useState("");
  const [onizleme, setOnizleme] = useState("");

  const gorselCoz = useCallback(
    async (
      resimObj: SanityImageValue | undefined,
      mevcutUrl: string | undefined,
      varsayilan: string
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
          // Asset çözülemezse yedek görsele düşülür
        }
      }

      const temiz = (mevcutUrl ?? "").trim();
      if (!temiz || temiz.toLowerCase() === "none") {
        return varsayilan;
      }
      return temiz;
    },
    [client]
  );

  const handleJsonOku = async () => {
    setDurum("reading");
    setMesaj("");
    try {
      const res = await fetch("/api/galeri-route", { cache: "no-store" });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: JsonSayfaVerisi;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON okunamadı.");
      }

      const d = json.data;
      const varsayilanGorsel = d.varsayilanGorsel || VARSAYILAN_GORSEL;
      const mevcut = Array.isArray(doc?.ogeler) ? doc.ogeler : [];
      const gelen = Array.isArray(d.ogeler) ? d.ogeler : [];
      const kullanilanIdler = new Set<string>();

      const birlesikOgeler: GaleriOgesiFormItem[] = gelen.map((item, idx) => {
        const onceki = mevcut.find(
          (m) => m?.id === item.id || (m?.aracAdi && m.aracAdi === item.aracAdi)
        );
        const gorselTemiz = (item.gorsel ?? "").trim();
        const gorselDegeri =
          !gorselTemiz || gorselTemiz === varsayilanGorsel
            ? "none"
            : gorselTemiz;

        const oncekiEk = Array.isArray(onceki?.ekGorseller)
          ? onceki.ekGorseller
          : [];
        const yeniEk: EkGorselFormItem[] = Array.isArray(item.ekGorseller)
          ? item.ekGorseller.map((eg, eIdx) => ({
              _key: oncekiEk[eIdx]?._key || `ek-${idx}-${eIdx}`,
              ...(oncekiEk[eIdx]?.resim ? { resim: oncekiEk[eIdx].resim } : {}),
              url: eg.url || "",
              alt: eg.alt || "",
            }))
          : [];

        const cozulmusId = otomatikIdOlustur(
          { id: item.id, aracAdi: item.aracAdi },
          idx,
          kullanilanIdler
        );

        return {
          _key: onceki?._key || `galeri-${idx}-${Date.now()}`,
          id: cozulmusId,
          aracAdi: item.aracAdi || "",
          kategori: guvenliKategori(item.kategori),
          tarih: item.tarih || "",
          ozet: item.ozet || "",
          ...(onceki?.resim ? { resim: onceki.resim } : {}),
          gorsel: gorselDegeri,
          gorselAlt: item.gorselAlt || "",
          ekGorseller: yeniEk,
        };
      });

      props.onChange(
        PatchEvent.from([
          set(d.sayfaBasligi || "Galeri", ["sayfaBasligi"]),
          set(d.etiket || "Araç ve Saha Arşivi", ["etiket"]),
          set(d.geriButonMetni || "Ana Sayfa", ["geriButonMetni"]),
          set(d.geriButonHref || "/", ["geriButonHref"]),
          set(varsayilanGorsel, ["varsayilanGorsel"]),
          set(birlesikOgeler, ["ogeler"]),
        ])
      );

      setOnizleme(JSON.stringify(d, null, 2));
      setDurum("ok");
      setMesaj("sanity/data/galeri/galeri.json okundu ve forma aktarıldı.");
    } catch {
      setDurum("err");
      setMesaj("JSON okunurken hata oluştu.");
    }
  };

  const handleJsonKaydet = async () => {
    setDurum("saving");
    setMesaj("");
    try {
      const varsayilanGorsel =
        (doc?.varsayilanGorsel ?? "").trim() || VARSAYILAN_GORSEL;
      const hamOgeler = Array.isArray(doc?.ogeler) ? doc.ogeler : [];
      const hazirOgeler: JsonGaleriOgesi[] = [];
      const kullanilanIdler = new Set<string>();

      for (let i = 0; i < hamOgeler.length; i++) {
        const item = hamOgeler[i];
        const aracAdi = (item?.aracAdi ?? "").trim() || `Araç ${i + 1}`;
        const kategori = guvenliKategori(item?.kategori);
        const tarih =
          (item?.tarih ?? "").trim() || new Date().toISOString().slice(0, 10);
        const ozet = (item?.ozet ?? "").trim();
        const id = otomatikIdOlustur(item, i, kullanilanIdler);

        const gorsel = await gorselCoz(
          item?.resim,
          item?.gorsel,
          varsayilanGorsel
        );
        const gorselAlt =
          (item?.gorselAlt ?? "").trim() ||
          (item?.resim?.alt ?? "").trim() ||
          aracAdi;

        const hamEk = Array.isArray(item?.ekGorseller) ? item.ekGorseller : [];
        const ekGorseller: JsonEkGorsel[] = [];

        for (let eIdx = 0; eIdx < hamEk.length; eIdx++) {
          const egItem = hamEk[eIdx];
          const url = await gorselCoz(
            egItem?.resim,
            egItem?.url,
            varsayilanGorsel
          );
          if (!url || url.toLowerCase() === "none") continue;
          const alt =
            (egItem?.alt ?? "").trim() ||
            (egItem?.resim?.alt ?? "").trim() ||
            `${aracAdi} - Ek ${eIdx + 1}`;
          ekGorseller.push({ url, alt });
        }

        hazirOgeler.push({
          id,
          aracAdi,
          kategori,
          tarih,
          ozet,
          gorsel,
          gorselAlt,
          ekGorseller,
        });
      }

      const payload: JsonSayfaVerisi = {
        sayfaBasligi: (doc?.sayfaBasligi ?? "").trim() || "Galeri",
        etiket: (doc?.etiket ?? "").trim() || "Araç ve Saha Arşivi",
        geriButonMetni: (doc?.geriButonMetni ?? "").trim() || "Ana Sayfa",
        geriButonHref: (doc?.geriButonHref ?? "").trim() || "/",
        varsayilanGorsel,
        ogeler: hazirOgeler,
      };

      const res = await fetch("/api/galeri-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: JsonSayfaVerisi;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON yazılamadı.");
      }

      setOnizleme(JSON.stringify(json.data, null, 2));
      setDurum("ok");
      setMesaj("sanity/data/galeri/galeri.json güncellendi.");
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
        durum === "reading" ? "Okunuyor..." : "galeri.json Oku"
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
        durum === "saving" ? "Kaydediliyor..." : "galeri.json'a Kaydet"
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

export const galeriPageSettings = defineType({
  name: "galeriPageSettings",
  title: "Galeri Sayfası",
  type: "document",
  fields: [
    defineField({
      name: "sayfaBasligi",
      title: "Sayfa Başlığı",
      type: "string",
      initialValue: "Galeri",
      description: "/galeri sayfasının en üstünde görünen ana başlık.",
      placeholder: "Galeri",
    }),
    defineField({
      name: "etiket",
      title: "Üst Etiket",
      type: "string",
      initialValue: "Araç ve Saha Arşivi",
      description:
        "Sayfa başlığının hemen üstünde yer alan küçük kategori etiketi.",
      placeholder: "Araç ve Saha Arşivi",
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
        "Görsel yüklenmediğinde veya bağlantı bulunamadığında kullanılacak yedek görsel yolu.",
      placeholder: "/images/none_img.jpg",
    }),
    defineField({
      name: "ogeler",
      title: "Galeri Görselleri",
      type: "array",
      description:
        "Her öğe /galeri sayfasında yatay kart olarak görünür; sol üstte tarih, hover'da sol altta araç adı ve sağ altta kategori yer alır.",
      initialValue: [],
      of: [
        defineArrayMember({
          type: "object",
          name: "galeriOgesi",
          title: "Galeri Öğesi",
          initialValue: () => ({
            id: otomatikIdOlustur(undefined, 0),
            kategori: KATEGORILER[0],
            tarih: new Date().toISOString().slice(0, 10),
          }),
          fields: [
            defineField({
              name: "id",
              title: "ID",
              type: "string",
              hidden: true,
              readOnly: true,
            }),
            defineField({
              name: "aracAdi",
              title: "Araç Adı",
              type: "string",
              description:
                "Kartın üzerine gelindiğinde sol altta ve önizleme penceresinde görünen araç adı.",
              placeholder: "Örn: YÖRÜ-K İDA",
            }),
            defineField({
              name: "kategori",
              title: "Kategori",
              type: "string",
              initialValue: KATEGORILER[0],
              description:
                "Kartın üzerine gelindiğinde sağ altta ve önizleme penceresinde görünen kategori.",
              options: {
                list: [...KATEGORILER],
              },
            }),
            defineField({
              name: "tarih",
              title: "Tarih (YYYY-AA-GG)",
              type: "string",
              description:
                "Kartın sol üstünde ve önizleme penceresinde gösterilen tarih.",
              placeholder: "2026-12-28",
            }),
            defineField({
              name: "ozet",
              title: "Özet Metin",
              type: "text",
              rows: 3,
              description:
                "Karta tıklandığında açılan önizleme penceresinde gösterilen açıklama/özet metni.",
              placeholder: "Araç veya çekim hakkında kısa özet bilgi...",
            }),
            defineField({
              name: "resim",
              title: "Ana Görsel Yükle",
              type: "image",
              options: {
                hotspot: true,
              },
              description:
                "Bilgisayardan ana görsel yükleyin. Yüklenmezse varsayılan görsel kullanılır.",
            }),
            defineField({
              name: "gorselAlt",
              title: "Ana Görsel Alt Metni (alt)",
              type: "string",
              description: "Ana görsel için alt metin.",
              placeholder: "Örn: İDA aracının saha test görüntüsü",
            }),
            defineField({
              name: "ekGorseller",
              title: "Ek Görseller",
              type: "array",
              description:
                "Önizleme penceresinde görselin altında küçük kutucuklar olarak listelenecek ek görseller.",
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
                      description: "Bu ek görsele ait alt metin.",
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
          ],
          preview: {
            select: {
              title: "aracAdi",
              subtitle: "kategori",
              media: "resim",
            },
            prepare({ title, subtitle, media }) {
              return {
                title: title || "İsimsiz Araç",
                subtitle: subtitle || KATEGORILER[0],
                media,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "syncJson",
      title: "JSON Dosyası Senkronizasyonu",
      type: "string",
      readOnly: true,
      description:
        "Formdaki öğeleri ve yüklenen görselleri galeri.json dosyasına kaydedin veya mevcut JSON'u okuyun.",
      components: {
        input: GaleriJsonSenkronInput,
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
        title: title || "Galeri Sayfası",
        subtitle: subtitle || "galeri.json Yönetimi",
      };
    },
  },
});