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

interface SanityAssetRef {
  _ref?: string;
}

interface SanityImageValue {
  asset?: SanityAssetRef;
  alt?: string;
}

export interface TakimLogoJsonItem {
  id: string;
  takimKodu: string;
  takimAdi: string;
  altAciklama: string;
  logo: string;
  logoAlt: string;
  aktif: boolean;
}

export interface TakimlarLogoJsonData {
  baslik: string;
  logolar: TakimLogoJsonItem[];
}

interface TakimLogoFormItem {
  _key?: string;
  id?: string;
  takimKodu?: string;
  takimAdi?: string;
  altAciklama?: string;
  resim?: SanityImageValue;
  logo?: string;
  logoAlt?: string;
  aktif?: boolean;
}

interface TakimlarLogoFormRoot {
  baslik?: string;
  logolar?: TakimLogoFormItem[];
}

const SABIT_TAKIM_LOGOLAR: TakimLogoJsonItem[] = [
  {
    id: "takim-logo-ida",
    takimKodu: "01",
    takimAdi: "İDA",
    altAciklama: "İnsansız Deniz Aracı",
    logo: "/images/takimlar_logo/ida.png",
    logoAlt: "İDA Alt Takımı Logosu",
    aktif: true,
  },
  {
    id: "takim-logo-ika",
    takimKodu: "02",
    takimAdi: "İKA",
    altAciklama: "İnsansız Kara Aracı",
    logo: "/images/takimlar_logo/ika.png",
    logoAlt: "İKA Alt Takımı Logosu",
    aktif: true,
  },
  {
    id: "takim-logo-iha",
    takimKodu: "03",
    takimAdi: "İHA",
    altAciklama: "İnsansız Hava Aracı",
    logo: "/images/takimlar_logo/iha.png",
    logoAlt: "İHA Alt Takımı Logosu",
    aktif: true,
  },
  {
    id: "takim-logo-roket",
    takimKodu: "04",
    takimAdi: "Roket",
    altAciklama: "Yüksek İrtifa Sistemleri",
    logo: "/images/takimlar_logo/roket.png",
    logoAlt: "Roket Alt Takımı Logosu",
    aktif: true,
  },
  {
    id: "takim-logo-robot",
    takimKodu: "05",
    takimAdi: "Robot",
    altAciklama: "Otonom Robotik Sistemler",
    logo: "/images/takimlar_logo/robot.png",
    logoAlt: "Robot Alt Takımı Logosu",
    aktif: true,
  },
];

function varsayilanFormLogolariOlustur(): TakimLogoFormItem[] {
  return SABIT_TAKIM_LOGOLAR.map((item, idx) => ({
    _key: `takim-slot-${idx + 1}`,
    id: item.id,
    takimKodu: item.takimKodu,
    takimAdi: item.takimAdi,
    altAciklama: item.altAciklama,
    logo: item.logo,
    logoAlt: item.logoAlt,
    aktif: item.aktif,
  }));
}

function otomatikLogoIdOlustur(
  item: TakimLogoFormItem | undefined,
  index: number
): string {
  const mevcutId = (item?.id ?? "").trim();
  if (mevcutId) {
    return mevcutId;
  }
  return SABIT_TAKIM_LOGOLAR[index]?.id ?? `takim-logo-${index + 1}`;
}

function OtomatikTakimLogoIdInput(props: StringInputProps) {
  const path = props.path;
  const logoIndex =
    Array.isArray(path) && path[0] === "logolar" && typeof path[1] === "number"
      ? path[1]
      : 0;

  const handleUret = () => {
    const varsayilan =
      SABIT_TAKIM_LOGOLAR[logoIndex]?.id ?? `takim-logo-${logoIndex + 1}`;
    const kisaEk = Math.random().toString(36).slice(2, 6);
    props.onChange(PatchEvent.from([set(`${varsayilan}-${kisaEk}`)]));
  };

  return React.createElement(
    "div",
    { style: { display: "flex", gap: "0.5rem", alignItems: "center" } },
    React.createElement("input", {
      type: "text",
      readOnly: true,
      value: props.value ?? SABIT_TAKIM_LOGOLAR[logoIndex]?.id ?? "",
      style: {
        flex: 1,
        padding: "0.5rem 0.65rem",
        borderRadius: "0.35rem",
        border: "1px solid rgba(255,255,255,0.16)",
        backgroundColor: "#14171f",
        color: "#d1d5db",
        fontSize: "0.85rem",
      },
    }),
    React.createElement(
      "button",
      {
        type: "button",
        onClick: handleUret,
        style: {
          padding: "0.42rem 0.7rem",
          borderRadius: "0.35rem",
          border: "1px solid rgba(255,255,255,0.16)",
          backgroundColor: "#1f2430",
          color: "#e5e7eb",
          fontSize: "0.75rem",
          fontWeight: 600,
          cursor: "pointer",
        },
      },
      "ID Yenile"
    )
  );
}

function TakimLogoFormaYukleInput(props: StringInputProps) {
  const doc = useFormValue([]) as TakimlarLogoFormRoot | undefined;
  const [durum, setDurum] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [mesaj, setMesaj] = useState("");

  const handleFormaYukle = async () => {
    setDurum("loading");
    setMesaj("");
    try {
      const res = await fetch("/api/takim-logolar-route", {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: TakimlarLogoJsonData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON okunamadı.");
      }

      const d = json.data;
      const mevcut = Array.isArray(doc?.logolar) ? doc.logolar : [];
      const gelen = Array.isArray(d.logolar) ? d.logolar : [];

      const birlesik: TakimLogoFormItem[] = SABIT_TAKIM_LOGOLAR.map(
        (sabit, idx) => {
          const jsonKayit =
            gelen.find(
              (g) =>
                g?.id === sabit.id ||
                (g?.takimAdi &&
                  g.takimAdi.trim().toLowerCase() ===
                    sabit.takimAdi.toLowerCase()) ||
                (g?.takimKodu && g.takimKodu.trim() === sabit.takimKodu)
            ) ?? gelen[idx];

          const onceki =
            mevcut.find(
              (m) =>
                m?.id === (jsonKayit?.id ?? sabit.id) ||
                (m?.takimAdi &&
                  m.takimAdi.trim().toLowerCase() ===
                    sabit.takimAdi.toLowerCase())
            ) ?? mevcut[idx];

          const takimAdi =
            (jsonKayit?.takimAdi ?? "").trim() || sabit.takimAdi;
          const takimKodu =
            (jsonKayit?.takimKodu ?? "").trim() || sabit.takimKodu;
          const altAciklama =
            typeof jsonKayit?.altAciklama === "string"
              ? jsonKayit.altAciklama
              : sabit.altAciklama;
          const logo = (jsonKayit?.logo ?? "").trim() || sabit.logo;

          return {
            _key: onceki?._key || `takim-slot-${idx + 1}`,
            id: otomatikLogoIdOlustur(
              { id: jsonKayit?.id || sabit.id },
              idx
            ),
            takimKodu,
            takimAdi,
            altAciklama,
            ...(onceki?.resim ? { resim: onceki.resim } : {}),
            logo,
            logoAlt:
              (jsonKayit?.logoAlt ?? "").trim() ||
              `${takimAdi} Alt Takımı Logosu`,
            aktif:
              typeof jsonKayit?.aktif === "boolean"
                ? jsonKayit.aktif
                : sabit.aktif,
          };
        }
      );

      props.onChange(
        PatchEvent.from([
          set(d.baslik || "Alt Takım Logoları", ["baslik"]),
          set(birlesik, ["logolar"]),
        ])
      );

      setDurum("ok");
      setMesaj("takimlar_logo.json kayıtları forma yüklendi.");
    } catch {
      setDurum("err");
      setMesaj("JSON kayıtları forma yüklenirken hata oluştu.");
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
          padding: "0.45rem 0.85rem",
          borderRadius: "0.4rem",
          border: "1px solid rgba(255,255,255,0.16)",
          backgroundColor: "#1f2430",
          color: "#f9fafb",
          fontWeight: 600,
          cursor: durum === "loading" ? "not-allowed" : "pointer",
        },
      },
      durum === "loading" ? "Yükleniyor..." : "JSON'u Oku (Forma Yükle)"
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

function TakimLogoSenkronInput(_props: StringInputProps) {
  const doc = useFormValue([]) as TakimlarLogoFormRoot | undefined;
  const client = useClient({ apiVersion: "2024-01-01" });

  const [durum, setDurum] = useState<
    "idle" | "reading" | "saving" | "ok" | "err"
  >("idle");
  const [mesaj, setMesaj] = useState("");
  const [onizleme, setOnizleme] = useState("");

  const logoCoz = useCallback(
    async (
      resimObj: SanityImageValue | undefined,
      mevcutLogo: string | undefined,
      index: number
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
          // Asset çözülemezse mevcut/varsayılan logoya düşer
        }
      }

      const temiz = (mevcutLogo ?? "").trim();
      if (temiz) return temiz;
      return SABIT_TAKIM_LOGOLAR[index]?.logo ?? "/images/takimlar_logo/ida.png";
    },
    [client]
  );

  const handleJsonOku = async () => {
    setDurum("reading");
    setMesaj("");
    try {
      const res = await fetch("/api/takim-logolar-route", {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: TakimlarLogoJsonData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON okunamadı.");
      }
      setOnizleme(JSON.stringify(json.data, null, 2));
      setDurum("ok");
      setMesaj("sanity/data/takimlar_logo/takimlar_logo.json okundu.");
    } catch {
      setDurum("err");
      setMesaj("JSON okunurken hata oluştu.");
    }
  };

  const handleJsonKaydet = async () => {
    setDurum("saving");
    setMesaj("");
    try {
      const hamLogolar = Array.isArray(doc?.logolar) ? doc.logolar : [];
      const hazirLogolar: TakimLogoJsonItem[] = [];

      for (let i = 0; i < SABIT_TAKIM_LOGOLAR.length; i++) {
        const sabit = SABIT_TAKIM_LOGOLAR[i];
        const item = hamLogolar[i];
        const takimAdi = (item?.takimAdi ?? "").trim() || sabit.takimAdi;
        const takimKodu = (item?.takimKodu ?? "").trim() || sabit.takimKodu;
        const altAciklama =
          typeof item?.altAciklama === "string"
            ? item.altAciklama.trim()
            : sabit.altAciklama;
        const id = otomatikLogoIdOlustur(item, i);
        const logo = await logoCoz(item?.resim, item?.logo, i);
        const logoAlt =
          (item?.logoAlt ?? "").trim() ||
          (item?.resim?.alt ?? "").trim() ||
          `${takimAdi} Alt Takımı Logosu`;
        const aktif =
          typeof item?.aktif === "boolean" ? item.aktif : sabit.aktif;

        hazirLogolar.push({
          id,
          takimKodu,
          takimAdi,
          altAciklama,
          logo,
          logoAlt,
          aktif,
        });
      }

      const payload: TakimlarLogoJsonData = {
        baslik: (doc?.baslik ?? "").trim() || "Alt Takım Logoları",
        logolar: hazirLogolar,
      };

      const res = await fetch("/api/takim-logolar-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: TakimlarLogoJsonData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON yazılamadı.");
      }

      setOnizleme(JSON.stringify(json.data, null, 2));
      setDurum("ok");
      setMesaj("sanity/data/takimlar_logo/takimlar_logo.json güncellendi.");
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
        durum === "reading" ? "Okunuyor..." : "JSON Oku"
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
        durum === "saving" ? "Kaydediliyor..." : "JSON Kaydet"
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

export const takimlarLogoSettings = defineType({
  name: "takimlarLogoSettings",
  title: "Alt Takım Logoları Yönetimi",
  type: "document",
  fields: [
    defineField({
      name: "baslik",
      title: "Yapılandırma Başlığı",
      type: "string",
      initialValue: "Alt Takım Logoları",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "logolar",
      title: "Alt Takım Logoları (Sabit 5 Takım)",
      type: "array",
      initialValue: varsayilanFormLogolariOlustur,
      validation: (Rule) => Rule.length(SABIT_TAKIM_LOGOLAR.length),
      of: [
        defineArrayMember({
          type: "object",
          name: "takimLogoKarti",
          title: "Alt Takım Logosu",
          fields: [
            defineField({
              name: "id",
              title: "Logo ID",
              type: "string",
              components: {
                input: OtomatikTakimLogoIdInput,
              },
            }),
            defineField({
              name: "takimKodu",
              title: "Takım Kodu",
              type: "string",
              readOnly: true,
            }),
            defineField({
              name: "takimAdi",
              title: "Alt Takım",
              type: "string",
              readOnly: true,
            }),
            defineField({
              name: "altAciklama",
              title: "Alt Açıklama",
              type: "string",
              description: "Karttaki takım başlığının altında görünen kısa açıklama.",
            }),
            defineField({
              name: "resim",
              title: "Logo Yükle (Sanity CDN)",
              type: "image",
              options: {
                hotspot: true,
              },
              description:
                "Yeni logo yükleyin; JSON Kaydet butonuna bastığınızda Sanity CDN URL'si JSON dosyasına yazılır.",
            }),
            defineField({
              name: "logoAlt",
              title: "Logo Alt Metni",
              type: "string",
            }),
            defineField({
              name: "aktif",
              title: "Aktif",
              type: "boolean",
              initialValue: true,
            }),
          ],
          preview: {
            select: {
              title: "takimAdi",
              subtitle: "altAciklama",
              media: "resim",
            },
            prepare({ title, subtitle, media }) {
              return {
                title: title || "Alt Takım",
                subtitle: subtitle || "Alt açıklama girilmedi",
                media,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "formdanYukle",
      title: "JSON'dan Forma Yükle",
      type: "string",
      readOnly: true,
      components: {
        input: TakimLogoFormaYukleInput,
      },
    }),
    defineField({
      name: "syncJson",
      title: "JSON Dosyası Senkronizasyonu",
      type: "string",
      readOnly: true,
      components: {
        input: TakimLogoSenkronInput,
      },
    }),
  ],
});