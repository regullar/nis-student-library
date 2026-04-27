"use client";

import type React from "react";
import { useEffect, useRef } from "react";

type AutoTextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export function AutoTextarea({ className = "", value, defaultValue, ...props }: AutoTextareaProps) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [value, defaultValue]);

  function resize() {
    const element = ref.current;
    if (!element) {
      return;
    }

    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }

  return <textarea ref={ref} className={`${className} resize-none overflow-hidden`} onInput={resize} value={value} defaultValue={defaultValue} {...props} />;
}
