"use client";
import { useEffect, useRef, useState } from "react";

export function useTypewriter(text: string, speed = 30, enabled = true) {
  const [out, setOut] = useState("");
  const doneRef = useRef(false);
  const onDoneRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!enabled) {
      setOut(text);
      doneRef.current = true;
      onDoneRef.current?.();
      return;
    }
    doneRef.current = false;
    setOut("");
    let i = 0;
    const id = setInterval(() => {
      i++;
      setOut(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(id);
        doneRef.current = true;
        onDoneRef.current?.();
      }
    }, speed);
    return () => clearInterval(id);
  }, [text, speed, enabled]);

  return {
    text: out,
    isDone: doneRef.current,
    onDone: (cb: () => void) => {
      onDoneRef.current = cb;
    },
  };
}
