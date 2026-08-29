"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type { Status } from "@/hooks/useChat";

export function PromptInput({
  placeholder,
  onSubmit,
  status,
}: {
  placeholder: string;
  onSubmit: (value: string) => void | Promise<void>;
  status: Status;
}) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [selection, setSelection] = useState(0);
  const [caretLeft, setCaretLeft] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const previousStatusRef = useRef(status);

  const syncSelection = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    setSelection(input.selectionStart ?? input.value.length);
  }, []);

  useLayoutEffect(() => {
    const input = inputRef.current;
    const measure = measureRef.current;
    if (!input || !measure) return;

    const frame = window.requestAnimationFrame(() => {
      setCaretLeft(Math.max(0, measure.getBoundingClientRect().width - input.scrollLeft));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [selection, value]);

  useEffect(() => {
    const previousStatus = previousStatusRef.current;
    previousStatusRef.current = status;

    if (status !== "idle" || previousStatus === "idle") return;

    const frame = window.requestAnimationFrame(() => {
      const input = inputRef.current;
      if (!input) return;
      input.focus({ preventScroll: true });
      input.setSelectionRange(input.value.length, input.value.length);
      setSelection(input.value.length);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [status]);

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (value.trim() && status === "idle") {
        const submittedValue = value;
        setValue("");
        void onSubmit(submittedValue);
      }
    }
  }

  const disabled = status !== "idle";

  return (
    <div
      className={`mt-3 flex min-h-11 shrink-0 items-center gap-2 rounded-lg border bg-[var(--color-bg)] px-3 py-2 font-mono text-sm transition-all duration-200 ${
        disabled
          ? "border-[color-mix(in_srgb,var(--color-accent)_45%,var(--color-border))]"
          : "border-[var(--color-border)] focus-within:border-[var(--color-accent)] focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_10%,transparent)]"
      }`}
    >
      <span className="text-[var(--color-accent)]">❯</span>
      <div className="relative min-w-0 flex-1 overflow-hidden py-1">
        <span
          ref={measureRef}
          className="pointer-events-none absolute left-0 top-0 invisible whitespace-pre font-mono text-sm"
          aria-hidden="true"
        >
          {value.slice(0, selection)}
        </span>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setSelection(event.target.selectionStart ?? event.target.value.length);
          }}
          onKeyDown={handleKey}
          onKeyUp={syncSelection}
          onClick={syncSelection}
          onSelect={syncSelection}
          onScroll={syncSelection}
          onFocus={() => {
            setFocused(true);
            syncSelection();
          }}
          onBlur={() => setFocused(false)}
          placeholder={disabled ? "" : placeholder}
          disabled={disabled}
          maxLength={2000}
          aria-label={placeholder}
          className="chat-prompt-input w-full bg-transparent font-mono text-sm outline-none caret-transparent placeholder:text-[var(--color-muted)] disabled:opacity-0"
        />
        {focused && !disabled && (
          <span
            className="chat-input-caret"
            style={{ transform: `translate(${caretLeft}px, -50%)` }}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}
