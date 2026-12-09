import React from "react";

interface SwissSectionUnderlayProps {
  testId?: string;
}

export function SwissSectionUnderlay({
  testId = "swiss-section-underlay",
}: SwissSectionUnderlayProps) {
  return (
    <div
      data-testid={testId}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 opacity-75"
      style={{
        backgroundImage: "url('/brand/pattern-swiss-grid.svg')",
        backgroundRepeat: "repeat",
        backgroundSize: "96px 96px",
        maskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 10%, rgba(0,0,0,1) 90%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,1) 10%, rgba(0,0,0,1) 90%, transparent 100%)",
      }}
    />
  );
}

export function SwissDividerBand() {
  return (
    <div
      data-testid="swiss-pattern-band"
      aria-hidden="true"
      className="w-full h-12 sm:h-14 border-y border-carbon/15 bg-cream-white"
      style={{
        backgroundImage: "url('/brand/pattern-swiss-grid.svg')",
        backgroundRepeat: "repeat",
        backgroundSize: "96px 96px",
        backgroundPosition: "center",
      }}
    />
  );
}

interface SwissPageHeaderProps {
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function SwissPageHeader({
  maxWidthClass = "max-w-6xl",
  children,
}: SwissPageHeaderProps) {
  return (
    <header
      data-testid="swiss-page-header"
      className="relative w-full overflow-hidden border-b border-carbon/15 bg-cream-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-80"
        style={{
          backgroundImage: "url('/brand/pattern-swiss-grid.svg')",
          backgroundRepeat: "repeat",
          backgroundSize: "96px 96px",
        }}
      />
      <div
        className={`relative z-10 ${maxWidthClass} mx-auto px-4 sm:px-6 py-10 sm:py-14`}
      >
        <div className="bg-cream-white/95 border border-carbon/10 rounded-[6px] p-5 sm:p-7 space-y-3">
          {children}
        </div>
      </div>
    </header>
  );
}
