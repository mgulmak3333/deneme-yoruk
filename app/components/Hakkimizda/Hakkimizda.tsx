"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import "./Hakkimizda.css";

interface AboutSlide {
  code: string;
  src: string;
  alt: string;
}

interface SliderSize {
  width: number;
  height: number;
}

interface HakkimizdaContent {
  headingPrefix: string;
  headingAccent: string;
  sectionDescription: string;
  paragraphLeft: string;
  paragraphRight: string;
  overlayCaption: string;
}

const STORAGE_KEY = "yoruk_hakkimizda_live_cache_v1";

const EMPTY_HAKKIMIZDA_CONTENT: HakkimizdaContent = {
  headingPrefix: "",
  headingAccent: "",
  sectionDescription: "",
  paragraphLeft: "",
  paragraphRight: "",
  overlayCaption: "",
};

const aboutSlides: AboutSlide[] = [
  {
    code: "01",
    src: "/images/toplu foto/toplu1.jpeg",
    alt: "YÖRÜ-K Teknoloji Takımı üyeleri toplu çalışma karesi 01",
  },
  {
    code: "02",
    src: "/images/toplu foto/robot.jpeg",
    alt: "YÖRÜ-K Teknoloji Takımı üyeleri toplu çalışma karesi 02",
  },
  {
    code: "03",
    src: "/images/toplu foto/ida.jpeg",
    alt: "YÖRÜ-K Teknoloji Takımı üyeleri toplu çalışma karesi 03",
  },
  {
    code: "04",
    src: "/images/toplu foto/roket.jpeg",
    alt: "YÖRÜ-K Teknoloji Takımı üyeleri toplu çalışma karesi 04",
  },
  {
    code: "05",
    src: "/images/toplu foto/iha.jpeg",
    alt: "YÖRÜ-K Teknoloji Takımı üyeleri toplu çalışma karesi 05",
  },
  {
    code: "06",
    src: "/images/toplu foto/ika.jpeg",
    alt: "YÖRÜ-K Teknoloji Takımı üyeleri toplu çalışma karesi 06",
  },
];

function normalizeHakkimizdaContent(
  source?: Partial<HakkimizdaContent> | null,
  fallback?: HakkimizdaContent
): HakkimizdaContent {
  const base = fallback ?? EMPTY_HAKKIMIZDA_CONTENT;
  return {
    headingPrefix:
      typeof source?.headingPrefix === "string"
        ? source.headingPrefix.trim()
        : base.headingPrefix,
    headingAccent:
      typeof source?.headingAccent === "string"
        ? source.headingAccent.trim()
        : base.headingAccent,
    sectionDescription:
      typeof source?.sectionDescription === "string"
        ? source.sectionDescription.trim()
        : base.sectionDescription,
    paragraphLeft:
      typeof source?.paragraphLeft === "string"
        ? source.paragraphLeft.trim()
        : base.paragraphLeft,
    paragraphRight:
      typeof source?.paragraphRight === "string"
        ? source.paragraphRight.trim()
        : base.paragraphRight,
    overlayCaption:
      typeof source?.overlayCaption === "string"
        ? source.overlayCaption.trim()
        : base.overlayCaption,
  };
}

function readCachedHakkimizda(): HakkimizdaContent {
  if (typeof window === "undefined") {
    return EMPTY_HAKKIMIZDA_CONTENT;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_HAKKIMIZDA_CONTENT;
    const parsed = JSON.parse(raw) as Partial<HakkimizdaContent>;
    return normalizeHakkimizdaContent(parsed, EMPTY_HAKKIMIZDA_CONTENT);
  } catch {
    return EMPTY_HAKKIMIZDA_CONTENT;
  }
}

function writeCachedHakkimizda(values: HakkimizdaContent) {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
  } catch {
    // Depolama erişilemezse sessizce geçilir
  }
}

export default function Hakkimizda() {
  const [content, setContent] = useState<HakkimizdaContent>(() =>
    readCachedHakkimizda()
  );
  const sectionRef = useRef<HTMLElement | null>(null);
  const sliderFrameRef = useRef<HTMLDivElement | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [sliderSize, setSliderSize] = useState<SliderSize>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    let active = true;

    const loadHakkimizdaData = async () => {
      try {
        const res = await fetch(`/api/hakkimizda-route?_t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;

        const result = (await res.json()) as {
          ok?: boolean;
          data?: Partial<HakkimizdaContent>;
        };

        if (active && result.ok && result.data) {
          setContent((prev) => {
            const next = normalizeHakkimizdaContent(result.data, prev);
            writeCachedHakkimizda(next);
            return next;
          });
        }
      } catch {
        // Ağ hatasında mevcut veriler korunur
      }
    };

    loadHakkimizdaData();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const target = sectionRef.current;
    if (!target) return;

    if (typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -60px 0px",
      }
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const frame = sliderFrameRef.current;
    if (!frame) return;

    const updateSize = () => {
      const rect = frame.getBoundingClientRect();
      setSliderSize((prev) =>
        prev.width === Math.round(rect.width) &&
        prev.height === Math.round(rect.height)
          ? prev
          : {
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            }
      );
    };

    updateSize();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateSize);
      return () => window.removeEventListener("resize", updateSize);
    }

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(frame);

    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (isPaused || isDragging) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % aboutSlides.length);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [isPaused, isDragging]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (dragStartXRef.current !== null) {
      const deltaX = e.clientX - dragStartXRef.current;
      const threshold = 45;
      if (deltaX <= -threshold) {
        setActiveIndex((prev) => (prev + 1) % aboutSlides.length);
      } else if (deltaX >= threshold) {
        setActiveIndex(
          (prev) => (prev - 1 + aboutSlides.length) % aboutSlides.length
        );
      }
    }

    dragStartXRef.current = null;
    setIsDragging(false);
  };

  const ambilightStyle = {
    ...(sliderSize.width > 0 ? { "--slider-w": `${sliderSize.width}px` } : {}),
    ...(sliderSize.height > 0
      ? { "--slider-h": `${sliderSize.height}px` }
      : {}),
  } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      id="hakkimizda"
      aria-labelledby="hakkimizda-heading"
      className={`hakkimizda-section relative w-full overflow-x-clip px-6 pt-16 pb-16 text-[#18181B] sm:px-10 sm:pt-20 sm:pb-20 lg:px-16 lg:pt-24 lg:pb-24 xl:px-20 ${
        isVisible ? "is-visible" : ""
      }`}
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Üst Başlık Alanı */}
        <div className="flex flex-col justify-between gap-8 pb-10 md:flex-row md:items-end md:pb-12">
          <h2
            id="hakkimizda-heading"
            style={{ "--reveal-delay": "60ms" } as CSSProperties}
            className="hakkimizda-reveal hakkimizda-display text-3xl font-medium tracking-[-0.03em] text-[#18181B]/95 sm:text-5xl"
          >
            {content.headingPrefix}{" "}
            <span className="text-[#650826]">{content.headingAccent}</span>
          </h2>

          <p
            style={{ "--reveal-delay": "150ms" } as CSSProperties}
            className="hakkimizda-reveal max-w-md text-xs leading-relaxed text-[#18181B]/65 sm:text-sm"
          >
            {content.sectionDescription}
          </p>
        </div>

        {/* Hakkımızda Paragraf Alanı */}
        <div
          style={{ "--reveal-delay": "180ms" } as CSSProperties}
          className="hakkimizda-reveal hakkimizda-glass-surface rounded-[30px] p-7 sm:p-9"
        >
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 md:gap-10">
            <p
              style={{ "--text-delay": "240ms" } as CSSProperties}
              className="hakkimizda-text-reveal text-sm leading-relaxed text-[#18181B]/78 sm:text-[15px]"
            >
              {content.paragraphLeft}
            </p>
            <p
              style={{ "--text-delay": "330ms" } as CSSProperties}
              className="hakkimizda-text-reveal text-sm leading-relaxed text-[#18181B]/78 sm:text-[15px]"
            >
              {content.paragraphRight}
            </p>
          </div>
        </div>

        {/* Slider Genişlik ve Yüksekliğine Göre Orantılı Ambilight Katmanı */}
        <div
          style={{ "--reveal-delay": "240ms" } as CSSProperties}
          className="hakkimizda-reveal relative mt-10 sm:mt-12"
        >
          <div
            aria-hidden="true"
            style={ambilightStyle}
            className="hakkimizda-ambilight-mirror pointer-events-none absolute -z-0"
          >
            {aboutSlides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <img
                  key={`glow-${slide.code}`}
                  src={slide.src}
                  alt=""
                  draggable={false}
                  className={`hakkimizda-ambilight-img absolute inset-0 h-full w-full rounded-[15px] object-cover ${
                    isActive ? "is-active" : ""
                  }`}
                />
              );
            })}
          </div>

          <div
            ref={sliderFrameRef}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`hakkimizda-slider-frame relative z-10 aspect-[16/10] w-full overflow-hidden rounded-[15px] select-none sm:aspect-[16/9] ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {aboutSlides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <img
                  key={slide.code}
                  src={slide.src}
                  alt={slide.alt}
                  draggable={false}
                  className={`hakkimizda-fade-slide absolute inset-0 h-full w-full rounded-[15px] object-cover ${
                    isActive ? "is-active" : ""
                  }`}
                />
              );
            })}

            {/* Resmin Altına Gömülü Kapsülsüz Bilgi & Nokta Katmanı */}
            <div className="hakkimizda-embedded-overlay pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-4 px-5 pt-14 pb-5 sm:px-8 sm:pt-16 sm:pb-7">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium tracking-[-0.01em] text-white sm:text-sm">
                  {content.overlayCaption}
                </span>
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                {aboutSlides.map((slide, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={slide.code}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`${slide.code} numaralı fotoğrafa geç`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isCurrent
                          ? "w-7 bg-white"
                          : "w-2 bg-white/40 hover:bg-white/70"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}