"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";

const EMAIL = "michelpoma457@gmail.com";
const LINKS = [{ label: "LinkedIn", url: "https://www.linkedin.com/in/michelpoma/" }];

export function Contact() {
  const t = useTranslations("sections");
  const [copied, setCopied] = useState(false);

  function copyEmail() {
    navigator.clipboard.writeText(EMAIL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <section id="contact" className="py-20 px-6 max-w-3xl mx-auto">
      <h2 className="text-2xl font-mono mb-8">
        <span className="text-[var(--color-accent)]">$</span> {t("contact")}
      </h2>
      <div className="font-mono text-sm space-y-2">
        <div>
          <span className="text-[var(--color-muted)]">email: </span>
          <button
            type="button"
            onClick={copyEmail}
            className="text-[var(--color-accent)] hover:underline"
          >
            {EMAIL}
          </button>
          {copied && <span className="ml-2 text-[var(--color-muted)]">[copied]</span>}
        </div>
        <div>
          <span className="text-[var(--color-muted)]">links: </span>
          {LINKS.map((l, i) => (
            <span key={l.url}>
              {i > 0 && " · "}
              <a
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--color-accent)] hover:underline"
              >
                {l.label} ↗
              </a>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
