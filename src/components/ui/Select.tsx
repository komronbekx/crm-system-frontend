import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

interface MenuPosition {
  top?: number;
  bottom?: number;
  left: number;
  minWidth: number;
}

const MENU_MAX_HEIGHT = 240;
const MENU_OFFSET = 6;
const VIEWPORT_PADDING = 8;

export function Select({
  value,
  onChange,
  options,
  placeholder = "Tanlang...",
  className = "",
  disabled = false,
  ariaLabel,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition>({
    top: 0,
    left: 0,
    minWidth: 0,
  });

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLUListElement | null>(null);

  const selected = options.find((opt) => opt.value === value);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUpward =
      spaceBelow < MENU_MAX_HEIGHT + MENU_OFFSET && spaceAbove > spaceBelow;

    const left = Math.max(
      VIEWPORT_PADDING,
      Math.min(rect.left, window.innerWidth - rect.width - VIEWPORT_PADDING),
    );

    setPosition({
      top: openUpward ? undefined : rect.bottom + MENU_OFFSET,
      bottom: openUpward
        ? window.innerHeight - rect.top + MENU_OFFSET
        : undefined,
      left,
      minWidth: rect.width,
    });
  }, []);

  useEffect(() => {
    if (!open) return;

    updatePosition();

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    const handleViewportChange = () => {
      updatePosition();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [open, updatePosition]);

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => {
          if (!open) {
            updatePosition();
          }
          setOpen((prev) => !prev);
        }}
        className="flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-full border border-white/85 bg-white/75 px-4 text-left text-sm font-medium text-slate-800 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.12)] outline-none backdrop-blur-md transition-all hover:bg-white focus:ring-4 focus:ring-neutral-950/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/12 dark:bg-white/[0.07] dark:text-slate-100 dark:hover:bg-white/[0.11]"
      >
        <span className="truncate">{selected?.label ?? placeholder}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
            open ? "rotate-180 text-slate-900 dark:text-white" : ""
          }`}
        />
      </button>

      {open &&
        createPortal(
          <ul
            ref={menuRef}
            role="listbox"
            style={{
              position: "fixed",
              top: position.top,
              bottom: position.bottom,
              left: position.left,
              minWidth: position.minWidth,
            }}
            className="z-[9999] max-h-60 overflow-y-auto rounded-[22px] border border-white/90 bg-white/92 p-1.5 shadow-[0_20px_50px_-14px_rgba(15,23,42,0.2)] backdrop-blur-2xl dark:border-white/14 dark:bg-slate-950/90"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl px-3.5 py-2 text-left text-sm transition-colors ${
                      isSelected
                        ? "bg-neutral-950 font-semibold text-white dark:bg-white dark:text-neutral-950"
                        : "text-slate-700 hover:bg-slate-900/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="h-4 w-4 shrink-0" />}
                  </button>
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </div>
  );
}
