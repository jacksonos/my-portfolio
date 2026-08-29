"use client";

import { useEffect, useState } from "react";

export function useReducedMotion() {
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => setReduce(event.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return reduce;
}
