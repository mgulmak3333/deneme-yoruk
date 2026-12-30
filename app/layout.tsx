import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist, Geist_Mono} from "next/font/google";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-geist",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});



export const metadata: Metadata = {
  title: "YÖRÜ-K Teknoloji Takımı",
  description:
    "İnsansız deniz, kara ve hava araçlarından yüksek irtifa roket ve otonom robotik sistemlere uzanan mühendislik ve üretim ekibi.",
  other: {
    "theme-color": "#650826",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${plusJakartaSans.variable} ${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}