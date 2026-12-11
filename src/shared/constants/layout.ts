export const Space = {
  gutter: 20,
  section: 15,
  item: 12,
  inline: 8,
  stack: 4,
} as const;

/** Widths that keep the layout phone-shaped on a tablet or the web. */
export const Width = {
  /** The content column: pages, setup screens and sheets centre at this width plus their padding. */
  column: 420,
} as const;

export const Radius = {
  /** Text fields and form error boxes. */
  touch: 12,
  /** Buttons (Figma "Hol" button). */
  button: 8,
  /** Top corners of the white sheet over the teal band. */
  sheet: 28,
} as const;
