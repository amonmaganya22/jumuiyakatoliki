"use client";

type CustomLoaderProps = {
  locale?: "sw" | "en" | "fr" | "la";
  status?: string;
  accentColor?: string;
  compact?: boolean;
};

const localizedStatus = {
  sw: "Inapakia taarifa...",
  en: "Loading...",
  fr: "Chargement...",
  la: "Onus imponitur...",
};

export function CustomLoader({
  locale = "sw",
  status,
  accentColor = "#0F2942",
  compact = false,
}: CustomLoaderProps) {
  return (
    <div
      className={
        compact
          ? "inline-flex items-center gap-2"
          : "flex min-h-48 flex-col items-center justify-center gap-4 text-center"
      }
      role="status"
      aria-live="polite"
      aria-label={status ?? localizedStatus[locale]}
    >
      <svg
        aria-hidden="true"
        className={compact ? "h-5 w-5 animate-pulse" : "h-16 w-16 animate-pulse"}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ color: accentColor }}
      >
        <path
          d="M32 7V57M20 20H44M16 57H48"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M20 57V43L32 31L44 43V57M24 57V45L32 37L40 45V57"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={
          compact
            ? "text-sm font-semibold"
            : "text-base font-semibold text-slate-900"
        }
      >
        {status ?? localizedStatus[locale]}
      </span>
    </div>
  );
}
