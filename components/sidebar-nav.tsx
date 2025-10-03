"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  DoorOpen,
  TrendingUp,
  Settings,
  LogOut,
  UtensilsCrossed,
  ChefHat,
  Receipt,
} from "lucide-react"

interface NavItem {
  title: string
  href: string
  icon: any
  roles: string[]
}

const navItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "waiter", "kitchen", "receptionist"],
  },
  {
    title: "Inventory",
    href: "/admin/inventory",
    icon: Package,
    roles: ["admin"],
  },
  {
    title: "Rooms",
    href: "/admin/rooms",
    icon: DoorOpen,
    roles: ["admin"],
  },
  {
    title: "Staff",
    href: "/admin/staff",
    icon: Users,
    roles: ["admin"],
  },
  {
    title: "Reports",
    href: "/admin/reports",
    icon: TrendingUp,
    roles: ["admin"],
  },
  {
    title: "Orders",
    href: "/waiter/orders",
    icon: ShoppingCart,
    roles: ["waiter"],
  },
  {
    title: "Performance",
    href: "/waiter/performance",
    icon: TrendingUp,
    roles: ["waiter"],
  },
  {
    title: "Kitchen",
    href: "/kitchen/inventory",
    icon: ChefHat,
    roles: ["kitchen"],
  },
  {
    title: "Sales",
    href: "/receptionist/sales",
    icon: Receipt,
    roles: ["receptionist"],
  },
  {
    title: "Check In/Out",
    href: "/receptionist/guests",
    icon: DoorOpen,
    roles: ["receptionist"],
  },
]

export function SidebarNav() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const filteredNavItems = navItems.filter((item) => (user?.role ? item.roles.includes(user.role) : false))

  return (
    <div className="flex h-full flex-col bg-sidebar border-r border-sidebar-border">
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <UtensilsCrossed className="h-8 w-8 text-primary" />
          <div>
            <h2 className="text-lg font-bold text-sidebar-foreground">Maria Havens</h2>
            <p className="text-xs text-sidebar-foreground/70">POS System</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {filteredNavItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/")

          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "default" : "ghost"}
                className={cn(
                  "w-full justify-start gap-3",
                  isActive
                    ? "bg-primary text-primary-foreground hover:bg-primary/90"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="h-5 w-5" />
                {item.title}
              </Button>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border space-y-2">
        <Link href="/settings">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent"
          >
            <Settings className="h-5 w-5" />
            Settings
          </Button>
        </Link>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent"
          onClick={logout}
        >
          <LogOut className="h-5 w-5" />
          Logout
        </Button>
      </div>

      {user && (
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
              <span className="text-sm font-semibold text-primary-foreground">{user.name.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">{user.name}</p>
              <p className="text-xs text-sidebar-foreground/70 capitalize">{user.role}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
