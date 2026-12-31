"use client";

import { UserMenu } from "./user-menu";

export default function Topbar({ role }: { role: string }) {
  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-gray-100 bg-white">
      <h2 className="text-lg font-semibold capitalize text-gray-800">
        {role} Dashboard
      </h2>
      <UserMenu />
    </header>
  );
}
