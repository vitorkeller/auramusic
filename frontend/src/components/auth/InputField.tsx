import type { LucideIcon } from "lucide-react";
import { useId } from "react";
import { Label } from "@/components/ui/label";

type Props = {
  label: string;
  type: string;
  placeholder: string;
  autoComplete: string;
  icon: LucideIcon;
  value: string;
  onChange: (value: string) => void;
};

export function InputField({
  label,
  type,
  placeholder,
  autoComplete,
  icon: Icon,
  value,
  onChange,
}: Props) {
  const id = useId();

  return (
    <div className="flex flex-col">
      <Label htmlFor={id} className="pl-5 pb-2 pt-3 text-base text-white">
        {label}
      </Label>

      {/* fundo opaco em --field-bg: o autofill (globals.css) pinta a mesma cor */}
      <div className="flex items-center overflow-hidden w-full md:w-120 border border-white/10 rounded-full [--field-bg:#1c1c1c] hover:[--field-bg:#242424] bg-(--field-bg) focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/40 transition-colors">
        <Icon size={20} className="ml-6 mr-4 shrink-0 opacity-60" aria-hidden />
        <input
          id={id}
          className="field-autofill self-stretch w-full min-w-0 py-4 pr-4 bg-transparent text-white outline-none"
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}
