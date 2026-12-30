import React, { useState } from "react";
import {
  defineArrayMember,
  defineField,
  defineType,
  useFormValue,
  type StringInputProps,
} from "sanity";

export type DuyuruOzetFormValue = {
  kod?: string;
  etiket?: string;
  baslik?: string;
  detay?: string;
};

export type DuyurularSettingsFormValue = {
  eyebrow?: string;
  headingPrefix?: string;
  headingAccent?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  announcements?: DuyuruOzetFormValue[];
};

type DuyurularDocValue = {
  customizeDuyurular?: DuyurularSettingsFormValue;
};

const DEFAULT_ANNOUNCEMENTS: Required<DuyuruOzetFormValue>[] = [
  {
    kod: "01",
    etiket: "ÜYELİK",
    baslik: "Yeni Dönem Takım Başvuruları",
    detay: "Mekanik, elektronik, yazılım ve tasarım birimleri için güncel süreç.",
  },
  {
    kod: "02",
    etiket: "ATÖLYE",
    baslik: "Haftalık Prototip ve Saha Çalışmaları",
    detay: "Laboratuvar oturumları ve test günleri duyuru sayfasında yayınlanır.",
  },
  {
    kod: "03",
    etiket: "TAKVİM",
    baslik: "Yarışma ve Etkinlik Bilgilendirmeleri",
    detay: "Son tarihler, sunumlar ve ekip içi planlamalar tek akışta yer alır.",
  },
];

function DuyurularJsonSyncInput(_props: StringInputProps) {
  const docValue = useFormValue([]) as DuyurularDocValue | undefined;
  const customizeDuyurular = docValue?.customizeDuyurular;

  const [status, setStatus] = useState<
    "idle" | "loading" | "saving" | "done" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [jsonPreview, setJsonPreview] = useState("");

  const handleReadJson = async () => {
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/duyurular-route", { cache: "no-store" });
      const result = (await res.json()) as {
        ok?: boolean;
        data?: DuyurularSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON okunamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/duyurular_section/duyurular.json okundu.");
    } catch {
      setStatus("error");
      setMessage("JSON okunurken hata oluştu.");
    }
  };

  const handleWriteJson = async () => {
    setStatus("saving");
    setMessage("");

    try {
      const sourceItems =
        Array.isArray(customizeDuyurular?.announcements) &&
        customizeDuyurular.announcements.length > 0
          ? customizeDuyurular.announcements
          : DEFAULT_ANNOUNCEMENTS;

      const normalizedItems: Required<DuyuruOzetFormValue>[] = sourceItems.map(
        (item, index) => {
          const fallback =
            DEFAULT_ANNOUNCEMENTS[index] ?? DEFAULT_ANNOUNCEMENTS[0];
          return {
            kod: item?.kod ?? fallback.kod,
            etiket: item?.etiket ?? fallback.etiket,
            baslik: item?.baslik ?? fallback.baslik,
            detay: item?.detay ?? fallback.detay,
          };
        }
      );

      const payload: DuyurularSettingsFormValue = {
        eyebrow: customizeDuyurular?.eyebrow ?? "GÜNCEL DUYURULAR",
        headingPrefix: customizeDuyurular?.headingPrefix ?? "Takımdan",
        headingAccent: customizeDuyurular?.headingAccent ?? "son gelişmeler.",
        description:
          customizeDuyurular?.description ??
          "Yeni dönem başvuruları, atölye takvimleri ve saha süreçlerine dair tüm güncel paylaşımlar tek bir sayfada.",
        ctaLabel: customizeDuyurular?.ctaLabel ?? "Duyurular Sayfasına Git",
        ctaHref: customizeDuyurular?.ctaHref ?? "/duyurular",
        announcements: normalizedItems,
      };

      const res = await fetch("/api/duyurular-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await res.json()) as {
        ok?: boolean;
        data?: DuyurularSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON yazılamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/duyurular_section/duyurular.json güncellendi.");
    } catch {
      setStatus("error");
      setMessage("JSON yazılırken hata oluştu.");
    }
  };

  const isBusy = status === "loading" || status === "saving";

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
          onClick: handleReadJson,
          disabled: isBusy,
          style: {
            padding: "0.5rem 0.9rem",
            borderRadius: "0.45rem",
            border: "1px solid rgba(255,255,255,0.16)",
            backgroundColor: "#181b22",
            color: "#f3f4f6",
            fontWeight: 600,
            cursor: isBusy ? "not-allowed" : "pointer",
          },
        },
        status === "loading" ? "Okunuyor..." : "duyurular.json Oku"
      ),
      React.createElement(
        "button",
        {
          type: "button",
          onClick: handleWriteJson,
          disabled: isBusy,
          style: {
            padding: "0.5rem 0.9rem",
            borderRadius: "0.45rem",
            border: "1px solid rgba(255,255,255,0.16)",
            backgroundColor: "#2563eb",
            color: "#ffffff",
            fontWeight: 600,
            cursor: isBusy ? "not-allowed" : "pointer",
          },
        },
        status === "saving" ? "Kaydediliyor..." : "duyurular.json'a Kaydet"
      )
    ),
    message
      ? React.createElement(
          "span",
          {
            style: {
              fontSize: "0.8rem",
              color: status === "error" ? "#f87171" : "#4ade80",
            },
          },
          message
        )
      : null,
    jsonPreview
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
          jsonPreview
        )
      : null
  );
}

export const duyurularSettings = defineType({
  name: "duyurularSettings",
  title: "Duyurular Bölümü",
  type: "document",
  fields: [
    defineField({
      name: "customizeDuyurular",
      title: "Duyurular Metinlerini Özelleştir",
      type: "object",
      description:
        "Bölüm başlıklarını, butonu ve özet duyuru maddelerini düzenleyip duyurular.json dosyasına kaydedebilirsiniz.",
      fields: [
        defineField({
          name: "eyebrow",
          title: "Üst Etiket",
          type: "string",
          initialValue: "GÜNCEL DUYURULAR",
        }),
        defineField({
          name: "headingPrefix",
          title: "Ana Başlık (Ön Kısım)",
          type: "string",
          initialValue: "Takımdan",
        }),
        defineField({
          name: "headingAccent",
          title: "Ana Başlık (Vurgu Kısım)",
          type: "string",
          initialValue: "son gelişmeler.",
        }),
        defineField({
          name: "description",
          title: "Açıklama Metni",
          type: "text",
          rows: 3,
          initialValue:
            "Yeni dönem başvuruları, atölye takvimleri ve saha süreçlerine dair tüm güncel paylaşımlar tek bir sayfada.",
        }),
        defineField({
          name: "ctaLabel",
          title: "Buton Yazısı",
          type: "string",
          initialValue: "Duyurular Sayfasına Git",
        }),
        defineField({
          name: "ctaHref",
          title: "Buton Bağlantısı",
          type: "string",
          initialValue: "/duyurular",
        }),
        defineField({
          name: "announcements",
          title: "Duyuru Özetleri",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "duyuruOzetItem",
              title: "Duyuru Özeti",
              fields: [
                defineField({
                  name: "kod",
                  title: "Sıra Kodu",
                  type: "string",
                }),
                defineField({
                  name: "etiket",
                  title: "Etiket",
                  type: "string",
                }),
                defineField({
                  name: "baslik",
                  title: "Başlık",
                  type: "string",
                }),
                defineField({
                  name: "detay",
                  title: "Açıklama",
                  type: "text",
                  rows: 2,
                }),
              ],
              preview: {
                select: {
                  title: "baslik",
                  subtitle: "etiket",
                  kod: "kod",
                },
                prepare({ title, subtitle, kod }) {
                  return {
                    title: `${kod ? `${kod} · ` : ""}${title || "Duyuru Özeti"}`,
                    subtitle: subtitle || "",
                  };
                },
              },
            }),
          ],
          initialValue: DEFAULT_ANNOUNCEMENTS,
        }),
        defineField({
          name: "syncJson",
          title: "JSON Dosyası",
          type: "string",
          readOnly: true,
          components: {
            input: DuyurularJsonSyncInput,
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "customizeDuyurular.headingPrefix",
      subtitle: "customizeDuyurular.headingAccent",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Duyurular Bölümü",
        subtitle: subtitle || "duyurular.json Yönetimi",
      };
    },
  },
});