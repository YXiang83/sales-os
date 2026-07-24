"use client";

import Link from "next/link";
import { CalendarCheck, ContactRound, MessageSquareText, MoreHorizontal, Plus } from "lucide-react";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Today", icon: CalendarCheck },
  { href: "/sales/leads", label: "Leads", icon: ContactRound },
  { href: "/sales/leads/new", label: "Add", icon: Plus },
  { href: "/sales/messages", label: "Messages", icon: MessageSquareText },
  { href: "/more", label: "More", icon: MoreHorizontal },
];

export function BottomNav() {
  const path = usePathname();
  if (path === "/signin" || path === "/signup") return null;
  return <nav className="bottom-nav" aria-label="主导航"><div className="bottom-nav-inner">
    {items.map(({ href, label, icon: Icon }) => {
      const active = href === "/" ? path === "/" : path.startsWith(href);
      return <Link key={href} href={href} className={`nav-item ${active ? "active" : ""}`}><Icon size={20}/><span>{label}</span></Link>;
    })}
  </div></nav>;
}
