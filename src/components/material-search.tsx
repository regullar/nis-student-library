import { Search } from "lucide-react";

type MaterialSearchProps = {
  defaultValue?: string;
  compact?: boolean;
  placeholder?: string;
};

export function MaterialSearch({ defaultValue = "", compact = false, placeholder = "Найти эссе, проект, СОР/СОЧ, конспект или совет" }: MaterialSearchProps) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-black/50" size={20} />
      <input
        className={`field pl-12 ${compact ? "py-3" : "py-4 text-base"}`}
        name="q"
        placeholder={placeholder}
        defaultValue={defaultValue}
      />
    </div>
  );
}
