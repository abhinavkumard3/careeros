import React, { useId } from "react";

export function createUniqueId(prefix = "cp"): string {
  const randomPart = Math.random().toString(36).substring(2, 9);
  const timePart = Date.now().toString(36);
  return prefix + "_" + timePart + "_" + randomPart;
}

interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: (id: string, ariaDescribedBy?: string) => React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  required,
  hint,
  children,
  className = "",
}) => {
  const id = useId();
  const errorId = useId();
  const hintId = useId();

  const describedByParts: string[] = [];
  if (hint) describedByParts.push(hintId);
  if (error) describedByParts.push(errorId);
  const ariaDescribedBy = describedByParts.length > 0 ? describedByParts.join(" ") : undefined;

  return React.createElement(
    "div",
    { className: "space-y-1.5 " + className },
    React.createElement(
      "label",
      { htmlFor: id, className: "block text-xs font-medium text-slate-700 dark:text-slate-300" },
      label,
      required ? React.createElement("span", { className: "text-rose-500 ml-1" }, "*") : null
    ),
    hint ? React.createElement("p", { id: hintId, className: "text-[11px] text-slate-500" }, hint) : null,
    children(id, ariaDescribedBy),
    error ? React.createElement("p", { id: errorId, role: "alert", className: "text-xs text-rose-600" }, error) : null
  );
};
