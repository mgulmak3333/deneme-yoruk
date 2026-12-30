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

export interface SponsorCardJsonItem {
  id: string;
  gorsel: string;
  gorselAlt: string;
  href: string;
  aktif: boolean;
}

export interface SponsorCardJsonData {
  baslik: string;
  kartlar: SponsorCardJsonItem[];
}

interface SponsorCardFormItem {
  _key?: string;
  id?: string;
  resim?: SanityImageValue;
  gorsel?: string;
  gorselAlt?: string;
  href?: string;
  aktif?: boolean;
}

interface SponsorCardFormRoot {
  baslik?: string;
  kartlar?: SponsorCardFormItem[];
}

const VARSAYILAN_SPONSOR_GORSEL = "/images/sponsor logo/sponsor1.png";

function otomatikKartIdOlustur(
  kart: SponsorCardFormItem | undefined,
  index: number,
  kullanilanIdler?: Set<string>
): string {
  const mevcutId = (kart?.id ?? "").trim();
  if (mevcutId) {
    return mevcutId;
  }

  let aday = `sponsor-${index + 1}`;
  if (kullanilanIdler) {
    let sayac = 2;
    while (kullanilanIdler.has(aday)) {
      aday = `sponsor-${index + 1}-${sayac}`;
      sayac += 1;
    }
    kullanilanIdler.add(aday);
  }

  return aday;
}

function OtomatikSponsorIdInput(props: StringInputProps) {
  const path = props.path;
  const kartIndex =
    Array.isArray(path) && path[0] === "kartlar" && typeof path[1] === "number"
      ? path[1]
      : 0;

  const handleUret = () => {
    const kisaEk = Math.random().toString(36).slice(2, 6);
    const yeniId = `sponsor-${kartIndex + 1}-${kisaEk}`;
    props.onChange(PatchEvent.from([set(yeniId)]));
  };

  return React.createElement(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: "0.45rem" } },
    React.createElement("input", {
      type: "text",
      value: props.value ?? "",
      placeholder: "Otomatik oluşturulur",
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
      "Yeni ID Üret"
    )
  );
}

function SponsorJsonFormaYukleInput(props: StringInputProps) {
  const doc = useFormValue([]) as SponsorCardFormRoot | undefined;
  const [durum, setDurum] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [mesaj, setMesaj] = useState("");

  const handleFormaYukle = async () => {
    setDurum("loading");
    setMesaj("");
    try {
      const res = await fetch("/api/sponsor-card-route", {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: SponsorCardJsonData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON okunamadı.");
      }

      const d = json.data;
      const mevcut = Array.isArray(doc?.kartlar) ? doc.kartlar : [];
      const gelen = Array.isArray(d.kartlar) ? d.kartlar : [];
      const kullanilanIdler = new Set<string>();

      const birlesik: SponsorCardFormItem[] = gelen.map((k, idx) => {
        const onceki = mevcut.find((m) => m?.id === k.id);
        const gorselTemiz = (k.gorsel ?? "").trim();
        const cozulmusId = otomatikKartIdOlustur(
          { id: k.id },
          idx,
          kullanilanIdler
        );

        return {
          _key: onceki?._key || `sponsor-${idx}-${Date.now()}`,
          id: cozulmusId,
          ...(onceki?.resim ? { resim: onceki.resim } : {}),
          gorsel: gorselTemiz || VARSAYILAN_SPONSOR_GORSEL,
          gorselAlt: k.gorselAlt || `Sponsor ${idx + 1} Logosu`,
          href: typeof k.href === "string" ? k.href.trim() : "",
          aktif: typeof k.aktif === "boolean" ? k.aktif : true,
        };
      });

      props.onChange(
        PatchEvent.from([
          set(d.baslik || "Sponsor Kartları", ["baslik"]),
          set(birlesik, ["kartlar"]),
        ])
      );

      setDurum("ok");
      setMesaj("sponsor-card.json kayıtları forma yüklendi.");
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

function SponsorJsonSenkronInput(_props: StringInputProps) {
  const doc = useFormValue([]) as SponsorCardFormRoot | undefined;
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
          // Asset çözülemezse yedek görsele düşer
        }
      }

      const temiz = (mevcutUrl ?? "").trim();
      if (temiz) return temiz;
      return `/images/sponsor logo/sponsor${(index % 8) + 1}.png`;
    },
    [client]
  );

  const handleJsonOku = async () => {
    setDurum("reading");
    setMesaj("");
    try {
      const res = await fetch("/api/sponsor-card-route", {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: SponsorCardJsonData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON okunamadı.");
      }
      setOnizleme(JSON.stringify(json.data, null, 2));
      setDurum("ok");
      setMesaj("sanity/data/sponsor-card/sponsor-card.json okundu.");
    } catch {
      setDurum("err");
      setMesaj("JSON okunurken hata oluştu.");
    }
  };

  const handleJsonKaydet = async () => {
    setDurum("saving");
    setMesaj("");
    try {
      const hamKartlar = Array.isArray(doc?.kartlar) ? doc.kartlar : [];
      const hazirKartlar: SponsorCardJsonItem[] = [];
      const kullanilanIdler = new Set<string>();

      for (let i = 0; i < hamKartlar.length; i++) {
        const k = hamKartlar[i];
        const id = otomatikKartIdOlustur(k, i, kullanilanIdler);
        const gorsel = await gorselCoz(k?.resim, k?.gorsel, i);
        const gorselAlt =
          (k?.gorselAlt ?? "").trim() ||
          (k?.resim?.alt ?? "").trim() ||
          `Sponsor ${i + 1} Logosu`;
        const href = (k?.href ?? "").trim();
        const aktif = typeof k?.aktif === "boolean" ? k.aktif : true;

        hazirKartlar.push({
          id,
          gorsel,
          gorselAlt,
          href,
          aktif,
        });
      }

      const payload: SponsorCardJsonData = {
        baslik: (doc?.baslik ?? "").trim() || "Sponsor Kartları",
        kartlar: hazirKartlar,
      };

      const res = await fetch("/api/sponsor-card-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: SponsorCardJsonData;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        throw new Error(json.error || "JSON yazılamadı.");
      }

      setOnizleme(JSON.stringify(json.data, null, 2));
      setDurum("ok");
      setMesaj("sanity/data/sponsor-card/sponsor-card.json güncellendi.");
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

export const sponsorCardSettings = defineType({
  name: "sponsorCardSettings",
  title: "Sponsor Kartları Yönetimi",
  type: "document",
  fields: [
    defineField({
      name: "baslik",
      title: "Yapılandırma Başlığı",
      type: "string",
      initialValue: "Sponsor Kartları",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "kartlar",
      title: "Sponsor Kartları",
      type: "array",
      initialValue: [],
      of: [
        defineArrayMember({
          type: "object",
          name: "sponsorKarti",
          title: "Sponsor Kartı",
          fields: [
            defineField({
              name: "id",
              title: "Kart ID (Otomatik)",
              type: "string",
              description:
                "Boş bırakılırsa otomatik oluşturulur; isterseniz butondan yenileyebilirsiniz.",
              components: {
                input: OtomatikSponsorIdInput,
              },
            }),
            defineField({
              name: "resim",
              title: "Sponsor Logosu Yükle",
              type: "image",
              options: {
                hotspot: true,
              },
              description: "Bilgisayardan sponsor logosu yükleyin.",
            }),
            defineField({
              name: "gorselAlt",
              title: "Görsel Alt Metni",
              type: "string",
            }),
            defineField({
              name: "href",
              title: "Sponsor Web Sitesi (URL)",
              type: "url",
              description:
                "Kart tıklandığında gidilecek site adresi (ör. https://ornek.com veya /iletisim).",
              validation: (Rule) =>
                Rule.uri({
                  scheme: ["http", "https"],
                  allowRelative: true,
                }),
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
              title: "id",
              subtitle: "href",
              media: "resim",
            },
            prepare({ title, subtitle, media }) {
              return {
                title: title || "Sponsor Logosu",
                subtitle: subtitle || "Bağlantı tanımlanmadı",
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
        input: SponsorJsonFormaYukleInput,
      },
    }),
    defineField({
      name: "syncJson",
      title: "JSON Dosyası Senkronizasyonu",
      type: "string",
      readOnly: true,
      components: {
        input: SponsorJsonSenkronInput,
      },
    }),
  ],
});