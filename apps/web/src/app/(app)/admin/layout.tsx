"use client";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useQuery } from "convex/react";
import {
  ClipboardEditIcon,
  LayoutDashboard,
  LogOut,
  UsersRound,
} from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { NavigationMenuWithActiveItem } from "@/components/shared/NavigationMenuWithActiveItem";
import { Button } from "@/components/ui";

const navigationMenuItems = [
  { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Ordenes", href: "/admin/orders", icon: ClipboardEditIcon },
  { title: "Personal", href: "/admin/staff", icon: UsersRound },
];
export default function Layout({ children }: { children: React.ReactNode }) {
  const user = useQuery(api.users.currentUser);

  return (
    <section className="mx-5">
      <div className="flex flex-row items-center py-4">
        <NavigationMenuWithActiveItem
          items={navigationMenuItems}
        ></NavigationMenuWithActiveItem>

        <div className="ml-auto flex flex-row items-center gap-4">
          <ModeToggle></ModeToggle>
          Usuario: {user?.name}
          <Button className="cursor-pointer" variant={"default"}>
            <LogOut></LogOut>
            Cerrar sesión
          </Button>
        </div>
      </div>

      {children}
    </section>
  );
}
