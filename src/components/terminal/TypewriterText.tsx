"use client";
import { useTypewriter } from "@/hooks/useTypewriter";

export function TypewriterText({
  text,
  speed = 30,
  className,
}: {
  text: string;
  speed?: number;
  className?: string;
}) {
  const { text: out } = useTypewriter(text, speed);
  return <span className={className}>{out}</span>;
}
