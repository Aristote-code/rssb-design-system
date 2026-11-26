import { Logo, VersionLabel } from "./Brand";
import { MobileMenu } from "./MobileMenu";
import { SearchIconButton, SearchTrigger } from "./Search";
import { ThemeToggle } from "./ThemeToggle";

/**
 * Top bar, not sticky (AlignUI). It spans everything right of the pinned sidebar, over the content
 * and the rail (Untitled and AlignUI both run it across the whole area right of the sidebar).
 * >= 1024: 84 tall, 24 side padding (the sidebar's and the rail's inset), search field left,
 *          theme toggle right; logo + version live in the sidebar.
 * <  1024: 64 tall, 16 side padding, logo + version left, search / theme / menu right.
 */
export function TopBar() {
  return (
    <header className="flex h-topbar-mobile items-center justify-between gap-20 border-b border-border px-16 lg:h-topbar lg:px-24">
      <div className="flex min-w-0 items-center gap-10 lg:hidden">
        <Logo />
        <VersionLabel />
      </div>
      <div className="hidden min-w-0 flex-1 lg:block">
        <SearchTrigger />
      </div>
      <div className="flex shrink-0 items-center gap-4 lg:hidden">
        <SearchIconButton />
        <ThemeToggle size="mobile" />
        <MobileMenu />
      </div>
      <div className="hidden shrink-0 items-center gap-8 lg:flex">
        <ThemeToggle size="desktop" />
      </div>
    </header>
  );
}
