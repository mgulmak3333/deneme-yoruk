import React, { useState } from "react";
import {
  defineField,
  defineType,
  useClient,
  useFormValue,
  type StringInputProps,
} from "sanity";

export interface TakimSablonItemForm {
  slug?: string;
  ad?: string;
  alan?: string;
  altBaslik?: string;
  tanitim?: string;
  takimHocasi?: string;
  paragrafSol?: string;
  paragrafSag?: string;
}

export interface TakimSablonFormValue {
  backLabel?: string;
  backHref?: string;
  advisorHeading?: string;
  ida?: TakimSablonItemForm;
  ika?: TakimSablonItemForm;
  iha?: TakimSablonItemForm;
  roket?: TakimSablonItemForm;
  robot?: TakimSablonItemForm;
}

type TakimSablonDocValue = {
  _id?: string;
  customizeTakimSablon?: TakimSablonFormValue;
};

interface ApiSablonResponse {
  ok?: boolean;
  data?: {
    backLabel?: string;
    backHref?: string;
    advisorHeading?: string;
    takimlar?: Record<string, TakimSablonItemForm>;
  };
  error?: string;
}

const TAKIM_KEYS = ["ida", "ika", "iha", "roket", "robot"] as const;

const INITIAL_TAKIMLAR: Record<string, Required<TakimSablonItemForm>> = {
  ida: {
    slug: "ida",
    ad: "İDA",
    alan: "Deniz",
    altBaslik: "İnsansız Deniz Aracı",
    tanitim: "Su üstü otonom seyir ve görev sistemleri geliştirme birimi.",
    takimHocasi: "Asya Derince",
    paragrafSol:
      "İnsansız Deniz Aracı (İDA) takımı; su üstü gövde hidrodinamiği, denge ve saha dayanımı odaklı platform mimarisi geliştirir. Farklı görev senaryolarına uyum sağlayan yapısal tasarım ve güç aktarma bileşenleri atölye sürecinde titizlikle test edilir.",
    paragrafSag:
      "Otonom rota takibi, engel kaçınma, sensör füzyonu ve telemetri sistemleriyle görev sırasında kararlı seyir hedeflenir. Anlık veri izleme, güvenli komut aktarımı ve saha doğrulama testleri tüm geliştirme sürecinin temelini oluşturur.",
  },
  ika: {
    slug: "ika",
    ad: "İKA",
    alan: "Kara",
    altBaslik: "İnsansız Kara Aracı",
    tanitim: "Zorlu arazi koşullarına uyumlu otonom kara platformu ekibi.",
    takimHocasi: "Musa Gülmak",
    paragrafSol:
      "İnsansız Kara Aracı (İKA) takımı; zorlu arazi, eğim ve zemin koşullarına dayanıklı mekanik şasi ve süspansiyon sistemleri üretir. Güç aktarma, enerji yönetimi ve gömülü kontrol birimleri saha dayanıklılığı gözetilerek kurgulanır.",
    paragrafSag:
      "Çevre algılama, rota takibi ve engel kaçınma algoritmaları sensör füzyonu ile desteklenerek gerçek zamanlı işletilir. Uzaktan kontrol ve otonom sürüş modları sahada yapılan testlerle adım adım olgunlaştırılır.",
  },
  iha: {
    slug: "iha",
    ad: "İHA",
    alan: "Hava",
    altBaslik: "İnsansız Hava Aracı",
    tanitim: "Otonom uçuş kontrolü, telemetri ve görev sistemleri ekibi.",
    takimHocasi: "Muhammed Emir",
    paragrafSol:
      "İnsansız Hava Aracı (İHA) takımı; hafiflik, yapısal rijitlik ve verimli uçuş profili odaklı gövde ve taşıyıcı sistemler tasarlar. Aerodinamik denge ile malzeme seçimi uçuş performansını destekleyecek şekilde bir araya getirilir.",
    paragrafSag:
      "Otopilot kararlılığı, gerçek zamanlı telemetri, haberleşme ve görüntü işleme sistemleriyle otonom görev icrası sağlanır. Kalkış, görev ve iniş adımları simülasyon ve saha uçuşlarıyla doğrulanır.",
  },
  roket: {
    slug: "roket",
    ad: "Roket",
    alan: "Roket",
    altBaslik: "Roket Takımı",
    tanitim: "Aviyonik mimari, kurtarma sistemleri ve yapısal roket mühendisliği.",
    takimHocasi: "Meryem",
    paragrafSol:
      "Roket takımı; yüksek yük ve hız profillerine dayanıklı gövde, kanatçık ve burun konisi mühendisliği üzerine çalışır. Yapısal dayanım ve aerodinamik kurgu güvenli uçuş hedefleri doğrultusunda şekillendirilir.",
    paragrafSag:
      "İrtifa, ivme ve yönelim verilerini işleyen yedekli aviyonik kartlar ile kurtarma mekanizmaları sistemin kritik katmanını oluşturur. Uçuş telemetrisi ve veri analizi her aşamada sistem güvenilirliğini destekler.",
  },
  robot: {
    slug: "robot",
    ad: "Robot",
    alan: "Robot",
    altBaslik: "Robotik Takımı",
    tanitim: "Kinematik yapı, gömülü kontrol ve otonom görev algoritmaları.",
    takimHocasi: "Ezel",
    paragrafSol:
      "Robotik takımı; eklem hareketleri, aktarma düzenekleri ve hassas parça yerleşimine dayalı kinematik ve mekanik sistemler geliştirir. Atölye üretimi ve montaj adımları kararlı çalışma üzerine kurulur.",
    paragrafSag:
      "Sensör geri beslemeli kapalı çevrim gömülü kontrol ile görev algoritmaları bir arada çalışarak belirlenen senaryoları otonom biçimde tamamlar. Farklı durum ve hata senaryoları yazılımsal olarak yönetilir.",
  },
};

function TakimSablonJsonSyncInput(_props: StringInputProps) {
  const client = useClient({ apiVersion: "2024-01-01" });
  const docValue = useFormValue([]) as TakimSablonDocValue | undefined;
  const customize = docValue?.customizeTakimSablon;

  const [status, setStatus] = useState<
    "idle" | "loading" | "saving" | "done" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [jsonPreview, setJsonPreview] = useState("");

  const handleLoadJsonToForm = async () => {
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/takim-sablon-route", {
        cache: "no-store",
      });
      const result = (await res.json()) as ApiSablonResponse;

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON okunamadı");
      }

      const rawId = docValue?._id;
      if (rawId) {
        const publishedId = rawId.replace(/^drafts\./, "");
        const targetId = rawId.startsWith("drafts.") ? rawId : publishedId;
        const takimMap = result.data.takimlar ?? {};

        const nextCustomize: TakimSablonFormValue = {
          backLabel: result.data.backLabel ?? "Alt Takımlar",
          backHref: result.data.backHref ?? "/#takimlar",
          advisorHeading: result.data.advisorHeading ?? "Akademik Danışman",
        };

        for (const key of TAKIM_KEYS) {
          const item = takimMap[key];
          const fb = INITIAL_TAKIMLAR[key];
          nextCustomize[key] = {
            slug: item?.slug ?? fb.slug,
            ad: item?.ad ?? fb.ad,
            alan: item?.alan ?? fb.alan,
            altBaslik: item?.altBaslik ?? fb.altBaslik,
            tanitim: item?.tanitim ?? fb.tanitim,
            takimHocasi: item?.takimHocasi ?? fb.takimHocasi,
            paragrafSol: item?.paragrafSol ?? fb.paragrafSol,
            paragrafSag: item?.paragrafSag ?? fb.paragrafSag,
          };
        }

        await client
          .patch(targetId)
          .setIfMissing({ _type: "takimSablonSettings" })
          .set({ customizeTakimSablon: nextCustomize })
          .commit();
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage(
        "JSON verisi okundu ve form alanlarına aktarıldı. (Gerekirse sayfayı yenileyin)"
      );
    } catch {
      setStatus("error");
      setMessage("JSON verisi forma aktarılırken hata oluştu.");
    }
  };

  const handleWriteJson = async () => {
    setStatus("saving");
    setMessage("");

    try {
      const currentRes = await fetch("/api/takim-sablon-route", {
        cache: "no-store",
      });
      const currentJson = (await currentRes.json()) as ApiSablonResponse;

      const baseTakimlar = currentJson?.data?.takimlar ?? {};
      const nextTakimlar: Record<string, TakimSablonItemForm> = {
        ...baseTakimlar,
      };

      for (const key of TAKIM_KEYS) {
        const formItem = customize?.[key];
        const prevItem = baseTakimlar[key] ?? INITIAL_TAKIMLAR[key];
        nextTakimlar[key] = {
          slug: formItem?.slug ?? prevItem.slug ?? key,
          ad: formItem?.ad ?? prevItem.ad ?? "",
          alan: formItem?.alan ?? prevItem.alan ?? "",
          altBaslik: formItem?.altBaslik ?? prevItem.altBaslik ?? "",
          tanitim: formItem?.tanitim ?? prevItem.tanitim ?? "",
          takimHocasi: formItem?.takimHocasi ?? prevItem.takimHocasi ?? "",
          paragrafSol: formItem?.paragrafSol ?? prevItem.paragrafSol ?? "",
          paragrafSag: formItem?.paragrafSag ?? prevItem.paragrafSag ?? "",
        };
      }

      const payload = {
        backLabel:
          customize?.backLabel ?? currentJson?.data?.backLabel ?? "Alt Takımlar",
        backHref:
          customize?.backHref ?? currentJson?.data?.backHref ?? "/#takimlar",
        advisorHeading:
          customize?.advisorHeading ??
          currentJson?.data?.advisorHeading ??
          "Akademik Danışman",
        takimlar: nextTakimlar,
      };

      const res = await fetch("/api/takim-sablon-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await res.json()) as ApiSablonResponse;

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON yazılamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage(
        "sanity/data/takim_sablon/takim_sablon.json güncellendi."
      );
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
          onClick: handleLoadJsonToForm,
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
        status === "loading" ? "Yükleniyor..." : "JSON'dan Formu Doldur"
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
        status === "saving"
          ? "Kaydediliyor..."
          : "takim_sablon.json'a Kaydet"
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

function buildTakimObjectField(key: (typeof TAKIM_KEYS)[number], title: string) {
  const defaults = INITIAL_TAKIMLAR[key];

  return defineField({
    name: key,
    title,
    type: "object",
    initialValue: defaults,
    fields: [
      defineField({
        name: "slug",
        title: "Slug",
        type: "string",
        initialValue: defaults.slug,
      }),
      defineField({
        name: "ad",
        title: "Takım Adı",
        type: "string",
        initialValue: defaults.ad,
      }),
      defineField({
        name: "alan",
        title: "Alan Etiketi",
        type: "string",
        initialValue: defaults.alan,
      }),
      defineField({
        name: "altBaslik",
        title: "Alt Başlık",
        type: "string",
        initialValue: defaults.altBaslik,
      }),
      defineField({
        name: "tanitim",
        title: "Kısa Tanıtım",
        type: "text",
        rows: 2,
        initialValue: defaults.tanitim,
      }),
      defineField({
        name: "takimHocasi",
        title: "Akademik Danışman",
        type: "string",
        initialValue: defaults.takimHocasi,
      }),
      defineField({
        name: "paragrafSol",
        title: "Sol Paragraf",
        type: "text",
        rows: 4,
        initialValue: defaults.paragrafSol,
      }),
      defineField({
        name: "paragrafSag",
        title: "Sağ Paragraf",
        type: "text",
        rows: 4,
        initialValue: defaults.paragrafSag,
      }),
    ],
  });
}

export const takimSablonSettings = defineType({
  name: "takimSablonSettings",
  title: "Takım Sayfa Şablonu",
  type: "document",
  fields: [
    defineField({
      name: "customizeTakimSablon",
      title: "Takım Sayfa Şablonunu Özelleştir",
      type: "object",
      description:
        "Takım detay sayfalarındaki metinleri düzenleyip takim_sablon.json dosyasına aktarabilirsiniz.",
      initialValue: {
        backLabel: "Alt Takımlar",
        backHref: "/#takimlar",
        advisorHeading: "Akademik Danışman",
        ida: INITIAL_TAKIMLAR.ida,
        ika: INITIAL_TAKIMLAR.ika,
        iha: INITIAL_TAKIMLAR.iha,
        roket: INITIAL_TAKIMLAR.roket,
        robot: INITIAL_TAKIMLAR.robot,
        syncJson: "sync",
      },
      fields: [
        defineField({
          name: "backLabel",
          title: "Geri Dönüş Buton Metni",
          type: "string",
          initialValue: "Alt Takımlar",
        }),
        defineField({
          name: "backHref",
          title: "Geri Dönüş Bağlantısı",
          type: "string",
          initialValue: "/#takimlar",
        }),
        defineField({
          name: "advisorHeading",
          title: "Danışman Başlığı",
          type: "string",
          initialValue: "Akademik Danışman",
        }),
        buildTakimObjectField("ida", "İDA"),
        buildTakimObjectField("ika", "İKA"),
        buildTakimObjectField("iha", "İHA"),
        buildTakimObjectField("roket", "Roket"),
        buildTakimObjectField("robot", "Robot"),
        defineField({
          name: "syncJson",
          title: "JSON Dosyası",
          type: "string",
          readOnly: true,
          components: {
            input: TakimSablonJsonSyncInput,
          },
          initialValue: "sync",
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "customizeTakimSablon.advisorHeading",
      subtitle: "customizeTakimSablon.backLabel",
    },
    prepare({ title, subtitle }) {
      return {
        title: "Takım Sayfa Şablonu",
        subtitle: `${title || "Akademik Danışman"} • ${subtitle || "Alt Takımlar"}`,
      };
    },
  },
});