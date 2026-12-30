import React, { useState } from "react";
import {
  defineArrayMember,
  defineField,
  defineType,
  useFormValue,
  type StringInputProps,
} from "sanity";

export type FooterNavFormValue = {
  label?: string;
  href?: string;
  sectionId?: string;
};

export type FooterLinkFormValue = {
  name?: string;
  href?: string;
};

export type FooterSettingsFormValue = {
  description?: string;
  teamBadgeLabel?: string;
  exploreHeading?: string;
  developersHeading?: string;
  socialHeading?: string;
  copyrightOwner?: string;
  copyrightSuffix?: string;
  backToTopLabel?: string;
  navigationItems?: FooterNavFormValue[];
  developers?: FooterLinkFormValue[];
  socialLinks?: FooterLinkFormValue[];
};

type FooterDocValue = {
  customizeFooter?: FooterSettingsFormValue;
};

const DEFAULT_NAV_ITEMS: FooterNavFormValue[] = [
  { label: "Alt Takımlar", href: "/#takimlar", sectionId: "takimlar" },
  { label: "Hakkımızda", href: "/#hakkimizda", sectionId: "hakkimizda" },
  { label: "Duyurular", href: "/#duyurular", sectionId: "duyurular" },
  { label: "Sponsorlar", href: "/#sponsorlar", sectionId: "sponsorlar" },
  { label: "İletişim", href: "/iletisim", sectionId: "" },
];

const DEFAULT_DEVELOPERS: FooterLinkFormValue[] = [
  { name: "Musa Gülmak", href: "https://github.com/gelistirici-01" },
  { name: "Asya Derince", href: "https://github.com/gelistirici-02" },
  { name: "Muhammed Emir Arslan", href: "https://github.com/gelistirici-03" },
];

const DEFAULT_SOCIAL_LINKS: FooterLinkFormValue[] = [
  {
    name: "YouTube",
    href: "https://www.youtube.com/@yorukteknoloji",
  },
  {
    name: "Twitter",
    href: "https://x.com/yorukteknoloji",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/company/yoruk-teknoloji-takimi",
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/yorukteknoloji",
  },
];

function FooterJsonSyncInput(_props: StringInputProps) {
  const docValue = useFormValue([]) as FooterDocValue | undefined;
  const customizeFooter = docValue?.customizeFooter;

  const [status, setStatus] = useState<
    "idle" | "loading" | "saving" | "done" | "error"
  >("idle");
  const [message, setMessage] = useState("");
  const [jsonPreview, setJsonPreview] = useState("");

  const handleReadJson = async () => {
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/footer-route", { cache: "no-store" });
      const result = (await res.json()) as {
        ok?: boolean;
        data?: FooterSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON okunamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/footer/footer.json okundu.");
    } catch {
      setStatus("error");
      setMessage("JSON okunurken hata oluştu.");
    }
  };

  const handleWriteJson = async () => {
    setStatus("saving");
    setMessage("");

    try {
      const sourceNav =
        Array.isArray(customizeFooter?.navigationItems) &&
        customizeFooter.navigationItems.length > 0
          ? customizeFooter.navigationItems
          : DEFAULT_NAV_ITEMS;

      const normalizedNav: FooterNavFormValue[] = sourceNav.map((item, idx) => {
        const fallback = DEFAULT_NAV_ITEMS[idx] ?? DEFAULT_NAV_ITEMS[0];
        const rawSec =
          typeof item?.sectionId === "string"
            ? item.sectionId.trim()
            : (fallback.sectionId ?? "");

        return {
          label: item?.label ?? fallback.label ?? "",
          href: item?.href ?? fallback.href ?? "/",
          sectionId: rawSec,
        };
      });

      const sourceDevs =
        Array.isArray(customizeFooter?.developers) &&
        customizeFooter.developers.length > 0
          ? customizeFooter.developers
          : DEFAULT_DEVELOPERS;

      const normalizedDevs: FooterLinkFormValue[] = sourceDevs.map(
        (item, idx) => {
          const fallback = DEFAULT_DEVELOPERS[idx] ?? DEFAULT_DEVELOPERS[0];
          return {
            name: item?.name ?? fallback.name ?? "",
            href: item?.href ?? fallback.href ?? "",
          };
        }
      );

      const sourceSocial =
        Array.isArray(customizeFooter?.socialLinks) &&
        customizeFooter.socialLinks.length > 0
          ? customizeFooter.socialLinks
          : DEFAULT_SOCIAL_LINKS;

      const normalizedSocial: FooterLinkFormValue[] = sourceSocial.map(
        (item, idx) => {
          const fallback =
            DEFAULT_SOCIAL_LINKS[idx] ?? DEFAULT_SOCIAL_LINKS[0];
          return {
            name: item?.name ?? fallback.name ?? "",
            href: item?.href ?? fallback.href ?? "",
          };
        }
      );

      const payload: FooterSettingsFormValue = {
        description:
          customizeFooter?.description ??
          "Mühendislik, tasarım, yazılım ve saha üretimini tek bir çatı altında buluşturan YÖRÜ-K Teknoloji Takımı.",
        teamBadgeLabel:
          customizeFooter?.teamBadgeLabel ?? "Araştırma Geliştirme ekibi",
        exploreHeading: customizeFooter?.exploreHeading ?? "Keşfet",
        developersHeading:
          customizeFooter?.developersHeading ?? "Geliştiriciler",
        socialHeading: customizeFooter?.socialHeading ?? "Sosyal Medya",
        copyrightOwner:
          customizeFooter?.copyrightOwner ?? "YÖRÜ-K Teknoloji Takımı",
        copyrightSuffix:
          customizeFooter?.copyrightSuffix ?? "Tüm hakları saklıdır.",
        backToTopLabel: customizeFooter?.backToTopLabel ?? "Yukarı çık",
        navigationItems: normalizedNav,
        developers: normalizedDevs,
        socialLinks: normalizedSocial,
      };

      const res = await fetch("/api/footer-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await res.json()) as {
        ok?: boolean;
        data?: FooterSettingsFormValue;
        error?: string;
      };

      if (!res.ok || !result.ok || !result.data) {
        throw new Error(result.error || "JSON yazılamadı");
      }

      setJsonPreview(JSON.stringify(result.data, null, 2));
      setStatus("done");
      setMessage("sanity/data/footer/footer.json güncellendi.");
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
        status === "loading" ? "Okunuyor..." : "footer.json Oku"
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
        status === "saving" ? "Kaydediliyor..." : "footer.json'a Kaydet"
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

export const footerSettings = defineType({
  name: "footerSettings",
  title: "Alt Bilgi (Footer)",
  type: "document",
  fields: [
    defineField({
      name: "customizeFooter",
      title: "Footer Alanını Özelleştir",
      type: "object",
      description:
        "Footer metinlerini ve bağlantıları düzenleyip footer.json dosyasına kaydedebilirsiniz. Telif yılı sistem tarihinden otomatik alınır.",
      fields: [
        defineField({
          name: "description",
          title: "Kısa Tanım",
          type: "text",
          rows: 3,
          initialValue:
            "Mühendislik, tasarım, yazılım ve saha üretimini tek bir çatı altında buluşturan YÖRÜ-K Teknoloji Takımı.",
        }),
        defineField({
          name: "teamBadgeLabel",
          title: "Ekip Etiketi",
          type: "string",
          initialValue: "Araştırma Geliştirme ekibi",
        }),
        defineField({
          name: "exploreHeading",
          title: "1. Sütun Başlığı",
          type: "string",
          initialValue: "Keşfet",
        }),
        defineField({
          name: "developersHeading",
          title: "2. Sütun Başlığı",
          type: "string",
          initialValue: "Geliştiriciler",
        }),
        defineField({
          name: "socialHeading",
          title: "3. Sütun Başlığı",
          type: "string",
          initialValue: "Sosyal Medya",
        }),
        defineField({
          name: "copyrightOwner",
          title: "Kurum Adı",
          type: "string",
          initialValue: "YÖRÜ-K Teknoloji Takımı",
        }),
        defineField({
          name: "copyrightSuffix",
          title: "Telif Metni Sonu",
          type: "string",
          initialValue: "Tüm hakları saklıdır.",
        }),
        defineField({
          name: "backToTopLabel",
          title: "Yukarı Çık Buton Yazısı",
          type: "string",
          initialValue: "Yukarı çık",
        }),
        defineField({
          name: "navigationItems",
          title: "Keşfet Bağlantıları",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "footerNavItem",
              title: "Bağlantı",
              fields: [
                defineField({ name: "label", title: "Etiket", type: "string" }),
                defineField({ name: "href", title: "Adres", type: "string" }),
                defineField({
                  name: "sectionId",
                  title: "Bölüm ID (Opsiyonel)",
                  type: "string",
                }),
              ],
            }),
          ],
          initialValue: DEFAULT_NAV_ITEMS,
        }),
        defineField({
          name: "developers",
          title: "Geliştiriciler",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "footerDeveloperItem",
              title: "Geliştirici",
              fields: [
                defineField({ name: "name", title: "Ad Soyad", type: "string" }),
                defineField({ name: "href", title: "Bağlantı", type: "string" }),
              ],
            }),
          ],
          initialValue: DEFAULT_DEVELOPERS,
        }),
        defineField({
          name: "socialLinks",
          title: "Sosyal Medya Bağlantıları",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "footerSocialItem",
              title: "Sosyal Medya",
              fields: [
                defineField({ name: "name", title: "Platform", type: "string" }),
                defineField({ name: "href", title: "Bağlantı", type: "string" }),
              ],
            }),
          ],
          initialValue: DEFAULT_SOCIAL_LINKS,
        }),
        defineField({
          name: "syncJson",
          title: "JSON Dosyası",
          type: "string",
          readOnly: true,
          components: {
            input: FooterJsonSyncInput,
          },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "customizeFooter.copyrightOwner",
      subtitle: "customizeFooter.teamBadgeLabel",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Alt Bilgi (Footer)",
        subtitle: subtitle || "footer.json Yönetimi",
      };
    },
  },
});