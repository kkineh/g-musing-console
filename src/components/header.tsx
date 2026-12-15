import { HeaderSearch } from "./header-search";
import { ProfileMenu } from "./profile-menu";
import { SidebarToggle } from "./sidebar-state";

export function Header({
  name,
  role,
}: {
  name: string;
  role: string;
}) {
  return (
    <header className="sticky top-0 z-10 flex h-[52px] shrink-0 items-center gap-4 border-b border-line-soft bg-surface px-7">
      <div className="flex flex-1 lg:hidden">
        <SidebarToggle />
      </div>
      <div className="hidden flex-1 lg:block" />
      <HeaderSearch />
      <div className="flex flex-1 justify-end">
        <ProfileMenu name={name} role={role} />
      </div>
    </header>
  );
}
