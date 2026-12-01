// app/dashboard/Skeletons.tsx
// Plain presentational components (no hooks), so they work in server and client trees.

function Sk({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-md bg-sage-200/70 ${className}`} />
  );
}

function SkPanel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-sage-200 glass bg-surface/60 ${className}`}
    >
      {children}
    </div>
  );
}

function SkPanelHeader() {
  return (
    <div className="flex items-center gap-3 border-b border-sage-200 px-5 py-4">
      <Sk className="h-9 w-9 rounded-lg" />
      <div className="space-y-2">
        <Sk className="h-3.5 w-40" />
        <Sk className="h-3 w-56" />
      </div>
    </div>
  );
}

function SkKpi() {
  return (
    <SkPanel className="space-y-4 p-5">
      <div className="flex items-start justify-between">
        <div className="space-y-2.5">
          <Sk className="h-3.5 w-24" />
          <Sk className="h-7 w-36" />
        </div>
        <Sk className="h-10 w-10 rounded-lg" />
      </div>
      <Sk className="h-3 w-40" />
    </SkPanel>
  );
}

function SkRow() {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3.5">
      <div className="space-y-2">
        <Sk className="h-3.5 w-44" />
        <Sk className="h-3 w-28" />
      </div>
      <Sk className="h-3.5 w-24" />
    </div>
  );
}

function Overview() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <SkKpi key={i} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <SkPanel className="xl:col-span-3">
          <SkPanelHeader />
          <div className="grid grid-cols-1 gap-x-8 gap-y-6 p-5 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2.5">
                <div className="flex justify-between">
                  <Sk className="h-3.5 w-28" />
                  <Sk className="h-3.5 w-10" />
                </div>
                <Sk className="h-2 w-full rounded-full" />
                <Sk className="h-3 w-40" />
              </div>
            ))}
          </div>
        </SkPanel>
        <SkPanel className="xl:col-span-2">
          <SkPanelHeader />
          <div className="space-y-5 p-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <Sk className="h-3.5 w-28" />
                  <Sk className="h-3.5 w-24" />
                </div>
                <Sk className="h-1.5 w-full rounded-full" />
              </div>
            ))}
          </div>
        </SkPanel>
      </div>
      <SkPanel>
        <SkPanelHeader />
        <div className="space-y-4 p-5">
          <Sk className="h-9 w-3/4" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Sk key={i} className="h-16 w-full" />
            ))}
          </div>
          <Sk className="h-64 w-full" />
        </div>
      </SkPanel>
      <SkPanel>
        <SkPanelHeader />
        <div className="p-5">
          <Sk className="h-72 w-full" />
        </div>
      </SkPanel>
    </div>
  );
}

function Analytics() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Sk className="h-6 w-52" />
        <Sk className="h-3.5 w-80" />
      </div>
      <SkPanel>
        <SkPanelHeader />
        <div className="space-y-4 p-5">
          <Sk className="h-9 w-3/4" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Sk key={i} className="h-16 w-full" />
            ))}
          </div>
          <Sk className="h-64 w-full" />
        </div>
      </SkPanel>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <SkPanel key={i} className="flex items-center justify-between p-4">
            <div className="space-y-2.5">
              <Sk className="h-3.5 w-32" />
              <Sk className="h-6 w-28" />
            </div>
            <Sk className="h-10 w-10 rounded-lg" />
          </SkPanel>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <SkPanel key={i}>
            <div className="space-y-2 border-b border-sage-200 px-5 py-4">
              <Sk className="h-3.5 w-40" />
              <Sk className="h-3 w-56" />
            </div>
            <div className="flex flex-col items-center gap-5 p-5">
              <Sk className="h-48 w-48 rounded-full" />
              <div className="w-full space-y-2.5">
                <Sk className="h-4 w-full" />
                <Sk className="h-4 w-full" />
                <Sk className="h-4 w-3/4" />
              </div>
            </div>
          </SkPanel>
        ))}
      </div>
      <SkPanel>
        <div className="space-y-2 border-b border-sage-200 px-5 py-4">
          <Sk className="h-3.5 w-36" />
          <Sk className="h-3 w-72" />
        </div>
        <div className="p-5">
          <Sk className="h-80 w-full" />
        </div>
      </SkPanel>
    </div>
  );
}

function Budgets() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Sk className="h-6 w-44" />
        <Sk className="h-3.5 w-64" />
      </div>
      <SkPanel className="space-y-4 p-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2.5">
              <Sk className="h-3.5 w-28" />
              <Sk className="h-6 w-32" />
            </div>
          ))}
        </div>
        <Sk className="h-2 w-full rounded-full" />
      </SkPanel>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <SkPanel>
          <SkPanelHeader />
          <div className="space-y-5 p-5">
            <Sk className="h-10 w-full" />
            <Sk className="h-10 w-full" />
            <Sk className="h-10 w-full" />
          </div>
        </SkPanel>
        <SkPanel className="xl:col-span-2">
          <SkPanelHeader />
          <div className="divide-y divide-sage-200/70">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-3 px-5 py-4">
                <div className="flex justify-between">
                  <Sk className="h-4 w-40" />
                  <Sk className="h-4 w-32" />
                </div>
                <Sk className="h-2 w-full rounded-full" />
                <div className="flex justify-between">
                  <Sk className="h-3 w-16" />
                  <Sk className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        </SkPanel>
      </div>
    </div>
  );
}

function Transactions() {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
      <div className="space-y-6">
        <SkPanel>
          <SkPanelHeader />
          <div className="space-y-5 p-5">
            <Sk className="h-10 w-full" />
            <Sk className="h-10 w-full" />
            <Sk className="h-10 w-full" />
            <Sk className="h-10 w-full" />
            <Sk className="h-10 w-full rounded-lg" />
          </div>
        </SkPanel>
        <SkPanel>
          <SkPanelHeader />
          <div className="space-y-4 p-5">
            <Sk className="h-8 w-full" />
            <Sk className="h-10 w-full rounded-lg" />
          </div>
        </SkPanel>
      </div>
      <SkPanel className="lg:col-span-2">
        <div className="flex items-start justify-between gap-4 border-b border-sage-200 px-5 py-4">
          <div className="space-y-2">
            <Sk className="h-3.5 w-32" />
            <Sk className="h-3 w-64" />
          </div>
          <Sk className="h-6 w-14" />
        </div>
        <div className="flex gap-3 border-b border-sage-200 px-5 py-4">
          <Sk className="h-10 flex-1" />
          <Sk className="h-10 w-36" />
        </div>
        <div className="divide-y divide-sage-200/70">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <SkRow key={i} />
          ))}
        </div>
      </SkPanel>
    </div>
  );
}

function Settings() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <Sk className="h-6 w-48" />
        <Sk className="h-3.5 w-64" />
      </div>
      {[0, 1, 2].map((i) => (
        <SkPanel key={i}>
          <SkPanelHeader />
          <div className="space-y-5 p-5">
            <Sk className="h-10 w-full" />
            <Sk className="h-10 w-full" />
          </div>
        </SkPanel>
      ))}
    </div>
  );
}

export function TabSkeleton({ tab }: { tab: string }) {
  return (
    <div role="status" aria-busy="true" aria-label="Loading">
      <span className="sr-only">Loading…</span>
      {tab === "analytics" ? (
        <Analytics />
      ) : tab === "budgets" ? (
        <Budgets />
      ) : tab === "transactions" ? (
        <Transactions />
      ) : tab === "settings" ? (
        <Settings />
      ) : (
        <Overview />
      )}
    </div>
  );
}
