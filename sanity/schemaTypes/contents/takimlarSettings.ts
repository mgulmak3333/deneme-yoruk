import React, { useState } from "react";
import {
  defineArrayMember,
  defineField,
  defineType,
  useFormValue,
  type StringInputProps,
} from "sanity";

export type TakimlarTeamFormValue = {
  code?: string;
  title?: string;
  domain?: string;
  subtitle?: string;
  desc?: string;
  href?: string;
};

export type TakimlarSettingsFormValue = {
  headingPrefix?: string;
  headingAccent?: string;
  sectionDescription?: string;
  ctaLabel?: string;
  teams?: TakimlarTeamFormValue[];
};

type TakimlarDocValue = {
  customizeTakimlar?: TakimlarSettingsFormValue;
};

const DEFAULT_TEAMS: Required<TakimlarTeamFormValue>[] = [
  {
    code: "01",
    title: "İDA",
    domain: "Deniz",
    subtitle: "İnsansız Deniz Aracı",
    desc: "Otonom rota takibi, engel kaçınma ve su üstü görev sistemleri için deniz mühendisliği mimarisi.",
    href: "/takimlar/ida",
  },
  {
    code: "02",
    title: "İKA",
    domain: "Kara",
    subtitle: "İnsansız Kara Aracı",
    desc: "Zorlu arazi koşullarında yüksek dayanım, sensör füzyonu ve otonom sürüş sistemleri.",
    href: "/takimlar/ika",
  },
  {
    code: "03",
    title: "İHA",
    domain: "Hava",
    subtitle: "İnsansız Hava Aracı",
    desc: "Uçuş kontrolü, telemetri ve görüntü işleme ile hassas otonom görev icrası.",
    href: "/takimlar/iha",
  },
  {
    code: "04",
    title: "Roket",
    domain: "Roket",
    subtitle: "Yüksek İrtifa Sistemleri",
    desc: "Aviyonik mimari, kurtarma sistemleri ve itki mühendisliğine odaklı yüksek irtifa çözümleri.",
    href: "/takimlar/roket",
  },
  {
    code: "05",
    title: "Robot",
    domain: "Robot",
    subtitle: "Otonom Robotik Sistemler",
    desc: "Kinematik tasarım, gömülü kontrol ve akıllı görev algoritmalarıyla otonom robotik.",
    href: "/takimlar/robot",
  },
];

function TakimlarJsonSyncInput(_props: StringInputProps) {
  const docValue = useFormValue([]) as TakimlarDocValue | undefined;
  const customizeTakimlar = docValue?.customizeTakimlar;

  const [status, setStatus] = useState<
    "idle" | "loading" | "saving" | "done" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [jsonPreview, setJsonPreview] = useState("");

  const handleReadJson = async () => {
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/takimlar-route", { cache: "no-store" });
      const result = (await res.json()) as {
        ok?: boolean;
        data?: TakimlarSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON okunamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/takimlar_section/takimlar.json okundu.");
    } catch {
      setStatus("error");
      setMessage("JSON okunurken hata oluştu.");
    }
  };

  const handleWriteJson = async () => {
    setStatus("saving");
    setMessage("");

    try {
      const sourceTeams =
        Array.isArray(customizeTakimlar?.teams) &&
        customizeTakimlar.teams.length > 0
          ? customizeTakimlar.teams
          : DEFAULT_TEAMS;

      const normalizedTeams: Required<TakimlarTeamFormValue>[] =
        sourceTeams.map((team, index) => {
          const fallback = DEFAULT_TEAMS[index] ?? DEFAULT_TEAMS[0];
          return {
            code: team?.code ?? fallback.code,
            title: team?.title ?? fallback.title,
            domain: team?.domain ?? fallback.domain,
            subtitle: team?.subtitle ?? fallback.subtitle,
            desc: team?.desc ?? fallback.desc,
            href: team?.href ?? fallback.href,
          };
        });

      const payload: TakimlarSettingsFormValue = {
        headingPrefix:
          customizeTakimlar?.headingPrefix ?? "Sahada görev alan",
        headingAccent:
          customizeTakimlar?.headingAccent ?? "mühendislik birimleri.",
        sectionDescription:
          customizeTakimlar?.sectionDescription ??
          "Denizden gökyüzüne, otonom araçlardan roket ve robotik sistemlere uzanan beş uzman alt takım.",
        ctaLabel: customizeTakimlar?.ctaLabel ?? "İncele",
        teams: normalizedTeams,
      };

      const res = await fetch("/api/takimlar-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await res.json()) as {
        ok?: boolean;
        data?: TakimlarSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON yazılamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/takimlar_section/takimlar.json güncellendi.");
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
        status === "loading" ? "Okunuyor..." : "takimlar.json Oku"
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
        status === "saving" ? "Kaydediliyor..." : "takimlar.json'a Kaydet"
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

export const takimlarSettings = defineType({
  name: "takimlarSettings",
  title: "Alt Takımlar Bölümü",
  type: "document",
  fields: [
    defineField({
      name: "customizeTakimlar",
      title: "Alt Takımlar Metinlerini Özelleştir",
      type: "object",
      description:
        "Bölüm başlıklarını ve alt takım metinlerini düzenleyip takimlar.json dosyasına kaydedebilirsiniz.",
      fields: [
        defineField({
          name: "headingPrefix",
          title: "Bölüm Başlığı (Ön Kısım)",
          type: "string",
          initialValue: "Sahada görev alan",
        }),
        defineField({
          name: "headingAccent",
          title: "Bölüm Başlığı (Vurgu Kısım)",
          type: "string",
          initialValue: "mühendislik birimleri.",
        }),
        defineField({
          name: "sectionDescription",
          title: "Bölüm Açıklaması",
          type: "text",
          rows: 2,
          initialValue:
            "Denizden gökyüzüne, otonom araçlardan roket ve robotik sistemlere uzanan beş uzman alt takım.",
        }),
        defineField({
          name: "ctaLabel",
          title: "Kart Yönlendirme Yazısı",
          type: "string",
          initialValue: "İncele",
        }),
        defineField({
          name: "teams",
          title: "Alt Takımlar Listesi",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "subTeamItem",
              title: "Alt Takım",
              fields: [
                defineField({
                  name: "code",
                  title: "Sıra Kodu",
                  type: "string",
                }),
                defineField({
                  name: "title",
                  title: "Takım Adı",
                  type: "string",
                }),
                defineField({
                  name: "domain",
                  title: "Alan Etiketi",
                  type: "string",
                }),
                defineField({
                  name: "subtitle",
                  title: "Alt Başlık",
                  type: "string",
                }),
                defineField({
                  name: "desc",
                  title: "Açıklama Metni",
                  type: "text",
                  rows: 3,
                }),
                defineField({
                  name: "href",
                  title: "Sayfa Bağlantısı",
                  type: "string",
                }),
              ],
              preview: {
                select: {
                  title: "title",
                  subtitle: "subtitle",
                  code: "code",
                },
                prepare({ title, subtitle, code }) {
                  return {
                    title: `${code ? `${code} · ` : ""}${title || "Alt Takım"}`,
                    subtitle: subtitle || "",
                  };
                },
              },
            }),
          ],
          initialValue: DEFAULT_TEAMS,
        }),
        defineField({
          name: "syncJson",
          title: "JSON Dosyası",
          type: "string",
          readOnly: true,
          components: {
            input: TakimlarJsonSyncInput,
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "customizeTakimlar.headingPrefix",
      subtitle: "customizeTakimlar.headingAccent",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Alt Takımlar Bölümü",
        subtitle: subtitle || "takimlar.json Yönetimi",
      };
    },
  },
});