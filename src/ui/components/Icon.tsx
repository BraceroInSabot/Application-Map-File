/** Line icons drawn for this app, on a 24 unit grid. No icon library is needed. */
const PATHS = {
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  check: 'M4 12.5l5 5L20 6.5',
  back: 'M15 5l-7 7 7 7',
  next: 'M4 12h16M13 5l7 7-7 7',
  home: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  backup: 'M12 3l8 3v5c0 5-3.5 8.500-8 10-4.500-1.500-8-5-8-10V6zM8.500 12l2.500 2.500 4.500-5',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6',
  pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  leaf: 'M5 19C4 9 11 4 20 4c0 10-5 16-13 15M4 21c3-6 6-9 11-11',
  operator: 'M4 16a8 8 0 0 1 16 0M2 17h20M10 9V5h4v4',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
  bug: 'M9 9a3 3 0 0 1 6 0M8 10h8v5a4 4 0 0 1-8 0zM12 11v8M4 9l4 3M20 9l-4 3M3 15h5M16 15h5M5 21l4-3M19 21l-4-3',
  tag: 'M4 4h8l8 8-8 8-8-8zM8.500 8.500h.01',
  flask: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.500 15h9',
  drop: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z',
  ruler: 'M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2',
  tank: 'M7 8h10v13H7zM9 8V4h6v4M7 13h10M17 11h3v6',
  spray: 'M5 10h8v11H5zM7 10V6h4v4M11 7h3M17 5h.01M20 4h.01M20 8h.01M17 9h.01',
  edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
  eyeOff: 'M3 3l18 18M10 5.500c7-1 11 6.500 11 6.500a18 18 0 0 1-3 3.600M7 7a17 17 0 0 0-4 5s3.500 6.500 9 6.500c1.500 0 2.800-.4 4-1',
  review: 'M6 5h3V3h6v2h3v16H6zM9 13l2 2 4-4',
  file: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7',
  pen: 'M3 17c3-6 6-9 7-7s-3 8-1 8 4-6 5-5-1 4 1 4 3-2 5-3M3 21h18',
  eraser: 'M8 20l-5-5L14 4l7 7-9 9zM9 9l7 7M12 20h9',
  share: 'M12 15V3M7 8l5-5 5 5M5 12v9h14v-9',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  upload: 'M12 16V4M7 9l5-5 5 5M4 21h16',
  alert: 'M12 3l10 18H2zM12 10v5M12 18h.01',
} as const;

export type IconName = keyof typeof PATHS;

/** Decorative: the text beside it carries the meaning, so screen readers skip it. */
export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
