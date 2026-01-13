"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  Leaf,
  Wheat,
  MapPin,
  Bell,
  Search,
  User,
  Settings,
  LogOut,
  Shield,
  Tractor,
  Activity,
  CornerDownLeft,
} from "lucide-react";
import { toast } from "sonner";
import Logo from "@/components/global/logo";

/* ================= TYPES ================= */

interface User {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  imageUrl?: string;
  role: string;
}

interface NavbarProps {
  user?: User | null;
}

/* ================= NAVIGATION ================= */

const navLinks = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  {
    label: "Farm Management",
    children: [
      {
        href: "/livestock",
        label: "Livestock",
        icon: CornerDownLeft,
        description: "Animals, health & tracking",
      },
      {
        href: "/crops",
        label: "Crops",
        icon: Wheat,
        description: "Planting, yields & seasons",
      },
      {
        href: "/fields",
        label: "Fields & Zones",
        icon: MapPin,
        description: "Land mapping & zones",
      },
      {
        href: "/operations",
        label: "Operations",
        icon: Tractor,
        description: "Tasks, workers & schedules",
      },
    ],
  },
  { href: "/analytics", label: "Analytics" },
  { href: "/alerts", label: "Alerts" },
];

/* ================= ROLE LOGIC ================= */

function getDashboardPath(role: string) {
  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
      return "/admin/dashboard";
    case "FIELD_OFFICER":
      return "/field/dashboard";
    case "FARM_MANAGER":
      return "/manager/dashboard";
    default:
      return "/dashboard";
  }
}

function getDashboardIcon(role: string) {
  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
      return Shield;
    case "FIELD_OFFICER":
      return MapPin;
    default:
      return LayoutDashboard;
  }
}

function formatRole(role: string) {
  return role.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

/* ================= COMPONENT ================= */

export default function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(null);
    setUserMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const DashboardIcon = user ? getDashboardIcon(user.role) : LayoutDashboard;
  const dashboardPath = user ? getDashboardPath(user.role) : "/dashboard";

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all ${
        scrolled
          ? "bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b"
          : "bg-white/80 dark:bg-slate-900/80 backdrop-blur"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="flex h-16 lg:h-20 items-center justify-between">

          {/* Logo */}
          <Logo size="md" linkTo="/" />

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map(link =>
              link.children ? (
                <div key={link.label} className="relative">
                  <button
                    onClick={() =>
                      setDropdownOpen(dropdownOpen === link.label ? null : link.label)
                    }
                    className="flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {link.label}
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {dropdownOpen === link.label && (
                    <div className="absolute top-full mt-2 w-72 bg-white dark:bg-slate-800 rounded-xl shadow-lg border">
                      {link.children.map(child => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="flex gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700"
                        >
                          <child.icon className="w-5 h-5 text-emerald-500" />
                          <div>
                            <div className="font-medium">{child.label}</div>
                            <div className="text-xs text-slate-500">
                              {child.description}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 text-sm font-medium rounded-lg ${
                    isActive(link.href)
                      ? "text-emerald-600 bg-emerald-50"
                      : "hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {link.label}
                </Link>
              )
            )}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-2">
            <button className="hidden lg:flex w-10 h-10 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
              <Search className="w-5 h-5" />
            </button>

            {user ? (
              <>
                <button className="relative w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800">
                  <Bell className="w-5 h-5 mx-auto" />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
                </button>

                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg text-white flex items-center justify-center font-bold">
                      {user.firstName?.[0] || user.email[0].toUpperCase()}
                    </div>
                    <ChevronDown className="w-4 h-4 hidden sm:block" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-800 rounded-xl shadow-lg border">
                      <div className="px-4 py-3 border-b">
                        <div className="font-semibold">{user.email}</div>
                        <span className="text-xs text-emerald-600">
                          {formatRole(user.role)}
                        </span>
                      </div>

                      <Link
                        href={dashboardPath}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700"
                      >
                        <DashboardIcon className="w-4 h-4" />
                        Dashboard
                      </Link>

                      <Link
                        href="/settings"
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700"
                      >
                        <Settings className="w-4 h-4" />
                        Settings
                      </Link>

                      <button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" />
                        {isLoggingOut ? "Signing out..." : "Sign Out"}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link
                href="/login"
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl"
              >
                Sign In
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
