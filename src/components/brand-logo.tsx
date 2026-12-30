import React from "react";

interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 24, text: "text-[15px]" },
  md: { icon: 30, text: "text-[17px]" },
  lg: { icon: 40, text: "text-[22px]" },
};

export function BrandLogo({
  size = "md",
  showWordmark = true,
  className = "",
}: BrandLogoProps) {
  const { icon, text } = SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M8 14C8 10.6863 10.6863 8 14 8H28.5V22.5C28.5 25.8137 25.8137 28.5 22.5 28.5H8V14Z"
          fill="#0F172A"
        />
        <path
          d="M35.5 8H50C53.3137 8 56 10.6863 56 14V28.5H41.5C38.1863 28.5 35.5 25.8137 35.5 22.5V8Z"
          fill="#C26D2D"
        />
        <path
          d="M8 35.5H22.5C25.8137 35.5 28.5 38.1863 28.5 41.5V56H14C10.6863 56 8 53.3137 8 50V35.5Z"
          fill="#475569"
        />
        <path
          d="M35.5 41.5C35.5 38.1863 38.1863 35.5 41.5 35.5H56V50C56 53.3137 53.3137 56 50 56H35.5V41.5Z"
          fill="#15803D"
        />
        <circle cx="32" cy="32" r="5" fill="#FAF9F6" />
        <circle cx="32" cy="32" r="2.2" fill="#0F172A" />
      </svg>
      {showWordmark && (
        <span className={`${text} font-semibold tracking-[-0.03em] text-[#0F172A]`}>
          Ready<span className="text-[#C26D2D]">.</span>or Not
        </span>
      )}
    </span>
  );
}
