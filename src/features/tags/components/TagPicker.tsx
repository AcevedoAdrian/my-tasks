import { Tag as TagIcon } from "lucide-react";
import { type KeyboardEvent, useId, useState } from "react";

import type { TagAssignment } from "../../../data/repository";
import { useTagStore } from "../store";
import { describeAssignment, type Option, suggestTags } from "../suggestions";
import { TagChip } from "./TagChip";
import { TagDot } from "./TagDot";

interface Props {
  value: TagAssignment[];
  onChange: (value: TagAssignment[]) => void;
}

const scrollIntoView = (element: HTMLElement | null) =>
  element?.scrollIntoView({ block: "nearest" });

/** The tags of a task: the chosen ones and a field that suggests the rest. */
export function TagPicker({ value, onChange }: Props) {
  const tags = useTagStore((state) => state.tags);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const listId = useId();

  const { matches, create } = suggestTags(query, tags, value);
  const options = create ? [...matches, create] : matches;
  const shown = open && options.length > 0;

  function choose(option: Option) {
    onChange([...value, option.assignment]);
    setQuery("");
    setHighlighted(0);
  }

  function move(step: number) {
    if (!shown) {
      setOpen(true);
      return;
    }
    setHighlighted((highlighted + step + options.length) % options.length);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && !event.ctrlKey && !event.metaKey) {
      // Enter in this field never saves the task.
      event.preventDefault();
      const option = shown ? options[highlighted] : undefined;
      if (option) choose(option);
    } else if (event.key === "Escape" && shown) {
      // Closes the list only, not the editor.
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    }
  }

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
      <div className="relative min-w-40 flex-1">
        <input
          role="combobox"
          aria-label="Agregar etiqueta"
          aria-expanded={shown}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={shown ? `${listId}-${highlighted}` : undefined}
          placeholder="Agregar etiqueta..."
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setHighlighted(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className="w-full bg-transparent py-1 outline-none"
        />
        {shown && (
          <ul
            id={listId}
            role="listbox"
            aria-label="Etiquetas sugeridas"
            // Keeps the focus in the field, also when the list is scrolled.
            onMouseDown={(event) => event.preventDefault()}
            className="absolute top-full left-0 z-10 max-h-48 w-64 overflow-y-auto rounded-md border border-neutral-300 bg-white py-1 shadow-lg dark:border-neutral-600 dark:bg-neutral-800"
          >
            {options.map((option, index) => (
              <li
                key={option.label}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === highlighted}
                ref={index === highlighted ? scrollIntoView : undefined}
                onMouseEnter={() => setHighlighted(index)}
                onClick={() => choose(option)}
                className={`flex cursor-pointer items-center gap-2 px-2 py-1 ${
                  index === highlighted ? "bg-neutral-200 dark:bg-neutral-700" : ""
                }`}
              >
                <TagDot color={option.color} />
                <span className="min-w-0 break-words">
                  {option === create ? `Crear "${option.label}"` : option.label}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
