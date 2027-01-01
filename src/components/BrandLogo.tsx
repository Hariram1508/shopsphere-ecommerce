"use client";

import { useId } from "react";
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  badge?: string;
  showWordmark?: boolean;
  className?: string;
}

export function ShopSphereIcon({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const gradId = `ss-mark-${useId().replace(/:/g, "")}`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="6"
          y1="4"
          x2="58"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#15803D" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${gradId})`} />
      <path
        d="M23 24V20C23 15.0294 27.0294 11 32 11C36.9706 11 41 15.0294 41 20V24"
        stroke="#FFFFFF"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M16.5 23.5H47.5L45 47C44.7 49.8 42.3 52 39.5 52H24.5C21.7 52 19.3 49.8 19 47L16.5 23.5Z"
        fill="#FFFFFF"
      />
      <circle cx="32" cy="37.5" r="8.5" stroke="#16A34A" strokeWidth="2.6" />
      <ellipse cx="32" cy="37.5" rx="4" ry="8.5" stroke="#16A34A" strokeWidth="2.2" />
      <path
        d="M24 37.5H40"
        stroke="#16A34A"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function BrandLogo({
  href = "/",
  size = "md",
  badge,
  showWordmark = true,
  className = "",
}: BrandLogoProps) {
  const iconSize = size === "sm" ? 28 : size === "lg" ? 40 : 34;
  const textClass =
    size === "sm"
      ? "text-2xl"
      : size === "lg"
      ? "text-4xl"
      : "text-2xl sm:text-3xl";

  const content = (
    <span className={`inline-flex shrink-0 items-center gap-2.5 ${className}`}>
      <ShopSphereIcon
        size={iconSize}
        className="rounded-lg shadow-sm transition-transform group-hover:scale-105"
      />
      {showWordmark && (
        <span
          className={`flex items-center font-semibold tracking-tight text-slate-700 ${textClass}`}
        >
          <span className="text-green-600">shop</span>sphere
          <span className="text-green-600">.</span>
          {badge && (
            <span className="ml-1.5 -mt-3 rounded-full bg-green-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              {badge}
            </span>
          )}
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="group inline-flex shrink-0 items-center">
      {content}
    </Link>
  );
}
