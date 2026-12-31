# Visual Foundations

This page settles the visual foundation rules listed in the [Design overview](README.md): color usage, dark appearance
and high contrast, typography and type scale, layout, spacing and density, concentric corners and borders, elevation
and stacking, icons, and copy and numeric formatting.

All concrete token names live in [Tokens and themes](tokens-and-themes.md); App X Shell's brand expression lives in
[Shell UI](shell-ui.md).

## 1. Color system and usage discipline

- **Semantic roles only.** Component looks read semantic role tokens (`foreground`, `muted-foreground`, `primary`,
  `primary-ink`, `destructive`, `destructive-ink`, `info`, `success`, `warning`, `*-subtle`), never hue names or literal hex/OKLCH values.
- **90 / 10 visual hierarchy.** At least 90% of a screen stays neutral (paper, ink, raised surface, hairline border).
  Color is reserved for the primary action, current selection, focus ring, and genuine status signals.
- **One accent per view.** Platform themes follow `--system-accent`. Under Shell UI, each shell uses its one solid
  product color as `primary`; never mix two product colors in one screen.
- **Contrast floors (enforced on import and at runtime).**
  - Body text on its surface: **≥ 4.5:1** (normal), **≥ 7:1** (high contrast).
  - Large text, icons, focus rings and filled-control labels (`primary-foreground` on `primary`, `destructive-foreground`
    on `destructive`): **≥ 3:1** (decision 0007). An app's product color is deepened until its label has **5:1**
    (decision 0020); the system's accent is drawn as given.
  - A label on glass in a color keeps **≥ 3:1** whatever lies behind it, so the color stays at 86% or denser. A label on
    glass without a color is `foreground`; over a busy picture take `glass`, not `"clear"`.

## 2. Typography and type scale

Every theme shares the exact same 7-step size and line-height scale so switching themes never reflows layouts. Themes
may adjust Latin font family, weight (`font-weight-label`, `font-weight-title`), and tracking (`tracking-title`).

| Role       | Pointer (pt / lh) | Touch (pt / lh) | Weight token        | Typical use                                         |
| ---------- | ----------------- | --------------- | ------------------- | --------------------------------------------------- |
| `caption`  | 11 / 16           | 12 / 16         | 400 (or 500 badge)  | Badges, timestamps, metadata tags                   |
| `detail`   | 12 / 16           | 13 / 20         | 400                 | Subtitles, field descriptions, table details        |
| `body`     | 13 / 20           | 15 / 20         | 400                 | Paragraphs, rows, menu items, options, field values |
| `label`    | 14 / 20           | 15 / 20         | `font-weight-label` | Buttons, form labels, segments                      |
| `title`    | 16 / 24           | 16 / 24         | `font-weight-title` | Card headings, dialog titles, section titles        |
| `headline` | 20 / 28           | 22 / 28         | `font-weight-title` | Screen headers, page titles                         |
| `display`  | 26 / 32           | 28 / 36         | `font-weight-title` | Empty states, hero readouts                         |

### Rules

- **A row to read is `body`, a control to press is `label`.** Menu items, options and list rows are lists of text;
  buttons and segments are controls. The heading of a group in a menu or a list of options is `caption` in
  `muted-foreground`, in every popup; in Apple it is bold, and the keys of a command are `body`, as the system's are.
- **CJK fallback table (fixed across themes):** macOS/iOS → `PingFang SC`, `Hiragino Sans GB`; Windows →
  `Microsoft YaHei UI`; Android/Linux/Web → `Noto Sans CJK SC`, `Source Han Sans SC`.
- **Monospace and tabular numbers:** code, hashes, peer IDs and terminal snippets use `font-mono`. Live metrics
  (latency, counts, clocks, sizes) set `fontVariant: ["tabular-nums"]` (`Text` `tabular` prop).
- **Dynamic text scaling:** containers grow with text up to 200% system text scale; truncation is permitted only where
  full text is immediately accessible (tooltip, detail pane, copy). A long option or command in a list therefore wraps
  under a finger, which has no tooltip; under a pointer it stays on one line. A chosen value stays on one line in its field.

## 3. Layout, 4-point grid, sizing and density

- **Base grid:** 4-point spatial grid (`gap-1` = 4 pt, `gap-2` = 8 pt, `gap-3` = 12 pt, `gap-4` = 16 pt).
- **Four gaps, by what the two parts are to each other.** The closer they belong together, the smaller the gap:

  | Token                 | Gap | Between                                                                                  |
  | --------------------- | --- | ---------------------------------------------------------------------------------------- |
  | `space-row-gap`       | 2   | Lines or rows that read as one: a label and its description, menu rows, parts of a track |
  | `space-part-gap`      | 4   | Parts of one thing: a label and its control, a dialog's title and its text               |
  | `space-control-gap`   | 8   | Things side by side: an icon and its label, the buttons of a footer                      |
  | `space-container-gap` | 12  | Groups: header, body and footer of a panel, the fields of a form                         |

- **A panel of rows has `space-popup` (4 pt, 5 in Apple under pointer) around them;** a panel of content has `space-container`, and so has a sheet
  or a toast toward the edge of the window, past the safe area.
- **A panel at the bottom of a phone reaches the edge of the screen; what is in it does not.** Its lower corners are
  square, and its last row ends `space-popup` above the safe area, or above the keyboard while that is up. On its side a
  phone keeps the rows clear of the notch too. This is the component's work (`popupChromeProps`, `Sheet`), never the
  app's.
- **Sizing follows input, not OS:**
  - Pointer sizing (`control-sm/md/lg` = 24 / 28 / 32 pt by default and 24 / 32 / 40 pt under Shell UI,
    `icon-sm/md/lg` = 12 / 16 / 20 pt).
  - Touch sizing (`control-sm/md/lg` = 36 / 44 / 48 pt, `icon-sm/md/lg` = 16 / 20 / 24 pt, `hit-min` = 44 pt, and at least 48 pt on
    Android).
  - Visual controls smaller than `hit-min` extend their pressable area via `hitSlop` without distorting layout. The rows of a menu
    or a list lie against each other, so each is a whole hit target high.
- **What lies centered in a small control lies there to the pixel.** Sizes are in points, and at 125% or 150% a point is
  no whole pixel: a dot of 10 in a ring of 20 is 15 pixels in 30, which leaves 7 on one side and 8 on the other. So the
  outer part gets a whole number of pixels, and the inner one the nearest size that leaves the same on both sides
  (`onPixels` in `components/core/metrics.ts`). It holds for the dot of a radio, the mark of a checkbox and the knob of a
  switch or slider, in every theme.
- **Density:** Standard is the default. Compact (`control-sm/md/lg` = 20 / 24 / 28 pt, `space-control-x` = 8 pt,
  `space-button-x` = 10 pt) is the user's choice for the whole app and tightens pointer sizing only.

## 4. Concentric corners and hairlines

- **Concentric formula:** whenever a rounded element sits inside a rounded container with padding `p`,
  `r_inner = max(0, r_outer - p)`. Where the inner radius is given, the padding follows from it: a list in a floating bar,
  or a panel on a picture, lies `space-popup` from the edge. Under Shell UI with a pointer: `radius-container` (16) − the panel's padding (4) =
  `radius` (12).
- **Corner curve:** continuous curvature (`corner-squircle` / `borderCurve: "continuous"`) on all rectangular boxes;
  circular on capsules, dots and spinners.
- **Hairlines:** dividers (`Separator`, the edge of a bar) use `stroke-hairline` (1 pt, or 0.5 pt under Apple). Controls and
  cards use `stroke-control` (1 pt). A theme may write `line` as a veil, so that it shows on every layer; it is
  opaque under high contrast.
- **What stands beside a heading is level with its first line.** The close button of a dialog, a sheet or a toast is
  centered on the title, however many lines the title has.

## 5. Elevation and 5-layer stacking

Five fixed layers from bottom to top: `base` → `content` → `chrome` → `modal` → `float`.

- **Light appearance** distinguishes layers with crisp borders (`line` / `border`), surface tint contrast (`background`
  vs `card`), and shadows on `modal` and `float`. A theme may give `content` a smaller one, as Shell UI and Material do.
- **One shadow per stack:** only a card on the page is raised. In an overlay, a floating Panel or another card it is flat, a 5% tint of
  the text color, because the surface it is part of has the shadow.
- **Dark appearance** distinguishes layers primarily through OKLCH lightness steps (+0.02 to +0.03 per step above
  `base`), keeping shadows restrained so surfaces never look muddy.
- **Glass never lies on glass:** do not give `glass` to a control that sits on a `Panel` or another glass surface.

## 6. Icons, copy and numeric formatting

- **Icons:** one consistent 1.5 pt stroke icon set sized strictly by `icon-sm` / `icon-md` / `icon-lg`. Decorative icons
  are hidden from screen readers; standalone action icons require `accessibilityLabel`.
- **Copy:** concise, verb-first labels on buttons ("Save", "Approve", "Disconnect"); no trailing periods on labels or
  short descriptions; sentence case on general copy (platform themes may follow platform title-case menu conventions).
- **Ellipsis:** the single character `…`, never three periods. It ends the name of a button or a menu item that needs more
  from the user before it is done, such as one that opens a dialog ("Clear completed…", "New project…"), and not one that
  acts at once. The title of what opens has none. A link to a page or a row that opens its details has none either.
- **Dates and times:** a short date and a time of day are written as the system writes them
  ([Languages](interaction-and-motion.md#7-languages-and-reading-direction)), never in a format of the page's own.
- **Numbers and empty values:** real minus sign (`−`, U+2212) for negative numbers; em-dash (`—`) for unavailable
  metrics; non-breaking space between value and unit (`14 ms`, `2.4 MB`).
