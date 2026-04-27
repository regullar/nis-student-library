"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

type FormSubmitButtonProps = {
  children: ReactNode;
  pendingText: string;
  className?: string;
  name?: string;
  value?: string;
};

export function FormSubmitButton({ children, pendingText, className = "btn btn-primary", name, value }: FormSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button className={className} type="submit" name={name} value={value} disabled={pending}>
      {pending ? pendingText : children}
    </button>
  );
}
