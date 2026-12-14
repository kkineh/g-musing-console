"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const STORAGE_KEY = "sidebar-collapsed";
const DESKTOP_QUERY = "(min-width: 1024px)";

type SidebarState = {
  /// lg 이상: 사이드바를 숨겼는지. 새로고침해도 유지된다.
  collapsed: boolean;
  /// 지금 눈에 보이는 모양이 아이콘 레일인지. 접힌 상태여도 마우스를 올리면 false.
  rail: boolean;
  setHovered: (hovered: boolean) => void;
  /// lg 미만: 오버레이 드로어가 열렸는지. 페이지 이동 시 닫힌다.
  drawerOpen: boolean;
  closeDrawer: () => void;
  toggle: () => void;
};

const SidebarContext = createContext<SidebarState | null>(null);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hovered, setHoveredRaw] = useState(false);
  /// 토글로 접은 직후에는 마우스가 아직 사이드바 위에 있으므로, 벗어날 때까지
  /// 호버 확장을 막아야 접힌 게 눈에 보인다.
  const [hoverBlocked, setHoverBlocked] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(localStorage.getItem(STORAGE_KEY) === "1");
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const setHovered = useCallback(
    (next: boolean) => {
      if (next) {
        if (!hoverBlocked) setHoveredRaw(true);
      } else {
        setHoveredRaw(false);
        setHoverBlocked(false);
      }
    },
    [hoverBlocked],
  );

  const toggle = useCallback(() => {
    if (window.matchMedia(DESKTOP_QUERY).matches) {
      setCollapsed((prev) => {
        localStorage.setItem(STORAGE_KEY, prev ? "0" : "1");
        return !prev;
      });
      setHoveredRaw(false);
      setHoverBlocked(true);
    } else {
      setDrawerOpen((prev) => !prev);
    }
  }, []);

  return (
    <SidebarContext.Provider
      value={{
        collapsed,
        rail: collapsed && !hovered,
        setHovered,
        drawerOpen,
        closeDrawer,
        toggle,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar must be used inside SidebarProvider");
  return ctx;
}

/// 접고 펼 때 아이콘이 움직이지 않도록(Chrome 세로 탭처럼) 항목 레이아웃은 상태와
/// 무관하게 고정하고, 바뀌는 건 aside 폭과 라벨 투명도뿐이다. 안쪽은 항상 236px로
/// 그려 두고 aside가 잘라 보여준다. lg 이상에서 aside는 항상 fixed이고, 본문 자리는
/// 같은 속도로 폭이 변하는 스페이서가 지킨다 — 호버로 펼쳐질 때는 스페이서가 그대로라
/// 본문을 밀지 않고 위에 뜬다. lg 미만은 오버레이 드로어.
export function SidebarFrame({ children }: { children: React.ReactNode }) {
  const { collapsed, rail, setHovered, drawerOpen, closeDrawer } = useSidebar();

  return (
    <>
      {drawerOpen && (
        <div
          onClick={closeDrawer}
          aria-hidden
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}
      <div
        aria-hidden
        className={`sidebar-motion hidden shrink-0 lg:block ${
          collapsed ? "w-[60px]" : "w-[236px]"
        }`}
      />
      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={[
          "fixed inset-y-0 left-0 z-40 h-screen w-[236px] overflow-hidden border-r border-line-soft bg-surface sidebar-motion",
          "lg:translate-x-0",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
          collapsed && rail ? "lg:w-[60px]" : "",
          collapsed && !rail ? "lg:shadow-card-lg" : "",
        ].join(" ")}
      >
        <div className="flex h-full w-[236px] flex-col">{children}</div>
      </aside>
    </>
  );
}

/// 라벨처럼 레일에서 가려야 하는 요소에 붙인다. 자리는 그대로 두고 투명하게만 만든다.
export const RAIL_FADE = "sidebar-motion";

export function SidebarToggle() {
  const { toggle, collapsed } = useSidebar();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={collapsed ? "사이드바 펼치기" : "사이드바 접기"}
      className="grid size-[30px] shrink-0 place-items-center rounded-lg text-text-3 hover:bg-surface-3 hover:text-text"
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="size-4"
      >
        <rect x="2" y="3" width="12" height="10" rx="1.5" />
        <path d="M6 3v10" />
      </svg>
    </button>
  );
}
