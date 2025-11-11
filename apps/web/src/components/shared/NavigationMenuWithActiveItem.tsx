"use client";

import type { LucideProps } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ForwardRefExoticComponent, RefAttributes } from "react";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";

export const NavigationMenuWithActiveItem = ({
  items,
}: {
  items: {
    title: string;
    href: string;
    icon: ForwardRefExoticComponent<LucideProps & RefAttributes<SVGSVGElement>>;
  }[];
}) => {
  const pathname = usePathname();

  return (
    <NavigationMenu>
      <NavigationMenuList className="space-x-8">
        {items.map((item) => (
          <NavigationMenuItem key={item.title}>
            <NavigationMenuLink
              active={pathname === item.href}
              asChild
              className={cn(
                "relative group inline-flex h-9 w-max items-center justify-center px-0.5 py-2 text-md font-medium",
                "before:absolute before:bottom-0 before:inset-x-0 before:h-0.5 before:bg-primary before:scale-x-0 before:transition-transform",
                "hover:before:scale-x-100 hover:text-accent-foreground",
                "focus:before:scale-x-100 focus:text-accent-foreground focus:outline-hidden",
                "disabled:pointer-events-none disabled:opacity-50",
                "data-active:before:scale-x-100 data-[state=open]:before:scale-x-100",
                "hover:bg-transparent active:bg-transparent focus:bg-transparent"
              )}
            >
              <Link
                className="flex-row items-center gap-2.5"
                href={{ pathname: item.href }}
                passHref
                prefetch={false}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                {item.title}
              </Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  );
};
