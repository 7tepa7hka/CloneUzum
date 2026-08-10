import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { CatalogMegaMenu } from "./catalog-mega-menu";
import { SearchBar } from "./search-bar";
import { HeaderActions } from "./header-actions";
import { MobileMenuTrigger } from "@/components/layout/mobile-nav/mobile-menu-sheet";
import type { CategoryNode } from "@/lib/data/categories";

interface MainBarProps {
  categories: CategoryNode[];
  isAuthenticated: boolean;
  userName: string | null;
}

export function MainBar({ categories, isAuthenticated, userName }: MainBarProps) {
  return (
    <div className="border-b border-[var(--color-ink-100)] bg-white">
      <div className="container-page flex h-[72px] items-center gap-4">
        <div className="flex items-center gap-3 lg:hidden">
          <MobileMenuTrigger categories={categories} isAuthenticated={isAuthenticated} />
        </div>

        <Link href="/" className="shrink-0">
          <Logo />
        </Link>

        <div className="hidden lg:block">
          <CatalogMegaMenu categories={categories} />
        </div>

        <div className="flex-1">
          <SearchBar />
        </div>

        <div className="hidden lg:block">
          <HeaderActions isAuthenticated={isAuthenticated} userName={userName} />
        </div>
      </div>
    </div>
  );
}
