"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useQuery } from "convex/react";
import {
  ClipboardEditIcon,
  LayoutDashboard,
  LogOut,
  Package,
  UsersRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { ModeToggle } from "@/components/mode-toggle";
import { NavigationMenuWithActiveItem } from "@/components/shared/NavigationMenuWithActiveItem";
import { Button } from "@/components/ui";

const navigationMenuItems = [
  { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Productos", href: "/admin/products", icon: Package },
  { title: "Ordenes", href: "/admin/orders", icon: ClipboardEditIcon },
  { title: "Personal", href: "/admin/staff", icon: UsersRound },
];
export default function Layout({ children }: { children: React.ReactNode }) {
  const user = useQuery(api.users.currentUser);
  const router = useRouter();

  const { signOut } = useAuthActions();

  return (
    <section className="mx-5">
      <div className="flex flex-row items-center py-4">
        <NavigationMenuWithActiveItem
          items={navigationMenuItems}
        ></NavigationMenuWithActiveItem>

        <div className="ml-auto flex flex-row items-center gap-4">
          <ModeToggle></ModeToggle>
          <Button disabled variant={"outline"}>
            Usuario: {user?.name}
          </Button>
          <Button
            className="cursor-pointer"
            onClick={async () => {
              await fetch("/api/session/clear", { method: "POST" });
              await signOut();
              router.push("/login");
            }}
            variant={"default"}
          >
            <LogOut></LogOut>
            Cerrar sesión
          </Button>
        </div>
      </div>

      {children}
    </section>
  );
}
