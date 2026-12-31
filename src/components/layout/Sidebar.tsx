"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SIDEBAR_ITEMS } from "@/lib/nav-constants";

export default function Sidebar({ role }: { role: keyof typeof SIDEBAR_ITEMS }) {
  const pathname = usePathname();
  const items = SIDEBAR_ITEMS[role] || [];

  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 border-r border-gray-100 bg-white min-h-screen px-4 py-6">
      <div className="flex items-center gap-2 px-2 mb-8">
        <span className="h-9 w-9 flex items-center justify-center rounded-full bg-primary-600 text-white">
          🌿
        </span>
        <span className="font-bold text-primary-700">KrishiHaat</span>
      </div>

      <nav className="space-y-1">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              pathname === item.href
                ? "bg-primary-50 text-primary-700"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
