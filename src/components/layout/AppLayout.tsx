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
  Sparkles,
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
import { useAuth } from "@/context/AuthContext";
import { useBranch } from "@/context/BranchContext";
import { useLanguage } from "@/context/LanguageContext";
import type { Lang, TranslationSchema } from "@/i18n/translations";
import { formatUzPhone } from "@/lib/phone";
import type { UserRole } from "@/types/auth";

interface NavItem {
  to: string;
  labelKey?: keyof TranslationSchema["nav"];
  label?: string;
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
    to: "/ai-chat",
    label: "EduAI",
    icon: Sparkles,
    roles: ["director", "admin", "teacher", "accountant"],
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
    greetingMorning: string;
    greetingAfternoon: string;
    greetingEvening: string;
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
    greetingMorning: "Xayrli tong",
    greetingAfternoon: "Xayrli kun",
    greetingEvening: "Xayrli kech",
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
    greetingMorning: "Доброе утро",
    greetingAfternoon: "Добрый день",
    greetingEvening: "Добрый вечер",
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
    greetingMorning: "Good morning",
    greetingAfternoon: "Good afternoon",
    greetingEvening: "Good evening",
    roles: {
      director: "Director",
      admin: "Admin",
      accountant: "Accountant",
      teacher: "Teacher",
      student: "Student",
    },
  },
};

const FLOATING_CAPSULE =
  "border border-white/85 bg-white/65 shadow-[0_12px_32px_-16px_rgba(15,23,42,0.18)] backdrop-blur-2xl dark:border-white/[0.09] dark:bg-slate-900/68 dark:shadow-[0_16px_36px_-20px_rgba(0,0,0,0.65)]";

// Yig'ilgan sidebar uslublari
const RAIL_CAPSULE =
  "flex w-[52px] flex-col items-center gap-1 rounded-full border border-white/80 bg-white/55 py-2 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-white/[0.09] dark:bg-slate-900/75";
const RAIL_BUTTON =
  "flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-all duration-150";
const RAIL_ACTIVE =
  "bg-white text-slate-950 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.25)] dark:bg-white/[0.16] dark:text-white";
const RAIL_IDLE =
  "text-slate-500 hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white";

function getGreeting(ui: (typeof LAYOUT_TEXT)[Lang]): string {
  const hour = new Date().getHours();
  if (hour < 12) return ui.greetingMorning;
  if (hour < 18) return ui.greetingAfternoon;
  return ui.greetingEvening;
}

export function AppLayout() {
  const { user, logout } = useAuth();
  const { branches, activeBranch, activeBranchId, setActiveBranchId } =
    useBranch();
  const { lang, t } = useLanguage();
  const ui = LAYOUT_TEXT[lang];
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(true);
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

  const getNavLabel = (item: NavItem): string =>
    item.labelKey ? t.nav[item.labelKey] : (item.label ?? "");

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
  const mobileDockItems = visibleItems.slice(0, 5);
  const activeItem = visibleItems.find((item) =>
    item.to === "/dashboard"
      ? location.pathname === "/dashboard"
      : location.pathname.startsWith(item.to),
  );
  const currentTitle = location.pathname.startsWith("/settings")
    ? t.nav.settings
    : activeItem
      ? getNavLabel(activeItem)
      : "Edulo";

  const firstName = user.full_name.trim().split(" ")[0] || user.full_name;
  const isHomeRoute =
    location.pathname === "/dashboard" || location.pathname === "/my-profile";
  const isAiChatRoute = location.pathname.startsWith("/ai-chat");
  const isSettingsRoute = location.pathname.startsWith("/settings");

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
            className={`group flex cursor-pointer items-center gap-2.5 text-left transition-all duration-150 ${
              compact
                ? "h-10 w-10 justify-center rounded-full border border-white/80 bg-white/70 text-slate-600 shadow-xs backdrop-blur-md hover:bg-white hover:text-slate-950 dark:border-white/[0.1] dark:bg-slate-900/75 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                : "w-full rounded-2xl border border-white/80 bg-white/65 px-2.5 py-2 shadow-xs backdrop-blur-md hover:bg-white dark:border-white/[0.1] dark:bg-white/[0.05] dark:hover:bg-white/[0.09]"
            }`}
          >
            <Building2
              className="h-[17px] w-[17px] shrink-0"
              strokeWidth={1.8}
            />
            {!compact && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold leading-tight text-slate-900 dark:text-white">
                    {activeBranch ? activeBranch.name : t.common.allBranches}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {ui.eduCenter}
                  </p>
                </div>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 group-hover:text-slate-600 dark:group-hover:text-slate-200 ${
                    branchMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </>
            )}
          </button>

          {branchMenuOpen && (
            <div
              className={`absolute z-50 rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-xl shadow-slate-900/12 backdrop-blur-xl dark:border-white/[0.1] dark:bg-slate-900/95 ${
                compact ? "left-14 top-0 w-56" : "inset-x-0 mt-2"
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
                    ? "bg-slate-900 font-semibold text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                }`}
              >
                <span className="truncate">{t.common.allBranches}</span>
                {activeBranchId === null && (
                  <Check className="h-3.5 w-3.5 shrink-0" />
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
                        ? "bg-slate-900 font-semibold text-white dark:bg-white dark:text-slate-950"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                    }`}
                  >
                    <span className="truncate">{branch.name}</span>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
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
          className={`flex items-center border border-white/80 shadow-xs backdrop-blur-md dark:border-white/[0.1] ${
            compact
              ? "mx-auto h-10 w-10 justify-center rounded-full bg-white/70 text-slate-600 dark:bg-slate-900/75 dark:text-slate-200"
              : "w-full gap-2.5 rounded-2xl bg-white/65 px-2.5 py-2 dark:bg-white/[0.05]"
          }`}
        >
          <Building2 className="h-[17px] w-[17px] shrink-0" strokeWidth={1.8} />
          {!compact && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold leading-tight text-slate-900 dark:text-white">
                {assignedBranchName}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {ui.branchLabel}
              </p>
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  const renderExpandedNavGroups = (onNavigate?: () => void) => (
    <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
      {SECTIONS.map((section) => {
        const items = visibleItems.filter((item) => item.section === section);
        if (items.length === 0) return null;

        return (
          <div key={section} className="space-y-1">
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-400 dark:text-slate-500">
              {t.sections[section]}
            </p>
            {items.map((item) => {
              const Icon = item.icon;
              const label = getNavLabel(item);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/dashboard"}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `group flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-[13.5px] transition-all duration-150 ${
                      isActive
                        ? "bg-white font-semibold text-slate-900 shadow-[0_6px_16px_-8px_rgba(15,23,42,0.22)] ring-1 ring-slate-900/[0.05] dark:bg-white/[0.14] dark:text-white dark:ring-white/[0.08]"
                        : "font-medium text-slate-500 hover:bg-white/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-400 group-hover:text-slate-800 dark:group-hover:text-white"
                        }`}
                      />
                      <span className="truncate">{label}</span>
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
    <div className="app-canvas flex min-h-screen gap-4 p-3 text-slate-900 sm:p-4 dark:text-slate-100">
      {/* Desktop Detached Floating Pill Rail / Expanded Sidebar */}
      {collapsed ? (
        <aside className="sticky top-4 z-40 hidden h-[calc(100dvh-2rem)] w-[60px] shrink-0 select-none flex-col items-center gap-3 md:flex">
          {/* Logo + filial */}
          <div className="flex shrink-0 flex-col items-center gap-3">
            <button
              type="button"
              onClick={() =>
                navigate(user.role === "student" ? "/my-profile" : "/dashboard")
              }
              title="Edulo"
              aria-label="Edulo"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl bg-slate-950 text-white shadow-md shadow-slate-900/20 transition-transform hover:scale-105 active:scale-95 dark:bg-white dark:text-slate-950"
            >
              <GraduationCap className="h-5 w-5" strokeWidth={2} />
            </button>

            {showBranchBar && renderBranchSection(true)}
          </div>

          {/* Menyu kapsulasi */}
          <nav
            aria-label="Sidebar navigation"
            className={`${RAIL_CAPSULE} min-h-0 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
          >
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const label = getNavLabel(item);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/dashboard"}
                  title={label}
                  aria-label={label}
                  className={({ isActive }) =>
                    `${RAIL_BUTTON} ${isActive ? RAIL_ACTIVE : RAIL_IDLE}`
                  }
                >
                  <Icon className="h-[17px] w-[17px]" strokeWidth={1.6} />
                </NavLink>
              );
            })}
          </nav>

          {/* Pastki kapsula */}
          <div className={`${RAIL_CAPSULE} mt-auto shrink-0`}>
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title={ui.openMenu}
              aria-label={ui.openMenu}
              className={`${RAIL_BUTTON} ${RAIL_IDLE}`}
            >
              <PanelLeftOpen className="h-[17px] w-[17px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate("/settings")}
              title={t.nav.settings}
              aria-label={t.nav.settings}
              className={`${RAIL_BUTTON} ${isSettingsRoute ? RAIL_ACTIVE : RAIL_IDLE}`}
            >
              <Settings className="h-[17px] w-[17px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={() => navigate("/settings")}
              title={user.full_name}
              aria-label={user.full_name}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white ring-2 ring-white dark:bg-white dark:text-slate-950 dark:ring-white/20"
            >
              {initials}
            </button>
          </div>
        </aside>
      ) : (
        <aside
          className={`${FLOATING_CAPSULE} sticky top-4 z-40 hidden h-[calc(100dvh-2rem)] w-[256px] shrink-0 flex-col rounded-[28px] transition-all duration-200 md:flex`}
        >
          <div className="flex h-[64px] items-center justify-between px-4">
            <button
              type="button"
              onClick={() =>
                navigate(user.role === "student" ? "/my-profile" : "/dashboard")
              }
              className="flex min-w-0 cursor-pointer items-center gap-2.5 overflow-hidden"
              title="Edulo"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white shadow-md shadow-slate-900/20 dark:bg-white dark:text-slate-950">
                <GraduationCap className="h-[18px] w-[18px]" />
              </div>
              <div className="min-w-0 text-left">
                <p className="truncate text-[16px] font-extrabold leading-none tracking-tight text-slate-900 dark:text-white">
                  Edulo
                </p>
                <p className="mt-0.5 truncate text-[10.5px] font-medium text-slate-400">
                  {ui.systemSubtitle}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setCollapsed(true)}
              title={ui.collapseMenu}
              aria-label={ui.collapseMenu}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-white/75 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <PanelLeftClose className="h-[17px] w-[17px]" />
            </button>
          </div>

          {showBranchBar && (
            <div className="px-3 pb-2">{renderBranchSection(false)}</div>
          )}

          {renderExpandedNavGroups()}

          <div className="border-t border-slate-200/50 p-3 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => navigate("/settings")}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2 text-[13px] font-medium text-slate-500 transition-colors hover:bg-white/75 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              <Settings className="h-[18px] w-[18px] shrink-0" />
              <span className="truncate">{t.nav.settings}</span>
            </button>
          </div>
        </aside>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="flex h-full w-72 flex-col bg-white/95 shadow-2xl backdrop-blur-xl dark:bg-slate-950/95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-[68px] items-center justify-between border-b border-slate-100 px-4 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-950">
                  <GraduationCap className="h-[18px] w-[18px]" />
                </div>
                <span className="text-[16px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Edulo
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-full p-1.5 text-slate-500 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {showBranchBar && (
              <div className="border-b border-slate-100 px-3 py-2.5 dark:border-white/[0.08]">
                {renderBranchSection(false)}
              </div>
            )}

            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5 dark:border-white/[0.08]">
              <LanguageSwitcher />
              <ThemeSwitcher />
            </div>

            {renderExpandedNavGroups(() => setMobileOpen(false))}

            <div className="border-t border-slate-100 p-3 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
              >
                <LogOut className="h-4 w-4" />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <header className="glass-card sticky top-4 z-30 flex h-[64px] items-center justify-between gap-2 rounded-full px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label={ui.openMenu}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-white/70 md:hidden dark:text-slate-300 dark:hover:bg-white/10"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[16px] font-extrabold tracking-tight text-slate-900 sm:hidden dark:text-white">
                Edulo
              </span>
              <h1 className="hidden truncate text-[17px] font-bold tracking-tight text-slate-900 sm:block dark:text-white">
                {isHomeRoute
                  ? `${getGreeting(ui)}, ${firstName}`
                  : currentTitle}
              </h1>
              {displayBranchName && (
                <p className="hidden truncate text-[11px] font-medium text-slate-500 lg:block dark:text-slate-400">
                  {displayBranchName}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <GlobalSearch />
            <NotificationBell />
            <div className="hidden items-center gap-1.5 sm:flex">
              <LanguageSwitcher />
              <ThemeSwitcher />
            </div>

            {/* Profile Pill Dropdown */}
            <div className="relative shrink-0" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className={`flex cursor-pointer items-center gap-2 rounded-full border border-transparent p-1 transition-all duration-150 hover:border-white/80 hover:bg-white/70 sm:pr-3 dark:hover:border-white/[0.12] dark:hover:bg-white/[0.08] ${
                  profileMenuOpen
                    ? "border-white/80 bg-white/75 dark:border-white/[0.12] dark:bg-white/[0.1]"
                    : ""
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white shadow-sm dark:bg-white dark:text-slate-950">
                  {initials}
                </div>
                <span className="hidden text-[13px] font-semibold leading-none text-slate-900 sm:block dark:text-white">
                  {firstName}
                </span>
                <ChevronDown
                  className={`hidden h-3.5 w-3.5 text-slate-400 transition-transform duration-200 sm:block ${
                    profileMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 z-40 mt-2.5 w-60 overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 shadow-xl shadow-slate-900/12 backdrop-blur-xl dark:border-white/[0.1] dark:bg-slate-900/95">
                  <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.03]">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {user.full_name}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {ui.roles[user.role]}
                    </p>
                    <p className="mt-0.5 truncate text-xs tabular-nums text-slate-500 dark:text-slate-400">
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
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2 text-left text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/[0.08]"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-white/[0.08] dark:text-slate-300">
                        <Settings className="h-3.5 w-3.5" />
                      </span>
                      {t.nav.settings}
                    </button>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-0.5 flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 py-2 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-400">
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

        <main className="flex-1 px-0.5 pb-28 pt-1 md:px-1 md:pb-8">
          <div
            key={location.pathname}
            className="page-fade-in mx-auto max-w-[1440px]"
          >
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Floating Bottom Dock */}
      <nav
        aria-label="Mobile navigation"
        className={`glass-pill fixed bottom-4 left-3 z-30 flex h-[60px] items-center justify-around rounded-full px-2 md:hidden ${
          isAiChatRoute ? "right-3" : "right-20"
        }`}
      >
        {mobileDockItems.map((item) => {
          const Icon = item.icon;
          const label = getNavLabel(item);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/dashboard"}
              title={label}
              aria-label={label}
              className={({ isActive }) =>
                `flex h-11 w-11 items-center justify-center rounded-full transition-all duration-150 ${
                  isActive
                    ? "bg-slate-900 text-white shadow-md shadow-slate-900/20 dark:bg-white dark:text-slate-950"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`
              }
            >
              <Icon className="h-[19px] w-[19px]" />
            </NavLink>
          );
        })}
      </nav>

      {!isAiChatRoute && <AiAssistantWidget />}
    </div>
  );
}
