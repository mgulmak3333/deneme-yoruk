import React, { useState } from "react";
import {
  defineField,
  defineType,
  useFormValue,
  type StringInputProps,
} from "sanity";

export type SponsorlarSettingsFormValue = {
  headingPrefix?: string;
  headingAccent?: string;
  description?: string;
  countLabel?: string;
};

type SponsorlarDocValue = {
  customizeSponsorlar?: SponsorlarSettingsFormValue;
};

function SponsorlarJsonSyncInput(_props: StringInputProps) {
  const docValue = useFormValue([]) as SponsorlarDocValue | undefined;
  const customizeSponsorlar = docValue?.customizeSponsorlar;

  const [status, setStatus] = useState<
    "idle" | "loading" | "saving" | "done" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [jsonPreview, setJsonPreview] = useState("");

  const handleReadJson = async () => {
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/sponsorlar-route", { cache: "no-store" });
      const result = (await res.json()) as {
        ok?: boolean;
        data?: SponsorlarSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON okunamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/sponsorlar_section/sponsorlar.json okundu.");
    } catch {
      setStatus("error");
      setMessage("JSON okunurken hata oluştu.");
    }
  };

  const handleWriteJson = async () => {
    setStatus("saving");
    setMessage("");

    try {
      const payload: SponsorlarSettingsFormValue = {
        headingPrefix:
          customizeSponsorlar?.headingPrefix ?? "Üretimimize güç veren",
        headingAccent:
          customizeSponsorlar?.headingAccent ?? "destekçilerimiz.",
        description:
          customizeSponsorlar?.description ??
          "Atölye altyapımızı, prototip üretimlerimizi ve saha çalışmalarımızı destekleyen paydaş kurum ve markalar.",
        countLabel: customizeSponsorlar?.countLabel ?? "08 SPONSOR",
      };

      const res = await fetch("/api/sponsorlar-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await res.json()) as {
        ok?: boolean;
        data?: SponsorlarSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON yazılamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/sponsorlar_section/sponsorlar.json güncellendi.");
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
        status === "loading" ? "Okunuyor..." : "sponsorlar.json Oku"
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
        status === "saving" ? "Kaydediliyor..." : "sponsorlar.json'a Kaydet"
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

export const sponsorlarSettings = defineType({
  name: "sponsorlarSettings",
  title: "Sponsorlar Bölümü",
  type: "document",
  fields: [
    defineField({
      name: "customizeSponsorlar",
      title: "Sponsorlar Metinlerini Özelleştir",
      type: "object",
      description:
        "Başlıkları, açıklamayı ve alt sayaç metnini düzenleyip sponsorlar.json dosyasına kaydedebilirsiniz.",
      fields: [
        defineField({
          name: "headingPrefix",
          title: "Bölüm Başlığı (Ön Kısım)",
          type: "string",
          initialValue: "Üretimimize güç veren",
        }),
        defineField({
          name: "headingAccent",
          title: "Bölüm Başlığı (Vurgu Kısım)",
          type: "string",
          initialValue: "destekçilerimiz.",
        }),
        defineField({
          name: "description",
          title: "Bölüm Açıklaması",
          type: "text",
          rows: 3,
          initialValue:
            "Atölye altyapımızı, prototip üretimlerimizi ve saha çalışmalarımızı destekleyen paydaş kurum ve markalar.",
        }),
        defineField({
          name: "countLabel",
          title: "Alt Sayaç Metni",
          type: "string",
          initialValue: "08 SPONSOR",
        }),
        defineField({
          name: "syncJson",
          title: "JSON Dosyası",
          type: "string",
          readOnly: true,
          components: {
            input: SponsorlarJsonSyncInput,
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "customizeSponsorlar.headingPrefix",
      subtitle: "customizeSponsorlar.headingAccent",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Sponsorlar Bölümü",
        subtitle: subtitle || "sponsorlar.json Yönetimi",
      };
    },
  },
});