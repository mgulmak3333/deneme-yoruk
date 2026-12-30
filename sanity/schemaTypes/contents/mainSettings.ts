import React, { useState } from "react";
import {
  defineField,
  defineType,
  useFormValue,
  type StringInputProps,
} from "sanity";

export type MainSettingsFormValue = {
  eyebrow?: string;
  titleLine1?: string;
  titleAccent?: string;
  description?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  bottomLeftText?: string;
  bottomRightText?: string;
};

type MainDocValue = {
  customizeMain?: MainSettingsFormValue;
};

function MainJsonSyncInput(_props: StringInputProps) {
  const docValue = useFormValue([]) as MainDocValue | undefined;
  const customizeMain = docValue?.customizeMain;

  const [status, setStatus] = useState<
    "idle" | "loading" | "saving" | "done" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [jsonPreview, setJsonPreview] = useState("");

  const handleReadJson = async () => {
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/main-route", { cache: "no-store" });
      const result = (await res.json()) as {
        ok?: boolean;
        data?: MainSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON okunamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/main/main.json okundu.");
    } catch {
      setStatus("error");
      setMessage("JSON okunurken hata oluştu.");
    }
  };

  const handleWriteJson = async () => {
    setStatus("saving");
    setMessage("");

    try {
      const payload: MainSettingsFormValue = {
        eyebrow: customizeMain?.eyebrow ?? "YÖRÜK TEKNOLOJİ TAKIMI",
        titleLine1: customizeMain?.titleLine1 ?? "Fikirden gerçeğe,",
        titleAccent: customizeMain?.titleAccent ?? "gelecekten öteye.",
        description:
          customizeMain?.description ??
          "Farklı disiplinlerde mühendislik üretiyor, yenilikçi teknolojileri gerçeğe dönüştürüyoruz.",
        primaryCtaLabel: customizeMain?.primaryCtaLabel ?? "Bizi Tanıyın",
        primaryCtaHref: customizeMain?.primaryCtaHref ?? "#hakkimizda",
        secondaryCtaLabel:
          customizeMain?.secondaryCtaLabel ?? "Projelerimizi Keşfet",
        secondaryCtaHref: customizeMain?.secondaryCtaHref ?? "/projeler/ida",
        bottomLeftText:
          customizeMain?.bottomLeftText ?? "Deniz · Kara · Hava · Roket · Robot",
        bottomRightText:
          customizeMain?.bottomRightText ?? "Otonom & Mühendislik",
      };

      const res = await fetch("/api/main-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await res.json()) as {
        ok?: boolean;
        data?: MainSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON yazılamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/main/main.json güncellendi.");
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
        status === "loading" ? "Okunuyor..." : "main.json Oku"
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
        status === "saving" ? "Kaydediliyor..." : "main.json'a Kaydet"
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

export const mainSettings = defineType({
  name: "mainSettings",
  title: "Ana Bölüm (Main)",
  type: "document",
  fields: [
    defineField({
      name: "customizeMain",
      title: "Main Alanını Özelleştir",
      type: "object",
      description:
        "Ana sayfa giriş alanındaki metinleri ve bağlantıları buradan düzenleyip main.json dosyasına kaydedebilirsiniz.",
      fields: [
        defineField({
          name: "eyebrow",
          title: "Üst Başlık Etiketi",
          type: "string",
          initialValue: "YÖRÜK TEKNOLOJİ TAKIMI",
        }),
        defineField({
          name: "titleLine1",
          title: "Ana Başlık (1. Satır)",
          type: "string",
          initialValue: "Fikirden gerçeğe,",
        }),
        defineField({
          name: "titleAccent",
          title: "Ana Başlık (Vurgu Satırı)",
          type: "string",
          initialValue: "gelecekten öteye.",
        }),
        defineField({
          name: "description",
          title: "Açıklama Metni",
          type: "text",
          rows: 3,
          initialValue:
            "Farklı disiplinlerde mühendislik üretiyor, yenilikçi teknolojileri gerçeğe dönüştürüyoruz.",
        }),
        defineField({
          name: "primaryCtaLabel",
          title: "Birincil Buton Yazısı",
          type: "string",
          initialValue: "Bizi Tanıyın",
        }),
        defineField({
          name: "primaryCtaHref",
          title: "Birincil Buton Bağlantısı",
          type: "string",
          initialValue: "#hakkimizda",
        }),
        defineField({
          name: "secondaryCtaLabel",
          title: "İkincil Buton Yazısı",
          type: "string",
          initialValue: "Projelerimizi Keşfet",
        }),
        defineField({
          name: "secondaryCtaHref",
          title: "İkincil Buton Bağlantısı",
          type: "string",
          initialValue: "/projeler/ida",
        }),
        defineField({
          name: "bottomLeftText",
          title: "Alt Şerit Sol Metin",
          type: "string",
          initialValue: "Deniz · Kara · Hava · Roket · Robot",
        }),
        defineField({
          name: "bottomRightText",
          title: "Alt Şerit Sağ Metin",
          type: "string",
          initialValue: "Otonom & Mühendislik",
        }),
        defineField({
          name: "syncJson",
          title: "JSON Dosyası",
          type: "string",
          readOnly: true,
          components: {
            input: MainJsonSyncInput,
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "customizeMain.titleLine1",
      subtitle: "customizeMain.eyebrow",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Ana Bölüm (Main)",
        subtitle: subtitle || "main.json Yönetimi",
      };
    },
  },
});