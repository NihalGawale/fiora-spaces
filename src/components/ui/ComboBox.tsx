"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  /** id of the text input, so a <label htmlFor> and error focus both reach it */
  id: string;
  name?: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  /** what the list says when the options are still loading / nothing matches */
  noun?: string;
  invalid?: boolean;
  describedBy?: string;
  required?: boolean;
  autoComplete?: string;
  /** classes for the text input (the form's shared field style) */
  className?: string;
}

/** Visible height of the open list: about five rows, then it scrolls. */
const LIST_MAX = "max-h-52";
const LIST_PX = 208 + 12;

/**
 * A dropdown that behaves like a <select> but with a short, scrollable list (a native select
 * cannot be sized — the browser draws its list). It is the ARIA "combobox with list
 * autocomplete" pattern: click or press ↓ to open, type to narrow the list, ↑/↓ to move,
 * Enter to choose, Esc to close. Only a value from `options` can ever be selected — text that
 * does not match an option is discarded when the field loses focus.
 */
export function ComboBox({ id, name, options, value, onChange, placeholder, disabled, loading, noun = "options", invalid, describedBy, required, autoComplete = "off", className }: Props) {
  const listId = `${useId()}-list`;
  const wrap = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false); // true while the visitor is typing a filter
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [up, setUp] = useState(false);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!editing || !q) return options;
    const starts: string[] = [];
    const inside: string[] = [];
    for (const o of options) {
      const l = o.toLowerCase();
      if (l.startsWith(q)) starts.push(o);
      else if (l.includes(q)) inside.push(o);
    }
    return [...starts, ...inside];
  }, [options, query, editing]);

  const optionId = (i: number) => `${listId}-${i}`;

  const close = (revert: boolean) => {
    setOpen(false);
    setActive(-1);
    if (revert) {
      setEditing(false);
      setQuery("");
    }
  };

  const choose = (v: string) => {
    onChange(v);
    setEditing(false);
    setQuery("");
    setOpen(false);
    setActive(-1);
  };

  const openList = () => {
    if (disabled || loading) return;
    setOpen(true);
    const at = options.indexOf(value);
    setActive(at);
  };

  // open upwards when there is not enough room below the field
  useLayoutEffect(() => {
    if (!open || !wrap.current) return;
    const r = wrap.current.getBoundingClientRect();
    const below = window.innerHeight - r.bottom;
    setUp(below < LIST_PX && r.top > below);
  }, [open]);

  // keep the highlighted option inside the visible part of the list
  useEffect(() => {
    const ul = list.current;
    const el = ul?.children[active] as HTMLElement | undefined;
    if (!open || !ul || !el) return;
    if (el.offsetTop < ul.scrollTop) ul.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = el.offsetTop + el.offsetHeight - ul.clientHeight;
  }, [active, open, shown]);

  // opening on the chosen value: bring it to the middle of the list
  useEffect(() => {
    const ul = list.current;
    if (!open || !ul || editing) return;
    const el = ul.children[Math.max(0, options.indexOf(value))] as HTMLElement | undefined;
    if (el) ul.scrollTop = Math.max(0, el.offsetTop - ul.clientHeight / 2 + el.offsetHeight / 2);
    // only when it opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const last = shown.length - 1;
    // a value is already chosen and the visitor starts typing (or deleting): replace it, don't append
    if (!editing && (e.key === "Backspace" || e.key === "Delete" || (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey))) {
      e.currentTarget.select();
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) openList();
        else setActive((a) => Math.min(last, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) openList();
        else setActive((a) => Math.max(0, a - 1));
        break;
      case "PageDown":
        if (open) { e.preventDefault(); setActive((a) => Math.min(last, a + 5)); }
        break;
      case "PageUp":
        if (open) { e.preventDefault(); setActive((a) => Math.max(0, a - 5)); }
        break;
      case "Enter":
        if (open && active >= 0 && shown[active]) { e.preventDefault(); choose(shown[active]); }
        else if (open) { e.preventDefault(); close(true); }
        break;
      case "Escape":
        if (open) { e.preventDefault(); e.stopPropagation(); close(true); }
        break;
      case "Tab":
        break; // blur handles it
    }
  };

  const onBlur = (e: React.FocusEvent) => {
    if (wrap.current?.contains(e.relatedTarget as Node | null)) return;
    if (editing) {
      const exact = options.find((o) => o.toLowerCase() === query.trim().toLowerCase());
      if (exact) { choose(exact); return; }
    }
    close(true);
  };

  return (
    <div ref={wrap} className="relative" onBlur={onBlur}>
      <input
        id={id}
        name={name}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        autoComplete={autoComplete}
        spellCheck={false}
        disabled={disabled}
        readOnly={loading}
        placeholder={placeholder}
        className={cn(className, "pr-11")}
        value={editing ? query : value}
        // select the current text so the first keystroke replaces it instead of appending
        onFocus={(e) => e.currentTarget.select()}
        onClick={(e) => {
          if (!editing) e.currentTarget.select();
          if (!open) openList();
        }}
        onChange={(e) => {
          setEditing(true);
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
      />
      {/* chevron: mouse/touch convenience only — the keyboard path is the input itself */}
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        aria-label={open ? `Hide ${noun}` : `Show ${noun}`}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          if (open) close(true);
          else { openList(); wrap.current?.querySelector("input")?.focus(); }
        }}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-charcoal disabled:text-charcoal/40"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className={cn("size-4 transition-transform duration-200", open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 6l5 5 5-5" /></svg>
      </button>

      {open && (
        <div
          className={cn(
            "absolute inset-x-0 z-30 overflow-hidden rounded-[2px] border border-charcoal/25 bg-white shadow-[0_18px_40px_-18px_rgba(57,55,47,0.5)]",
            up ? "bottom-full mb-1" : "top-full mt-1",
          )}
        >
          {shown.length > 0 ? (
            <ul
              ref={list}
              id={listId}
              role="listbox"
              aria-label={noun}
              // keep focus in the input while choosing with the mouse / finger
              onMouseDown={(e) => e.preventDefault()}
              className={cn("relative overflow-y-auto overscroll-contain py-1", LIST_MAX)}
            >
              {shown.map((o, i) => (
                <li
                  key={o}
                  id={optionId(i)}
                  role="option"
                  aria-selected={o === value}
                  onMouseMove={() => active !== i && setActive(i)}
                  onClick={() => choose(o)}
                  className={cn(
                    "cursor-pointer px-4 py-2.5 text-base leading-snug",
                    i === active ? "bg-sand/70" : "",
                    o === value ? "font-semibold text-olive" : "text-charcoal",
                  )}
                >
                  {o}
                </li>
              ))}
            </ul>
          ) : (
            <p id={listId} role="status" className="px-4 py-3 text-sm text-charcoal/75">
              No {noun} match “{query.trim()}”.
            </p>
          )}
        </div>
      )}
      <span className="sr-only" role="status" aria-live="polite">
        {open && editing ? `${shown.length} ${shown.length === 1 ? "match" : "matches"}` : ""}
      </span>
    </div>
  );
}
