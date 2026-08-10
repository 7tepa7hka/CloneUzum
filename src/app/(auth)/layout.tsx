import Link from "next/link";
import { Logo } from "@/components/layout/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--color-ink-50)] px-4 py-10">
      <Link href="/" className="mb-8">
        <Logo />
      </Link>
      <div className="w-full max-w-[400px] rounded-[var(--radius-lg)] border border-[var(--color-ink-100)] bg-white p-6 shadow-[var(--shadow-card)]">
        {children}
      </div>
    </div>
  );
}
