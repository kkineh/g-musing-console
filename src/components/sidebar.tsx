"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarWikiItem } from "./sidebar-wiki-item";
import {
  RAIL_FADE,
  SidebarFrame,
  SidebarToggle,
  useSidebar,
} from "./sidebar-state";
import { ThemeToggle } from "./theme-toggle";

const WORKSPACE = [
  {
    href: "/",
    label: "질의",
    icon: (
      <path d="M2 8c0-3.3 2.7-6 6-6s6 2.7 6 6-2.7 6-6 6c-.9 0-1.8-.2-2.5-.6L2 14l1-3.3C2.4 9.8 2 8.9 2 8z" />
    ),
  },
  {
    href: "/history",
    label: "처리 이력",
    icon: (
      <>
        <circle cx="8" cy="8" r="6" />
        <path d="M8 4.5V8l2.6 1.6" />
      </>
    ),
  },
];

const ADMIN = [
  {
    href: "/admin",
    label: "대시보드",
    icon: (
      <>
        <rect x="2" y="2.5" width="5" height="5" rx="1" />
        <rect x="9" y="2.5" width="5" height="5" rx="1" />
        <rect x="2" y="9" width="5" height="4.5" rx="1" />
        <rect x="9" y="9" width="5" height="4.5" rx="1" />
      </>
    ),
  },
  {
    href: "/score",
    label: "채점 대기",
    icon: <path d="M3 13.5V9M8 13.5V4.5M13 13.5V7" />,
  },
  {
    href: "/admin/users",
    label: "계정 관리",
    icon: (
      <>
        <circle cx="6" cy="5.5" r="2.3" />
        <path d="M1.8 13.5c.5-2.6 2.2-4 4.2-4s3.7 1.4 4.2 4" />
        <circle cx="11.5" cy="5.8" r="1.7" />
        <path d="M10.5 9.7c1.6.2 2.9 1.5 3.3 3.8" />
      </>
    ),
  },
  {
    href: "/admin/companies",
    label: "회원사 관리",
    icon: (
      <>
        <rect x="2" y="6.5" width="12" height="7.5" rx="1.2" />
        <path d="M5 6.5V4.2a3 3 0 016 0v2.3" />
      </>
    ),
  },
];

const EXACT = new Set(["/", "/admin"]);

function isActive(pathname: string, href: string) {
  return EXACT.has(href) ? pathname === href : pathname.startsWith(href);
}

export function Sidebar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const { rail } = useSidebar();

  return (
    <SidebarFrame>
      <div className="flex h-[52px] shrink-0 items-center border-b border-line-soft pr-[14.5px] pl-[18px]">
        <Link
          href="/"
          tabIndex={rail ? -1 : undefined}
          className="flex items-center gap-2.5"
        >
          <Image
            src="/logo.svg"
            alt="musing"
            width={23}
            height={22}
            priority
            className="logo-light shrink-0"
          />
          <Image
            src="/logo-dark.svg"
            alt="musing"
            width={23}
            height={22}
            priority
            className="logo-dark shrink-0"
          />
          <span
            className={`text-body font-bold tracking-[-0.01em] ${RAIL_FADE} ${rail ? "lg:opacity-0" : ""}`}
          >
            musing
          </span>
        </Link>
        <span className={`ml-auto ${RAIL_FADE} ${rail ? "lg:invisible lg:opacity-0" : ""}`}>
          <SidebarToggle />
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4">
        <div>
          <div
            className={`mb-1.5 px-2.5 text-micro font-bold tracking-[0.05em] text-text-3 uppercase ${RAIL_FADE} ${rail ? "lg:opacity-0" : ""}`}
          >
            워크스페이스
          </div>
          <NavItems items={WORKSPACE} pathname={pathname} />
          <SidebarWikiItem />
        </div>
        {isAdmin && (
          <div className="mt-5">
            <NavGroup label="관리" items={ADMIN} pathname={pathname} />
          </div>
        )}
      </nav>

      <div className="flex shrink-0 items-center border-t border-line-soft px-[14.5px] py-2.5">
        <ThemeToggle />
      </div>
    </SidebarFrame>
  );
}

function NavGroup({
  label,
  items,
  pathname,
}: {
  label: string;
  items: { href: string; label: string; icon: React.ReactNode }[];
  pathname: string;
}) {
  const { rail } = useSidebar();
  return (
    <div>
      <div
        className={`mb-1.5 px-2.5 text-micro font-bold tracking-[0.05em] text-text-3 uppercase ${RAIL_FADE} ${rail ? "lg:opacity-0" : ""}`}
      >
        {label}
      </div>
      <NavItems items={items} pathname={pathname} />
    </div>
  );
}

export function NavItems({
  items,
  pathname,
}: {
  items: { href: string; label: string; icon: React.ReactNode }[];
  pathname: string;
}) {
  const { rail } = useSidebar();
  return (
    <>
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            aria-label={item.label}
            className={`mb-[1px] flex items-center gap-2.5 overflow-hidden rounded-lg px-2.5 py-[7px] text-body-sm w-full sidebar-motion ${rail ? "lg:w-9" : ""} ${
              active
                ? "bg-accent-soft font-semibold text-accent-deep"
                : "font-medium text-text-2 hover:bg-surface-3 hover:text-text"
            }`}
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="size-[15px] shrink-0 opacity-85"
            >
              {item.icon}
            </svg>
            <span className={`whitespace-nowrap ${RAIL_FADE} ${rail ? "lg:opacity-0" : ""}`}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </>
  );
}
