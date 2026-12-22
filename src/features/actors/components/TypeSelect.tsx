import { FIELD } from "../../../components/field";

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
        className={`${FIELD} min-w-0 flex-1`}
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
