import {
  Banknote,
  BookOpen,
  Building2,
  CalendarCheck,
  Check,
  ChevronDown,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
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

import { AiAssistantWidget } from "@/components/ai/AiAssistantWidget";
import { GlobalSearch } from "@/components/layout/GlobalSearch";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { ThemeSwitcher } from "@/components/layout/ThemeSwitcher";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang, TranslationSchema } from "@/i18n/translations";
import { formatUzPhone } from "@/lib/phone";
import type { UserRole } from "@/types/auth";

interface NavItem {
  to: string;
  labelKey: keyof TranslationSchema["nav"];
  icon: LucideIcon;
  roles: UserRole[];
  section: "main" | "study" | "manage";
}

const NAV_ITEMS: NavItem[] = [
  {
    to: "/dashboard",
    labelKey: "dashboard",
    icon: LayoutDashboard,
    roles: ["director", "admin", "accountant"],
    section: "main",
  },
  {
    to: "/leads",
    labelKey: "leads",
    icon: UserPlus,
    roles: ["director", "admin"],
    section: "main",
  },
  {
    to: "/my-profile",
    labelKey: "portal",
    icon: User,
    roles: ["student"],
    section: "main",
  },
  {
    to: "/courses",
    labelKey: "courses",
    icon: BookOpen,
    roles: ["director", "admin", "teacher", "accountant"],
    section: "study",
  },
  {
    to: "/groups",
    labelKey: "groups",
    icon: GraduationCap,
    roles: ["director", "admin", "teacher", "accountant"],
    section: "study",
  },
  {
    to: "/students",
    labelKey: "students",
    icon: Users,
    roles: ["director", "admin", "teacher", "accountant"],
    section: "study",
  },
  {
    to: "/attendance",
    labelKey: "attendance",
    icon: CalendarCheck,
    roles: ["director", "admin", "teacher", "accountant"],
    section: "study",
  },
  {
    to: "/finance",
    labelKey: "finance",
    icon: Wallet,
    roles: ["director", "admin", "accountant"],
    section: "manage",
  },
  {
    to: "/salaries",
    labelKey: "salaries",
    icon: Banknote,
    roles: ["director", "accountant", "teacher"],
    section: "manage",
  },
  {
    to: "/announcements",
    labelKey: "announcements",
    icon: Megaphone,
    roles: ["director", "admin", "accountant", "teacher"],
    section: "manage",
  },
  {
    to: "/staff",
    labelKey: "staff",
    icon: UserCog,
    roles: ["director", "admin"],
    section: "manage",
  },
  {
    to: "/branches",
    labelKey: "branches",
    icon: Building2,
    roles: ["director"],
    section: "manage",
  },
];

const SECTIONS: NavItem["section"][] = ["main", "study", "manage"];

const LAYOUT_TEXT: Record<
  Lang,
  {
    systemSubtitle: string;
    eduCenter: string;
    branchLabel: string;
    selectBranch: string;
    openMenu: string;
    collapseMenu: string;
    roles: Record<UserRole, string>;
  }
> = {
  uz: {
    systemSubtitle: "Boshqaruv tizimi",
    eduCenter: "O'quv markazi",
    branchLabel: "Biriktirilgan filial",
    selectBranch: "Filialni tanlang",
    openMenu: "Menyuni ochish",
    collapseMenu: "Menyuni yig'ish",
    roles: {
      director: "Direktor",
      admin: "Admin",
      accountant: "Buxgalter",
      teacher: "O'qituvchi",
      student: "O'quvchi",
    },
  },
  ru: {
    systemSubtitle: "Система управления",
    eduCenter: "Учебный центр",
    branchLabel: "Ваш филиал",
    selectBranch: "Выберите филиал",
    openMenu: "Открыть меню",
    collapseMenu: "Свернуть меню",
    roles: {
      director: "Директор",
      admin: "Администратор",
      accountant: "Бухгалтер",
      teacher: "Преподаватель",
      student: "Ученик",
    },
  },
  en: {
    systemSubtitle: "Management system",
    eduCenter: "Education center",
    branchLabel: "Assigned branch",
    selectBranch: "Select branch",
    openMenu: "Open menu",
    collapseMenu: "Collapse menu",
    roles: {
      director: "Director",
      admin: "Admin",
      accountant: "Accountant",
      teacher: "Teacher",
      student: "Student",
    },
  },
};

export function AppLayout() {
  const { user, logout } = useAuth();
  const { branches, activeBranch, activeBranchId, setActiveBranchId } =
    useBranch();
  const { lang, t } = useLanguage();
  const ui = LAYOUT_TEXT[lang];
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
  const assignedBranchName =
    user.branch_name ??
    branches.find((b) => b.id === user.branch_id)?.name ??
    null;
  const displayBranchName = isDirector
    ? (activeBranch?.name ?? null)
    : assignedBranchName;

  const visibleItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role),
  );
  const activeItem = visibleItems.find((item) =>
    item.to === "/dashboard"
      ? location.pathname === "/dashboard"
      : location.pathname.startsWith(item.to),
  );
  const currentTitle = location.pathname.startsWith("/settings")
    ? t.nav.settings
    : activeItem
      ? t.nav[activeItem.labelKey]
      : "Edulo";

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

  const renderBranchSection = (compact = false) => {
    if (isDirector && branches.length > 0) {
      return (
        <div
          className={`relative ${compact ? "flex justify-center" : ""}`}
          ref={branchMenuRef}
        >
          <button
            type="button"
            onClick={() => setBranchMenuOpen((prev) => !prev)}
            title={activeBranch ? activeBranch.name : t.common.allBranches}
            className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-xl bg-slate-50/80 px-2.5 py-2 text-left ring-1 ring-slate-200/70 transition-colors hover:bg-slate-100/90 ${
              compact ? "h-9 w-9 justify-center p-0" : ""
            }`}
          >
            <div className="bg-theme-soft text-theme flex h-7 w-7 shrink-0 items-center justify-center rounded-lg">
              <Building2 className="h-3.5 w-3.5" />
            </div>
            {!compact && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold leading-tight text-slate-900">
                    {activeBranch ? activeBranch.name : t.common.allBranches}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">
                    {ui.eduCenter}
                  </p>
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:text-slate-600 ${
                    branchMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </>
            )}
          </button>

          {branchMenuOpen && (
            <div
              className={`absolute z-40 mt-2 rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-xl shadow-slate-900/10 backdrop-blur-md ${
                compact ? "left-0 w-56" : "inset-x-0"
              }`}
            >
              <p className="px-2.5 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {ui.selectBranch}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveBranchId(null);
                  setBranchMenuOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                  activeBranchId === null
                    ? "bg-theme-soft text-theme font-semibold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className="truncate">{t.common.allBranches}</span>
                {activeBranchId === null && (
                  <Check className="text-theme h-3.5 w-3.5 shrink-0" />
                )}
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
                    className={`mt-0.5 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] transition-colors ${
                      selected
                        ? "bg-theme-soft text-theme font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span className="truncate">{branch.name}</span>
                    {selected && (
                      <Check className="text-theme h-3.5 w-3.5 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    if (!isDirector && assignedBranchName) {
      return (
        <div
          title={assignedBranchName}
          className={`flex w-full items-center gap-2.5 rounded-xl bg-slate-50/80 px-2.5 py-2 ring-1 ring-slate-200/70 ${
            compact ? "mx-auto h-9 w-9 justify-center p-0" : ""
          }`}
        >
          <div className="bg-theme-soft text-theme flex h-7 w-7 shrink-0 items-center justify-center rounded-lg">
            <Building2 className="h-3.5 w-3.5" />
          </div>
          {!compact && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold leading-tight text-slate-900">
                {assignedBranchName}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500">
                {ui.branchLabel}
              </p>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  const renderNavGroups = (compact = false, onNavigate?: () => void) => (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3">
      {SECTIONS.map((section) => {
        const items = visibleItems.filter((item) => item.section === section);
        if (items.length === 0) return null;

        return (
          <div key={section} className="space-y-0.5">
            {!compact && (
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.09em] text-slate-400">
                {t.sections[section]}
              </p>
            )}
            {items.map((item) => {
              const Icon = item.icon;
              const label = t.nav[item.labelKey];
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/dashboard"}
                  title={compact ? label : undefined}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] transition-all duration-150 ${
                      compact ? "justify-center px-0" : ""
                    } ${
                      isActive
                        ? "bg-theme-gradient shadow-theme font-semibold text-white"
                        : "font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-[17px] w-[17px] shrink-0 transition-colors ${
                          isActive
                            ? "text-white"
                            : "text-slate-400 group-hover:text-slate-700"
                        }`}
                      />
                      {!compact && <span className="truncate">{label}</span>}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        );
      })}
    </nav>
  );

  const showBranchBar =
    (isDirector && branches.length > 0) ||
    (!isDirector && Boolean(assignedBranchName));

  return (
    <div className="app-canvas flex min-h-screen gap-3 p-3 text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`sticky top-3 hidden h-[calc(100vh-1.5rem)] shrink-0 flex-col rounded-2xl border border-slate-200/80 bg-white shadow-lg shadow-slate-900/5 transition-all duration-200 md:flex ${
          collapsed ? "w-[68px]" : "w-[252px]"
        }`}
      >
        <div
          className={`flex h-[64px] items-center border-b border-slate-100/90 ${
            collapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          {!collapsed && (
            <div className="flex min-w-0 items-center gap-2.5 overflow-hidden">
              <div className="bg-theme-gradient-br shadow-theme flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white">
                <GraduationCap className="h-[18px] w-[18px]" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[16px] font-extrabold leading-none tracking-tight text-slate-900">
                  <span className="text-theme">Edulo</span>
                </p>
                <p className="mt-0.5 truncate text-[10.5px] font-medium text-slate-400">
                  {ui.systemSubtitle}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? ui.openMenu : ui.collapseMenu}
            aria-label={collapsed ? ui.openMenu : ui.collapseMenu}
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-[18px] w-[18px]" />
            ) : (
              <PanelLeftClose className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>

        {showBranchBar && (
          <div className="border-b border-slate-100/90 px-3 py-2.5">
            {renderBranchSection(collapsed)}
          </div>
        )}

        {renderNavGroups(collapsed)}

        <div className="border-t border-slate-100/90 px-3.5 py-2.5">
          {!collapsed ? (
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-400">
              <span>Edulo Platform</span>
              <span className="font-mono rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                v2.0
              </span>
            </div>
          ) : (
            <div className="flex justify-center">
              <span className="font-mono rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                v2
              </span>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="flex h-full w-72 flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-[64px] items-center justify-between border-b border-slate-100 px-4">
              <div className="flex items-center gap-2.5">
                <div className="bg-theme-gradient-br shadow-theme flex h-8 w-8 items-center justify-center rounded-lg text-white">
                  <GraduationCap className="h-[18px] w-[18px]" />
                </div>
                <span className="text-[16px] font-extrabold tracking-tight text-slate-900">
                  <span className="text-theme">Edulo</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {showBranchBar && (
              <div className="border-b border-slate-100 px-3 py-2.5">
                {renderBranchSection(false)}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
              <LanguageSwitcher />
              <ThemeSwitcher />
            </div>

            {renderNavGroups(false, () => setMobileOpen(false))}

            <div className="border-t border-slate-100 p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <header className="sticky top-3 z-30 flex h-[64px] items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white/85 px-3 shadow-sm shadow-slate-900/5 backdrop-blur-xl sm:px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={ui.openMenu}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="truncate text-[17px] font-extrabold tracking-tight text-slate-900 sm:hidden">
                <span className="text-theme">Edulo</span>
              </span>
              <h1 className="hidden truncate text-[18px] font-bold tracking-tight text-slate-900 sm:block">
                {currentTitle}
              </h1>
              {displayBranchName && (
                <Badge variant="info" dot className="hidden lg:inline-flex">
                  {displayBranchName}
                </Badge>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <GlobalSearch />
            <NotificationBell />
            <div className="hidden items-center gap-2 sm:flex">
              <LanguageSwitcher />
              <ThemeSwitcher />
            </div>

            <div className="hidden h-6 w-px bg-slate-200/80 sm:block" />

            {/* Profile Dropdown */}
            <div className="relative shrink-0" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className={`flex cursor-pointer items-center gap-2 rounded-2xl p-1 transition-all duration-150 hover:bg-slate-100/90 sm:p-1.5 sm:pr-2 ${
                  profileMenuOpen ? "bg-slate-100/90" : ""
                }`}
              >
                <div className="bg-theme-gradient-br shadow-theme flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white ring-2 ring-slate-200/80">
                  {initials}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-[13px] font-semibold leading-none text-slate-900">
                    {user.full_name}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-slate-500">
                    {ui.roles[user.role]}
                  </p>
                </div>
                <ChevronDown
                  className={`hidden h-3.5 w-3.5 text-slate-400 transition-transform duration-200 sm:block ${
                    profileMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/10">
                  <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {user.full_name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-slate-500 tabular-nums">
                      {formatUzPhone(user.phone_number)}
                    </p>
                    {displayBranchName && (
                      <p className="text-theme mt-1.5 flex items-center gap-1.5 truncate text-[11px] font-semibold">
                        <Building2 className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{displayBranchName}</span>
                      </p>
                    )}
                  </div>

                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate("/settings");
                      }}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                        <Settings className="h-3.5 w-3.5" />
                      </span>
                      {t.nav.settings}
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                        <LogOut className="h-3.5 w-3.5" />
                      </span>
                      {t.nav.logout}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-1 pb-24 pt-2 md:px-2 md:pb-6">
          <div
            key={location.pathname}
            className="page-fade-in mx-auto max-w-7xl"
          >
            <Outlet />
          </div>
        </main>
      </div>

      <AiAssistantWidget />
    </div>
  );
}
