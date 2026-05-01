"use client";

export function AppLayout({
  sidebar,
  header,
  children
}: {
  sidebar: React.ReactNode;
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-[1720px] gap-5 px-3 py-3 sm:px-4 sm:py-4 lg:gap-7 lg:px-6 xl:px-7">
        {sidebar}
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1320px] space-y-5 lg:space-y-6">
            {header}
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
