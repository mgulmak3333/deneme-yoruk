import React, { useState } from "react";
import {
  defineField,
  defineType,
  useFormValue,
  type StringInputProps,
} from "sanity";

export type HakkimizdaSettingsFormValue = {
  headingPrefix?: string;
  headingAccent?: string;
  sectionDescription?: string;
  paragraphLeft?: string;
  paragraphRight?: string;
  overlayCaption?: string;
};

type HakkimizdaDocValue = {
  customizeHakkimizda?: HakkimizdaSettingsFormValue;
};

function HakkimizdaJsonSyncInput(_props: StringInputProps) {
  const docValue = useFormValue([]) as HakkimizdaDocValue | undefined;
  const customizeHakkimizda = docValue?.customizeHakkimizda;

  const [status, setStatus] = useState<
    "idle" | "loading" | "saving" | "done" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [jsonPreview, setJsonPreview] = useState("");

  const handleReadJson = async () => {
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/hakkimizda-route", { cache: "no-store" });
      const result = (await res.json()) as {
        ok?: boolean;
        data?: HakkimizdaSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON okunamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/hakkimizda_section/hakkimizda.json okundu.");
    } catch {
      setStatus("error");
      setMessage("JSON okunurken hata oluştu.");
    }
  };

  const handleWriteJson = async () => {
    setStatus("saving");
    setMessage("");

    try {
      const payload: HakkimizdaSettingsFormValue = {
        headingPrefix:
          customizeHakkimizda?.headingPrefix ?? "Fikirden sahaya",
        headingAccent:
          customizeHakkimizda?.headingAccent ?? "tek ruhla çalışan ekip.",
        sectionDescription:
          customizeHakkimizda?.sectionDescription ??
          "YÖRÜ-K Teknoloji Takımı; disiplinlerarası mühendislik yaklaşımı, saha deneyimi ve ortak üretim kültürüyle geleceğin sistemlerini geliştirir.",
        paragraphLeft:
          customizeHakkimizda?.paragraphLeft ??
          "YÖRÜ-K Teknoloji Takımı, teorik bilgiyi atölye ve saha çalışmalarıyla birleştiren öğrenci üyelerinden oluşur. Her yeni dönemde ortak hedefler etrafında toplanır, planlı çalışma ve deneme-yanılma süreçleriyle fikirleri çalışan prototiplere dönüştürürüz.",
        paragraphRight:
          customizeHakkimizda?.paragraphRight ??
          "Mekanik, elektronik, yazılım ve tasarım birimlerimiz birbirini tamamlayan bir uyum içinde ilerler. Bilgi paylaşımı, takım içi dayanışma ve sürekli öğrenme alışkanlığı sayesinde edindiğimiz deneyimleri yeni katılan üyelerle aktararak kalıcı bir üretim kültürü sürdürürüz.",
        overlayCaption:
          customizeHakkimizda?.overlayCaption ??
          "YÖRÜ-K Teknoloji Takımı Üyeleri",
      };

      const res = await fetch("/api/hakkimizda-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await res.json()) as {
        ok?: boolean;
        data?: HakkimizdaSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON yazılamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/hakkimizda_section/hakkimizda.json güncellendi.");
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
        status === "loading" ? "Okunuyor..." : "hakkimizda.json Oku"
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
        status === "saving" ? "Kaydediliyor..." : "hakkimizda.json'a Kaydet"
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

export const hakkimizdaSettings = defineType({
  name: "hakkimizdaSettings",
  title: "Hakkımızda Bölümü",
  type: "document",
  fields: [
    defineField({
      name: "customizeHakkimizda",
      title: "Hakkımızda Metinlerini Özelleştir",
      type: "object",
      description:
        "Bölüm başlıklarını, paragrafları ve görsel alt başlığını düzenleyip hakkimizda.json dosyasına kaydedebilirsiniz.",
      fields: [
        defineField({
          name: "headingPrefix",
          title: "Başlık (Ön Kısım)",
          type: "string",
          initialValue: "Fikirden sahaya",
        }),
        defineField({
          name: "headingAccent",
          title: "Başlık (Vurgu Kısım)",
          type: "string",
          initialValue: "tek ruhla çalışan ekip.",
        }),
        defineField({
          name: "sectionDescription",
          title: "Üst Kısa Açıklama",
          type: "text",
          rows: 3,
          initialValue:
            "YÖRÜ-K Teknoloji Takımı; disiplinlerarası mühendislik yaklaşımı, saha deneyimi ve ortak üretim kültürüyle geleceğin sistemlerini geliştirir.",
        }),
        defineField({
          name: "paragraphLeft",
          title: "Sol Paragraf",
          type: "text",
          rows: 4,
          initialValue:
            "YÖRÜ-K Teknoloji Takımı, teorik bilgiyi atölye ve saha çalışmalarıyla birleştiren öğrenci üyelerinden oluşur. Her yeni dönemde ortak hedefler etrafında toplanır, planlı çalışma ve deneme-yanılma süreçleriyle fikirleri çalışan prototiplere dönüştürürüz.",
        }),
        defineField({
          name: "paragraphRight",
          title: "Sağ Paragraf",
          type: "text",
          rows: 4,
          initialValue:
            "Mekanik, elektronik, yazılım ve tasarım birimlerimiz birbirini tamamlayan bir uyum içinde ilerler. Bilgi paylaşımı, takım içi dayanışma ve sürekli öğrenme alışkanlığı sayesinde edindiğimiz deneyimleri yeni katılan üyelerle aktararak kalıcı bir üretim kültürü sürdürürüz.",
        }),
        defineField({
          name: "overlayCaption",
          title: "Fotoğraf Alt Bilgi Yazısı",
          type: "string",
          initialValue: "YÖRÜ-K Teknoloji Takımı Üyeleri",
        }),
        defineField({
          name: "syncJson",
          title: "JSON Dosyası",
          type: "string",
          readOnly: true,
          components: {
            input: HakkimizdaJsonSyncInput,
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "customizeHakkimizda.headingPrefix",
      subtitle: "customizeHakkimizda.headingAccent",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Hakkımızda Bölümü",
        subtitle: subtitle || "hakkimizda.json Yönetimi",
      };
    },
  },
});