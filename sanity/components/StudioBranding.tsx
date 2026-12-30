"use client";

import type { NavbarProps } from "sanity";

const LOGO_URL = "/images/web%20logo/yoruk_admin.svg";

export function StudioPrimaryIcon() {
  return (
    <img
      src={LOGO_URL}
      alt="YÖRÜ-K Admin Logo"
      style={{
        width: "1.25rem",
        height: "1.25rem",
        objectFit: "contain",
        display: "block",
      }}
    />
  );
}

export function StudioWelcomeNavbar(props: NavbarProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
          padding: "0.75rem 1.25rem",
          backgroundColor: "#111318",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          color: "#F3F4F6",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "2.5rem",
              padding: "0.35rem 0.65rem",
              borderRadius: "0.75rem",
              
              
            }}
          >
            <img
              src={LOGO_URL}
              alt="YÖRÜ-K Admin Panel Logosu"
              style={{
                height: "100%",
                width: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.1rem" }}>
            <span
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                lineHeight: 1.2,
                color: "#F3F4F6",
              }}
            >
              Hoş geldiniz,
            </span>
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 500,
                color: "#9CA3AF",
              }}
            >
              YÖRÜ-K Yönetim Paneli
            </span>
          </div>
        </div>

        <span
          style={{
            fontSize: "0.75rem",
            fontWeight: 600,
            color: "#D1D5DB",
            padding: "0.3rem 0.7rem",
            borderRadius: "9999px",
            backgroundColor: "#1A1D24",
            
          }}
        >
          Gülmak Software Dev. | Admin Panel
        </span>
      </div>

      {props.renderDefault(props)}
    </div>
  );
}