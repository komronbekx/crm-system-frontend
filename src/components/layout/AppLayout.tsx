import {
  BookOpen,
  Building2,
  CalendarCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { GlobalSearch } from "@/components/layout/GlobalSearch";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { ROLE_LABELS, type UserRole } from "@/types/auth";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  {
    to: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["director", "admin", "accountant"],
  },
  {
    to: "/leads",
    label: "Lidlar",
    icon: UserPlus,
    roles: ["director", "admin"],
  },
  {
    to: "/courses",
    label: "Kurslar",
    icon: BookOpen,
    roles: ["director", "admin", "teacher", "accountant"],
  },
  {
    to: "/groups",
    label: "Guruhlar",
    icon: GraduationCap,
    roles: ["director", "admin", "teacher", "accountant"],
  },
  {
    to: "/students",
    label: "O'quvchilar",
    icon: Users,
    roles: ["director", "admin", "teacher", "accountant"],
  },
  {
    to: "/finance",
    label: "Moliya",
    icon: Wallet,
    roles: ["director", "admin", "accountant"],
  },
  {
    to: "/attendance",
    label: "Davomat",
    icon: CalendarCheck,
    roles: ["director", "admin", "teacher", "accountant"],
  },
  {
    to: "/staff",
    label: "Xodimlar",
    icon: UserCog,
    roles: ["director", "admin"],
  },
  { to: "/branches", label: "Filiallar", icon: Building2, roles: ["director"] },
  {
    to: "/my-profile",
    label: "Mening profilim",
    icon: User,
    roles: ["student"],
  },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const { branches, activeBranch, activeBranchId, setActiveBranchId } =
    useBranch();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const branchMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        branchMenuRef.current &&
        !branchMenuRef.current.contains(e.target as Node)
      ) {
        setBranchMenuOpen(false);
      }
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) return null;

  const isDirector = user.role === "director";
  const visibleItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role),
  );
  const currentTitle = location.pathname.startsWith("/settings")
    ? "Sozlamalar"
    : (visibleItems.find((item) =>
        item.to === "/"
          ? location.pathname === "/"
          : location.pathname.startsWith(item.to),
      )?.label ?? "EduCRM");

  const initials = user.full_name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout();
    navigate("/login");
  };

  const renderBranchSwitcher = (compact = false) => {
    if (!isDirector || branches.length === 0) return null;

    return (
      <div
        className={`relative ${compact ? "flex justify-center" : ""}`}
        ref={branchMenuRef}
      >
        <button
          type="button"
          onClick={() => setBranchMenuOpen((prev) => !prev)}
          className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2 text-left transition-colors hover:bg-slate-50 ${
            compact ? "h-10 w-10 justify-center p-0" : ""
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Building2 className="h-4 w-4" />
          </div>
          {!compact && (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {activeBranch ? activeBranch.name : "Barcha filiallar"}
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  O'quv markazi
                </p>
              </div>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                  branchMenuOpen ? "rotate-180" : ""
                }`}
              />
            </>
          )}
        </button>

        {branchMenuOpen && (
          <div
            className={`absolute z-40 mt-1.5 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg ${
              compact ? "left-0 w-56" : "inset-x-0"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setActiveBranchId(null);
                setBranchMenuOpen(false);
              }}
              className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-slate-50 ${
                activeBranchId === null
                  ? "font-semibold text-slate-900"
                  : "text-slate-600"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  activeBranchId === null ? "bg-slate-900" : "bg-transparent"
                }`}
              />
              <span className="truncate">Barcha filiallar</span>
            </button>

            {branches.map((branch) => {
              const selected = activeBranchId === branch.id;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => {
                    setActiveBranchId(branch.id);
                    setBranchMenuOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-slate-50 ${
                    selected ? "font-semibold text-slate-900" : "text-slate-600"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      selected ? "bg-slate-900" : "bg-transparent"
                    }`}
                  />
                  <span className="truncate">{branch.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen flex-col border-r border-slate-200 bg-white transition-all duration-200 md:flex ${
          collapsed ? "w-[74px]" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            {!collapsed && (
              <span className="text-lg font-bold tracking-tight">EduCRM</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Branch Switcher */}
        {isDirector && branches.length > 0 && (
          <div className="border-b border-slate-100 p-3">
            {renderBranchSwitcher(collapsed)}
          </div>
        )}

        <nav className="flex-1 space-y-1 p-3">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3"></div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="flex h-full w-64 flex-col bg-white p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <span className="text-lg font-bold">EduCRM</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isDirector && branches.length > 0 && (
              <div className="mb-4">{renderBranchSwitcher(false)}</div>
            )}

            <nav className="flex-1 space-y-1">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-blue-600 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Chiqish</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/85 px-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              {currentTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <GlobalSearch />

            {/* Profile Dropdown */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-slate-100"
              >
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold leading-none text-slate-900">
                    {user.full_name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {user.phone_number}
                  </p>
                </div>
                <Badge variant="info">{ROLE_LABELS[user.role]}</Badge>
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white ring-2 ring-blue-100">
                  {initials}
                </div>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 z-40 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2.5 sm:hidden">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {user.full_name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {user.phone_number}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate("/settings");
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                  >
                    <Settings className="h-4 w-4 text-slate-500" />
                    Sozlamalar
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Chiqish
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto max-w-7xl">{<Outlet />}</div>
        </main>
      </div>
    </div>
  );
}
