import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#F4F2EE] px-6 py-24 font-[family-name:var(--font-geist),system-ui,sans-serif] text-[#18181B] select-none">
      {/* Derinlik Veren Bordo & Antrasit Işık Alanları */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[54rem] -translate-x-1/2 rounded-full bg-[#650826]/10 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8rem] bottom-[-8rem] h-[30rem] w-[30rem] rounded-full bg-[#18181B]/8 blur-[130px]"
      />

      {/* Arka Planda Yüzen Buzlu Cam Katmanlar (Kutusuz Merkezle Çakışmadan Ekranı Doldurur) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 left-8 hidden h-36 w-52 -rotate-6 rounded-[28px] border border-white/60 bg-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl lg:block xl:left-16"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 right-10 hidden h-28 w-44 rotate-6 rounded-[26px] border border-white/60 bg-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl lg:block xl:right-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 left-12 hidden h-28 w-48 rotate-3 rounded-[26px] border border-white/55 bg-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl md:block xl:left-24"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-12 bottom-20 hidden h-36 w-52 -rotate-3 rounded-[28px] border border-white/60 bg-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl md:block xl:right-24"
      />

      {/* Kutusuz Merkez Tipografi */}
      <div className="relative z-10 flex w-full max-w-6xl flex-col items-center text-center">
        <span className="font-[family-name:var(--font-geist-mono),ui-monospace,monospace] text-[11px] font-medium tracking-[0.22em] text-[#650826] uppercase">
          YÖRÜ-K · 404
        </span>

        <h1 className="mt-3 text-[136px] leading-[0.84] font-semibold tracking-[-0.075em] text-[#18181B] drop-shadow-[0_24px_48px_rgba(24,24,27,0.12)] sm:text-[210px] md:text-[260px] lg:text-[310px]">
          404
        </h1>

        <p className="mt-6 text-xl font-medium tracking-[-0.025em] text-[#18181B]/78 sm:text-2xl">
          Sayfa bulunamadı
        </p>

        <div className="mt-10 flex items-center justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/85 bg-white/65 px-7 py-3.5 text-sm font-medium text-[#18181B] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.95),0_14px_34px_-14px_rgba(24,24,27,0.2)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#650826]/30 hover:bg-white/85 hover:text-[#650826]"
          >
            <span>Ana Sayfaya Dön</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}