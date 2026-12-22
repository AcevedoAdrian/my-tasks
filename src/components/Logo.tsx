/**
 * A notebook with a check on its cover. Provisional: drawn from the description in
 * docs/guia-de-estilos.md until there is a final graphic.
 */
export function Logo() {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="size-8 shrink-0">
      <rect width="32" height="32" rx="7" className="fill-olive" />
      <path d="M7 0h2v32H7a7 7 0 0 1-7-7V7a7 7 0 0 1 7-7z" className="fill-ochre" />
      <path
        d="M15 16.5l3.5 3.5 7-7.5"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-mist"
      />
    </svg>
  );
}
