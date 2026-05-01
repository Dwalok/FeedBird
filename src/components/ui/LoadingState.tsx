"use client";

export function LoadingState({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-5">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="surface-card animate-pulse overflow-hidden p-6"
        >
          <div className="flex flex-col gap-5 lg:flex-row">
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-panelAlt/80" />
                <div className="space-y-2">
                  <div className="h-4 w-40 rounded-full bg-panelAlt/80" />
                  <div className="h-3 w-24 rounded-full bg-panelAlt/70" />
                </div>
              </div>
              <div className="h-7 w-4/5 rounded-full bg-panelAlt/80" />
              <div className="space-y-2">
                <div className="h-4 w-full rounded-full bg-panelAlt/70" />
                <div className="h-4 w-11/12 rounded-full bg-panelAlt/70" />
                <div className="h-4 w-2/3 rounded-full bg-panelAlt/70" />
              </div>
              <div className="flex gap-2">
                <div className="h-8 w-20 rounded-full bg-panelAlt/70" />
                <div className="h-8 w-24 rounded-full bg-panelAlt/70" />
                <div className="h-8 w-16 rounded-full bg-panelAlt/70" />
              </div>
            </div>
            <div className="h-48 rounded-[24px] bg-panelAlt/80 lg:w-64" />
          </div>
        </div>
      ))}
    </div>
  );
}
