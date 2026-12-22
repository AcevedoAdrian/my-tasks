import { Select } from "../../../components/Select";

interface Props {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

export function TypeSelect({ options, value, onChange }: Props) {
  return (
    <label className="mb-3 flex items-center gap-2 text-sm">
      Tipo
      <Select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        boxClassName="min-w-0 flex-1"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </label>
  );
}
