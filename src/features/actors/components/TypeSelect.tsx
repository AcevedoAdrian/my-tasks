interface Props {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

export function TypeSelect({ options, value, onChange }: Props) {
  return (
    <label className="mb-3 flex items-center gap-2 text-sm">
      Tipo
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 rounded-md border border-neutral-300 bg-transparent px-2 py-1.5 dark:border-neutral-600 dark:bg-neutral-800"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
