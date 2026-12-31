import Link from "next/link";
import { Sprout } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 font-bold text-primary">
            <Sprout className="h-4 w-4" /> KrishiHaat
          </p>
          <p className="text-muted-foreground">
            Fresh harvests, pre-ordered straight from the farm.
          </p>
        </div>
        <nav className="flex flex-wrap gap-4">
          <Link href="/batches" className="hover:text-primary">
            Harvest batches
          </Link>
          <Link href="/about" className="hover:text-primary">
            How it works
          </Link>
          <Link href="/register" className="hover:text-primary">
            Join us
          </Link>
        </nav>
      </div>
    </footer>
  );
}
