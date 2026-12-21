import { Tag as TagIcon } from "lucide-react";
import { useState } from "react";

import { Autocomplete } from "../../../components/Autocomplete";
import type { TagAssignment } from "../../../data/repository";
import { useTagStore } from "../store";
import { describeAssignment, type Option, suggestTags } from "../suggestions";
import { TagChip } from "./TagChip";
import { TagDot } from "./TagDot";

interface Props {
  value: TagAssignment[];
  onChange: (value: TagAssignment[]) => void;
}

/** The tags of a task: the chosen ones and a field that suggests the rest. */
export function TagPicker({ value, onChange }: Props) {
  const tags = useTagStore((state) => state.tags);
  const [query, setQuery] = useState("");
  const { matches, create } = suggestTags(query, tags, value);

  function toOption(option: Option, label: string) {
    return {
      key: option.label,
      content: (
        <>
          <TagDot color={option.color} />
          <span className="min-w-0 break-words">{label}</span>
        </>
      ),
      choose: () => {
        onChange([...value, option.assignment]);
        setQuery("");
      },
    };
  }

  const options = matches.map((option) => toOption(option, option.label));
  if (create) options.push(toOption(create, `Crear "${create.label}"`));

  return (
    <div className="flex w-full flex-wrap items-center gap-1">
      <TagIcon aria-hidden className="size-4 shrink-0" />
      {value.map((assignment) => {
        const tag = describeAssignment(assignment, tags);
        if (!tag) return null;
        return (
          <TagChip
            key={tag.name}
            name={tag.name}
            color={tag.color}
            onRemove={() => onChange(value.filter((other) => other !== assignment))}
          />
        );
      })}
      <Autocomplete
        label="Agregar etiqueta"
        listLabel="Etiquetas sugeridas"
        query={query}
        onQueryChange={setQuery}
        options={options}
      />
    </div>
  );
}
