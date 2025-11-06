"use client";
import Link from "next/link";
import { Home, ListTodo, Users, Gift, Smile } from "lucide-react";
import { usePathname } from "next/navigation";

export default function BottomNav() {
  const path = usePathname();

  const links = [
    { href: "/dashboard", icon: Home, label: "Home" },
    { href: "/tasks/private", icon: ListTodo, label: "My Tasks" },
    { href: "/tasks/shared", icon: Users, label: "Shared" },
    { href: "/rewards", icon: Gift, label: "Rewards" },
    { href: "/mood", icon: Smile, label: "Mood" },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-gray-200 shadow-inner flex justify-around py-2 sm:hidden">
      {links.map(({ href, icon: Icon, label }) => {
        const active = path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center text-xs ${
              active ? "text-indigo-600" : "text-gray-500"
            }`}
          >
            <Icon className="h-5 w-5 mb-1" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
