import { type KeyboardEvent, type ReactNode, type Ref, useId, useState } from "react";

export interface AutocompleteOption {
  key: string;
  content: ReactNode;
  choose: () => void;
}

interface Props {
  /** Name of the field, also shown while it is empty. */
  label: string;
  listLabel: string;
  query: string;
  onQueryChange: (query: string) => void;
  options: AutocompleteOption[];
  ref?: Ref<HTMLInputElement>;
}

const scrollIntoView = (element: HTMLElement | null) =>
  element?.scrollIntoView({ block: "nearest" });

/** A text field with a list of options to choose with the keyboard or the mouse. */
export function Autocomplete({ label, listLabel, query, onQueryChange, options, ref }: Props) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const listId = useId();
  const shown = open && options.length > 0;

  function choose(option: AutocompleteOption) {
    option.choose();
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
    <div className="relative min-w-40 flex-1">
      <input
        ref={ref}
        role="combobox"
        aria-label={label}
        aria-expanded={shown}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={shown ? `${listId}-${highlighted}` : undefined}
        placeholder={`${label}…`}
        value={query}
        onChange={(event) => {
          onQueryChange(event.target.value);
          setHighlighted(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="focus-line w-full bg-transparent py-1 placeholder:text-muted"
      />
      {shown && (
        <ul
          id={listId}
          role="listbox"
          aria-label={listLabel}
          // Keeps the focus in the field, also when the list is scrolled.
          onMouseDown={(event) => event.preventDefault()}
          // No wider than the field, so that it never goes past the edge of a narrow panel.
          className="absolute top-full left-0 z-10 mt-1 max-h-48 w-64 max-w-full overflow-y-auto rounded-lg border border-divider bg-surface py-1 shadow-panel"
        >
          {options.map((option, index) => (
            <li
              key={option.key}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === highlighted}
              ref={index === highlighted ? scrollIntoView : undefined}
              onMouseEnter={() => setHighlighted(index)}
              onClick={() => choose(option)}
              className={`flex cursor-pointer items-center gap-2 px-2.5 py-1.5 ${
                index === highlighted ? "bg-selected" : ""
              }`}
            >
              {option.content}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
