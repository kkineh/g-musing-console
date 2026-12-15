"use client";

import { usePathname } from "next/navigation";
import { NavItems } from "./sidebar";
import {
  RAIL_FADE,
  SidebarFrame,
  SidebarToggle,
  useSidebar,
} from "./sidebar-state";

const ITEMS = [
  {
    href: "/",
    label: "콘솔로 돌아가기",
    icon: <path d="M10 3L5 8l5 5" />,
  },
  {
    href: "/settings",
    label: "내 설정",
    icon: (
      <>
        <circle cx="8" cy="8" r="2.2" />
        <path d="M8 1.8v1.6M8 12.6v1.6M14.2 8h-1.6M3.4 8H1.8M12.4 3.6l-1.1 1.1M4.7 11.3l-1.1 1.1M12.4 12.4l-1.1-1.1M4.7 4.7L3.6 3.6" />
      </>
    ),
  },
];

export function AccountSidebar() {
  const pathname = usePathname();
  const { rail } = useSidebar();

  return (
    <SidebarFrame>
      <div className="flex h-[52px] shrink-0 items-center border-b border-line-soft pr-[14.5px] pl-[22px]">
        <span
          className={`whitespace-nowrap text-body-sm font-semibold text-text-2 ${RAIL_FADE} ${rail ? "lg:opacity-0" : ""}`}
        >
          마이페이지
        </span>
        <span className={`ml-auto ${RAIL_FADE} ${rail ? "lg:invisible lg:opacity-0" : ""}`}>
          <SidebarToggle />
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
        <NavItems items={ITEMS} pathname={pathname} />
      </nav>
    </SidebarFrame>
  );
}
