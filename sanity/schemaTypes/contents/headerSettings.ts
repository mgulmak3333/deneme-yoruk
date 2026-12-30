import React, { useState } from "react";
import {
  defineField,
  defineType,
  useFormValue,
  type StringInputProps,
} from "sanity";

export type HeaderNavConfig = {
  subTeamsLabel?: string;
  subTeamsHref?: string;
  aboutLabel?: string;
  aboutHref?: string;
  announcementsLabel?: string;
  announcementsHref?: string;
  sponsorsLabel?: string;
  sponsorsHref?: string;
  contactLabel?: string;
  contactHref?: string;
};

function HeaderJsonSyncInput(_props: StringInputProps) {
  const customizeTexts = useFormValue(["customizeTexts"]) as
    | HeaderNavConfig
    | undefined;

  const [status, setStatus] = useState<
    "idle" | "loading" | "saving" | "done" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [jsonPreview, setJsonPreview] = useState("");

  const buildPayload = (): Required<HeaderNavConfig> => ({
    subTeamsLabel: customizeTexts?.subTeamsLabel ?? "Duyurular",
    subTeamsHref: customizeTexts?.subTeamsHref ?? "/#duyurular",
    aboutLabel: customizeTexts?.aboutLabel ?? "Takımlar",
    aboutHref: customizeTexts?.aboutHref ?? "/#takimlar",
    announcementsLabel: customizeTexts?.announcementsLabel ?? "Hakkımızda",
    announcementsHref: customizeTexts?.announcementsHref ?? "/#hakkimizda",
    sponsorsLabel: customizeTexts?.sponsorsLabel ?? "Sponsorlar",
    sponsorsHref: customizeTexts?.sponsorsHref ?? "/#sponsorlar",
    contactLabel: customizeTexts?.contactLabel ?? "Sosyal Medya",
    contactHref: customizeTexts?.contactHref ?? "/#sosyal_medya",
  });

  const handleReadJson = async () => {
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/header-route", { cache: "no-store" });
      const result = (await res.json()) as {
        ok?: boolean;
        data?: HeaderNavConfig;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON okunamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/header/header.json okundu.");
    } catch {
      setStatus("error");
      setMessage("JSON okunurken hata oluştu.");
    }
  };

  const handleWriteJson = async () => {
    setStatus("saving");
    setMessage("");

    try {
      const payload = buildPayload();

      const res = await fetch("/api/header-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await res.json()) as {
        ok?: boolean;
        data?: HeaderNavConfig;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON yazılamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/header/header.json güncellendi.");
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
        status === "loading" ? "Okunuyor..." : "header.json Oku"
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
        status === "saving" ? "Kaydediliyor..." : "header.json'a Kaydet"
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

export const headerSettings = defineType({
  name: "headerSettings",
  title: "Başlık Bölüm (Header)",
  type: "document",
  groups: [
    {
      name: "customText",
      title: "Yazıları ve Yolları Özelleştir",
      default: true,
    },
  ],
  fields: [
    defineField({
      name: "customizeTexts",
      title: "Menü Yazıları ve Yönlendirmeler",
      type: "object",
      group: "customText",
      description:
        "Menü ve buton metinlerini ve tıklandıklarında gidecek yolları (ör. /#duyurular veya /duyurular) buradan düzenleyip header.json dosyasına kaydedebilirsiniz.",
      fields: [
        defineField({
          name: "subTeamsLabel",
          title: "1. Menü Yazısı (subTeamsLabel)",
          type: "string",
          initialValue: "Duyurular",
        }),
        defineField({
          name: "subTeamsHref",
          title: "1. Menü Yolu",
          type: "string",
          initialValue: "/#duyurular",
        }),
        defineField({
          name: "aboutLabel",
          title: "2. Menü Yazısı (aboutLabel)",
          type: "string",
          initialValue: "Takımlar",
        }),
        defineField({
          name: "aboutHref",
          title: "2. Menü Yolu",
          type: "string",
          initialValue: "/#takimlar",
        }),
        defineField({
          name: "announcementsLabel",
          title: "3. Menü Yazısı (announcementsLabel)",
          type: "string",
          initialValue: "Hakkımızda",
        }),
        defineField({
          name: "announcementsHref",
          title: "3. Menü Yolu",
          type: "string",
          initialValue: "/#hakkimizda",
        }),
        defineField({
          name: "sponsorsLabel",
          title: "4. Menü Yazısı (sponsorsLabel)",
          type: "string",
          initialValue: "Sponsorlar",
        }),
        defineField({
          name: "sponsorsHref",
          title: "4. Menü Yolu",
          type: "string",
          initialValue: "/#sponsorlar",
        }),
        defineField({
          name: "contactLabel",
          title: "Sağ Buton Yazısı (contactLabel)",
          type: "string",
          initialValue: "Sosyal Medya",
        }),
        defineField({
          name: "contactHref",
          title: "Sağ Buton Yolu",
          type: "string",
          initialValue: "/#sosyal_medya",
        }),
        defineField({
          name: "syncJson",
          title: "JSON Dosyası",
          type: "string",
          readOnly: true,
          components: {
            input: HeaderJsonSyncInput,
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      contactLabel: "customizeTexts.contactLabel",
    },
    prepare({ contactLabel }) {
      return {
        title: "Header Ayarları",
        subtitle: contactLabel
          ? `Yazılar ve Yollar (${contactLabel})`
          : "Yazılar ve Yollar",
      };
    },
  },
});