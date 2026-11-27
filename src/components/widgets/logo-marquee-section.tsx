"use client";

import React from "react";
import Image from "next/image";

export interface LogoShowcaseItem {
  name: string;
  src: string;
  alt: string;
}

export const TRUSTED_EXHIBITION_LOGOS: LogoShowcaseItem[] = [
  {
    name: "Gulfood",
    src: "/assets/aistudio/image_c132efb5.png",
    alt: "Gulfood global food and hospitality trade exhibition logo",
  },
  {
    name: "Anuga",
    src: "/assets/aistudio/image_4555373f.png",
    alt: "Anuga international food and beverage trade fair logo",
  },
  {
    name: "GITEX Global",
    src: "/assets/aistudio/image_ec77bf60.png",
    alt: "GITEX Global technology and AI exhibition logo",
  },
  {
    name: "LogiMAT",
    src: "/assets/aistudio/image_35b22d92.png",
    alt: "LogiMAT international intralogistics and supply chain trade fair logo",
  },
  {
    name: "Canton Fair",
    src: "/assets/aistudio/image_687bac0d.png",
    alt: "Canton Fair China Import and Export Fair exhibition logo",
  },
  {
    name: "IITF",
    src: "/assets/aistudio/image_a123f41a.png",
    alt: "IITF India International Trade Fair exhibition logo",
  },
  {
    name: "ITMA",
    src: "/assets/aistudio/image_82684626.png",
    alt: "ITMA international textile and garment technology exhibition logo",
  },
  {
    name: "SEMICON Taiwan",
    src: "/assets/aistudio/image_4e44eda9.png",
    alt: "SEMICON Taiwan semiconductor industry exhibition logo",
  },
  {
    name: "Fabtech",
    src: "/assets/aistudio/image_767c38f6.png",
    alt: "Fabtech metal forming, fabricating and manufacturing exhibition logo",
  },
];

interface LogoMarqueeSectionProps {
  title?: string;
  logos?: LogoShowcaseItem[];
  durationSeconds?: number;
}

function LogoCard({ item }: { item: LogoShowcaseItem }) {
  return (
    <div
      className="group/logo flex-shrink-0 w-[162px] sm:w-[196px] lg:w-[216px] h-[96px] sm:h-[104px] lg:h-[110px] bg-white border border-neutral-300 px-5 py-3 flex items-center justify-center transition-all duration-300 ease-out hover:border-neutral-400 hover:shadow-md"
    >
      <Image
        src={item.src}
        alt={item.alt}
        width={200}
        height={90}
        loading="eager"
        referrerPolicy="no-referrer"
        className="max-h-[66px] sm:max-h-[72px] lg:max-h-[76px] w-auto h-auto max-w-full object-contain transition-transform duration-300 ease-out group-hover/logo:scale-105"
      />
    </div>
  );
}

export function LogoMarqueeSection({
  title = "Trusted Exhibition of Global Business",
  logos = TRUSTED_EXHIBITION_LOGOS,
  durationSeconds = 34,
}: LogoMarqueeSectionProps) {
  if (!logos || logos.length === 0) return null;

  return (
    <section
      aria-label={title}
      className="py-10 sm:py-12 bg-white dark:bg-background border-b border-border/50 overflow-x-clip"
    >
      <div className="container mx-auto px-4 max-w-[1400px]">
        {/* Editorial header matching reference screenshot and CXO Articles section */}
        <div className="flex items-end justify-between border-b-2 border-foreground mb-6">
          <h2 className="bg-foreground text-background px-4 py-1.5 text-base md:text-lg font-bold font-serif tracking-tight">
            {title}
          </h2>
        </div>

        {/* Seamless infinite horizontal marquee */}
        <div
          className="marquee-container relative w-full overflow-hidden py-1"
          role="region"
          aria-label={`${title} logo showcase`}
        >
          <div
            className="marquee-track"
            style={{ animationDuration: `${durationSeconds}s` }}
          >
            <div className="flex flex-shrink-0 items-center gap-3 sm:gap-4 pr-3 sm:pr-4">
              {logos.map((item) => (
                <LogoCard key={`primary-${item.name}`} item={item} />
              ))}
            </div>
            <div
              className="marquee-duplicate-group flex flex-shrink-0 items-center gap-3 sm:gap-4 pr-3 sm:pr-4"
              aria-hidden="true"
            >
              {logos.map((item) => (
                <LogoCard key={`duplicate-${item.name}`} item={item} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
