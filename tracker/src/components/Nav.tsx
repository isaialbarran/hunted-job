import Link from "next/link";

export function Nav() {
  return (
    <header className="flex items-center justify-between mb-8">
      <div>
        <Link
          href="/"
          className="text-xl font-semibold tracking-tight no-underline"
        >
          Hunted
        </Link>
        <p className="text-xs text-fg-secondary mt-0.5">
          Isai Albarran · 3-month battle plan · Apr–Jul 2026
        </p>
      </div>
      <nav className="flex items-center gap-2 text-sm">
        <Link
          href="/"
          className="px-3 py-1.5 rounded-md hover:bg-bg-primary no-underline"
        >
          Dashboard
        </Link>
        <Link
          href="/applications"
          className="px-3 py-1.5 rounded-md hover:bg-bg-primary no-underline"
        >
          Applications
        </Link>
        <Link href="/applications/new" className="btn">
          + New
        </Link>
      </nav>
    </header>
  );
}
