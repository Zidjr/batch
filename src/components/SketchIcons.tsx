import React from "react";

interface IconProps {
  className?: string;
}

export function SketchHoodieIcon({ className = "w-10 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 14c2.5-5 17.5-5 20 0l10 8-5 11-5-3v24H22V30l-5 3-5-11 10-8Z" />
      <path d="M24 15c3 4 13 4 16 0" />
      <path d="M29 22v7M35 22v6" />
      <path d="M25 40h14l2 8H23l2-8Z" />
    </svg>
  );
}

export function SketchRulerIcon({ className = "w-10 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="10" y="22" width="44" height="20" rx="2" />
      <path d="M18 22v7M26 22v5M34 22v7M42 22v5M48 22v7" />
    </svg>
  );
}

export function SketchUploadIcon({ className = "w-10 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M32 42V14" />
      <path d="M22 24l10-10 10 10" />
      <path d="M14 42v8h36v-8" />
    </svg>
  );
}

export function SketchProofStampIcon({ className = "w-10 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="12" y="14" width="40" height="36" rx="4" />
      <path d="M22 33l7 7 14-16" />
    </svg>
  );
}

export function SketchGroupIcon({ className = "w-10 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="32" cy="22" r="6" />
      <path d="M20 46c1-8 23-8 24 0" />
      <circle cx="17" cy="26" r="4" />
      <path d="M9 46c.5-5 7-6 10-4" />
      <circle cx="47" cy="26" r="4" />
      <path d="M55 46c-.5-5-7-6-10-4" />
    </svg>
  );
}

export function SketchBoxIcon({ className = "w-10 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 22l20-9 20 9v21l-20 9-20-9V22Z" />
      <path d="M12 22l20 9 20-9M32 31v21" />
    </svg>
  );
}

export function SketchMessageIcon({ className = "w-10 h-10" }: IconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 16h40v28H26l-10 8v-8h-4V16Z" />
      <path d="M22 27h20M22 34h13" />
    </svg>
  );
}
