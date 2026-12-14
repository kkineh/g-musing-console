"use client";

import { usePathname } from "next/navigation";
import { NavItems } from "./sidebar";
import {
  SidebarFrame,
  SidebarToggle,
  useSidebar,
} from "./sidebar-state";

const ITEMS = [
  {
    href: "/",
    label: "홈으로",
    icon: <path d="M10 3L5 8l5 5" />,
  },
  {
    href: "/settings",
    label: "내 설정",
    icon: (
      <>
        <path d="M2 5h5.5M12.5 5H14M2 11h1.5M8.5 11H14" />
        <circle cx="10" cy="5" r="1.8" />
        <circle cx="6" cy="11" r="1.8" />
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
          className={`whitespace-nowrap text-body-sm font-semibold text-text-2 ${rail ? "lg:invisible" : ""}`}
        >
          마이페이지
        </span>
        <span className={`ml-auto ${rail ? "lg:invisible" : ""}`}>
          <SidebarToggle />
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
        <NavItems items={ITEMS} pathname={pathname} />
      </nav>
    </SidebarFrame>
  );
}
