"use client";

import { Toaster as Sonner } from "sonner";

/// 색은 앱 토큰을 따라가므로 라이트·다크 전환을 따로 받지 않는다.
export function Toaster() {
  return (
    <Sonner
      position="top-center"
      offset={{ top: 54 }}
      duration={4000}
      richColors
      style={
        {
          "--normal-bg": "var(--color-surface)",
          "--normal-text": "var(--color-text)",
          "--normal-border": "var(--color-line)",
          "--success-bg": "var(--color-surface)",
          "--success-text": "var(--color-text)",
          "--success-border": "var(--color-line)",
          "--error-bg": "var(--color-danger-soft)",
          "--error-text": "var(--color-danger)",
          "--error-border": "var(--color-line)",
          fontFamily: "inherit",
        } as React.CSSProperties
      }
      icons={{
        success: (
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-accent" aria-hidden="true">
            <circle cx="8" cy="8" r="6.25" />
            <path d="M5.4 8.2l1.8 1.8 3.4-3.7" />
          </svg>
        ),
        error: (
          <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <circle cx="8" cy="8" r="6.25" />
            <path d="M8 4.9v3.7M8 11v.1" />
          </svg>
        ),
      }}
      toastOptions={{
        classNames: {
          toast: "!rounded-xl !text-body-sm !shadow-card-lg",
          actionButton:
            "!rounded-lg !bg-accent !px-2.5 !text-caption !font-semibold !text-on-accent hover:!bg-accent-deep",
        },
      }}
    />
  );
}
