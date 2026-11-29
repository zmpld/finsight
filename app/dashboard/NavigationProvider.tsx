// app/dashboard/NavigationProvider.tsx
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  useTransition,
} from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { TabSkeleton } from "./Skeletons";

type NavContextValue = {
  /** The tab being loaded, or null when nothing is loading */
  pendingTab: string | null;
  isPending: boolean;
  /** Navigate inside the dashboard and show a skeleton until the new data arrives */
  navigate: (href: string, tab: string) => void;
};

const NavContext = createContext<NavContextValue>({
  pendingTab: null,
  isPending: false,
  navigate: () => {},
});

export const useDashboardNav = () => useContext(NavContext);

export function DashboardNavProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [target, setTarget] = useState<string | null>(null);

  const navigate = useCallback(
    (href: string, tab: string) => {
      setTarget(tab);
      // Keeping the push inside a transition makes isPending true until the new page is ready
      startTransition(() => {
        router.push(href, { scroll: false });
      });
    },
    [router],
  );

  return (
    <NavContext.Provider
      value={{ pendingTab: isPending ? target : null, isPending, navigate }}
    >
      {isPending && <div aria-hidden="true" className="nav-progress" />}
      {children}
    </NavContext.Provider>
  );
}

/**
 * Wraps the tab content. While a tab or period change is loading, the old content is
 * hidden (not unmounted, so typed search text and similar state survive a refresh)
 * and a skeleton that mirrors the target tab is shown instead.
 */
export function PendingContent({ children }: { children: ReactNode }) {
  const { isPending, pendingTab } = useDashboardNav();
  const showSkeleton = isPending && pendingTab !== null;

  return (
    <>
      {showSkeleton && <TabSkeleton tab={pendingTab} />}
      <div className={showSkeleton ? "hidden" : undefined}>{children}</div>
    </>
  );
}
