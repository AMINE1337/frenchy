# Frenchy design system

Adapted from the Orbit design system (surfaces in steps, after Material 3)
for a French-learning app. The chrome goes quiet so the learning can be loud:
every screen is built from the blocks below, and color is spent only where it
teaches.

**See it:** `/design` shows every block with real Frenchy content. Toggle the
theme there to check dark mode (it writes the same `frenchy-theme` key the
layout init reads).

## Direction

* **Product:** real-life French communication for students and job seekers in
  France — guided daily sessions, stories, conversations, review.
* **Character:** calm chrome, playful moments. The app guides; it does not
  shout from every card.
* **Moments (the exception):** Scroll cards, Games, the mascot, confetti,
  tense highlights, story/category identity colors, and state colors keep
  their color and energy. A moment may be rich; the frame around it may not.
* **Signature:** the state dot/pill. Green, amber and red always mean a state
  (mastered / due / wrong), never decoration. Tense colors are the one other
  meaning-carrying palette: présent, passé composé, futur simple, imparfait
  keep consistent colors wherever they are highlighted.

## Rules

1. **Reuse, never invent.** A screen uses the blocks below. It adds a class of
   its own only for layout (columns, order, a gap). No new card, row, pill,
   number, bar or meta line.
2. **Phone first.** Check every screen on a phone in dark mode before calling
   it done. Nothing runs past the screen's width; long French words wrap.
3. **Quiet chrome, rich moments.** Surfaces, borders and text stay neutral.
   Color appears only as the accent (links, a selection, plain progress), as
   a state, or inside a moment (Scroll, Games, mascot, confetti, tense,
   story identity).
4. **Depth from steps, not shadows.** Canvas, then surface, then surface-2 /
   control, each one step up in dark. Only floating things (modal, toast,
   feedback banner) cast `shadow-float`. Legacy `shadow-card`/`shadow-chunky`
   are no-ops.
5. **One number per card.** If something has a number that matters (words due,
   streak, mastery), it is the large `Figure`. It is not repeated elsewhere
   on the card.
6. **Short meta.** A card or row has at most one quiet line under its title.
   If it wraps to three lines, something should move into the sheet/modal.
7. **Guided, not a library dump.** Home answers "what do I do now" with one
   primary action. The full library lives in Explore, built from the same
   blocks.
8. **Writing:** plain words, sentence case, no trailing period on labels and
   buttons. French facile / Darija / English help text stays short.

## Tokens

All in `app/globals.css` (`:root` and `.dark`), exposed in
`tailwind.config.ts`. Never write a raw color or size where a token exists.
Color tokens are RGB triplets so Tailwind opacity modifiers keep working.

* **Text:** `--ink` (titles), `--ink-2` (secondary), `--muted` (meta,
  ≥ 4.5:1 on `--surface` and `--surface-2` in both themes). Three roles.
  Tailwind: `text-ink`, `text-ink2`, `text-muted`.
* **Surfaces, in steps:** `--canvas` (the page), `--surface` (panels, the
  phone's sheet, cards on canvas), `--surface-2` (cards/inputs inside a
  panel), `--control` and `--control-hover` (secondary/icon buttons),
  `--line` (hairlines). Tailwind: `bg-canvas`, `bg-surface`, `bg-surface2`,
  `bg-control`, `hover:bg-controlHover`, `border-line`.
  * Dark: canvas `#0e0e10`, surface `#161618`, surface-2 `#202023`,
    control `#26262a`, ink `#f2f2f4`.
  * Light: canvas `#f2f2f4`, surface white, surface-2 `#f2f2f4`,
    control `#e8e8ec`, ink `#17171a`.
  * A card picks its fill from where it sits: on a panel or sheet
    `bg-surface2` with no line (`Card flat`), on the bare page `bg-surface`
    with a hairline.
* **Primary:** `--primary` / `--on-primary` (ink on light, off-white on
  dark) for the one main action of a view. Tailwind: `bg-primary
  text-onPrimary`.
* **Accent:** `--accent` (selection, plain progress, focus ring),
  `--accent-ink` (accent as text). Tailwind: `bg-accent`, `text-accentInk`.
* **States:** `--ok`, `--warn`, `--bad` (plus `--sky`), each with `-dot`
  (fills, dots) and `-tint` (pill/banner backgrounds). A `.tone-*` class
  (`ok`, `warning`, `error`, `neutral`, `sky`, `accent`) sets `--tone`,
  `--tone-dot`, `--tone-tint` for pills and bars. Tailwind: `text-ok`,
  `bg-okDot`, `bg-okTint`, `text-warn`, `bg-badTint`, …
* **Moment colors (fixed hex, chrome never):** `leaf`, `sun`, `coral`,
  `sky2`, `grape` in Tailwind, plus story/category colors passed inline.
  White text on leaf/coral/sky2/grape is contrast-pinned by tests.
* **Radius:** `--r-sm` and `--r` 12 (inputs, rows), `--r-lg` 16 (cards),
  `--r-xl` 24 (panels), `--r-sheet` 28 (phone sheet, modal), `--pill`
  (buttons, pills, icon buttons). Tailwind: `rounded-sm|r|lg|xl|sheet|pill`.
  Legacy `rounded-4xl` folds onto `--r-sheet`.
* **Spacing:** multiples of 4 only — 4 8 12 16 20 24 32 40 48
  (`--space-1` … `--space-9`; Tailwind `1/2/3/4/5/6/8/10/12` match). Inside
  a group is tighter than between groups.
* **Legacy aliases:** `--cream` = canvas, `--paper` = surface,
  `--bubble` = surface-2, `--leafdark` = ok. Existing `bg-cream`/`bg-paper`/
  `bg-bubble`/`text-leafdark` classes keep working while screens migrate;
  new code uses the token names.

## Type

| Role | Class | Size and weight | Where |
| --- | --- | --- | --- |
| Page title | `.t-page` | 28 semibold (30 on a phone) | `Heading` |
| Panel title | `.t-panel` | 16 medium; 20 semibold on a phone | `PanelTitle` |
| Row/card title | `.t-row` | 15 medium (16 on a phone) | `Row`, `Card` |
| Body | `.t-body` | 14 regular, ink-2 | default copy |
| Meta | `.t-meta` | 12.5 muted | `Meta` |
| Figure | `.t-figure` | 28 semibold, tabular numbers | `Figure` |

Weights stay at 400, 500 and 600. Hierarchy comes from size and color, not
weight: legacy `font-bold`/`font-extrabold`/`font-black` utilities are capped
at 600 in `globals.css` until screens drop them.

## Blocks

All in `components/ui.tsx` (modal in `components/Modal.tsx`).

| Block | Use it for | API |
| --- | --- | --- |
| **Sheet** | The page's content on a phone | `Sheet`: surface, 28px top corners. Panels inside it are plain sections or `Card flat` |
| **Panel** | A section of a page | `Panel` with `title`, `icon`, `count`, `action`; body is `children` |
| **PanelTitle** | A section's heading | `PanelTitle` with optional `icon`, `count`, `action` |
| **Card** | One thing that stands on its own: a lesson, a story, a path | `Card` with `title`, `meta`, `pill`/`trailing`, `flat` inside a panel; `onClick`/`href` makes it open (› after the title) |
| **Row** | An item in a list: a review item, a word, a chapter | `Row` with `leading`, `title`, one `meta` line, one `pill`/`trailing`; `divider` for hairlines; no box |
| **Figure** | The one number that matters | `Figure value={12} label="mots à revoir"` |
| **Progress** | One goal or share | `Progress value={0.45}` (fraction 0–1); `tone` for a state, accent otherwise, `color` only in a moment |
| **Meta** | The last quiet line of a card or row | `Meta` with children, or `items` (one span per fact) |
| **Pill** | A state or tense in words | `Pill tone="ok\|warning\|error\|neutral\|sky\|accent"`, `dot` for the state dot |
| **CountPill** | How many, beside a title | `CountPill count={12}` or children |
| **Btn** | Actions | `Btn variant="primary\|secondary\|outline\|small\|link\|danger\|icon"`; pills. Primary = the one main action; outline = secondary inside a card; small = in rows; icon = round. `href` renders a link, `color` is a moment/state fill only |
| **Tabs** | The views of one page | `Tabs items value onChange`: plain words on a hairline, ink bar on the open one, optional count |
| **Segmented** | A small choice: language, level, mode | `Segmented options value onChange`; selected is the primary pill |
| **Field** | Forms | `Field label hint error` with an input as children, or `value`/`onChange` for a plain input |
| **Empty** | Nothing here yet | `Empty icon title description actionLabel onAction` (or an `action` node) |
| **Heading** | Page heading | `Heading title subtitle action`; `quiet` keeps the title for screen readers when the toolbar already names the place |
| **Modal** | Editing/choosing one thing | `Modal` (portal to body, Esc/backdrop close, scroll lock, focus trap): surface, sheet radius, `shadow-float`, sticky header/footer |

Legacy exports kept for unmigrated screens: `ChunkyButton` (primary `Btn`;
an explicit `color` stays as a moment/state fill), `GhostButton`
(secondary), `ProgressBar` (= `Progress`), `Stars`, `Mascot` (neutral bubble,
no shadow), `Confetti`, `FeedbackBanner` (state tint + primary `Btn`),
`SkeletonCards` (neutral blocks).

## Before shipping a screen

- [ ] Built only from the blocks above; no new card, row, pill or number class.
- [ ] One large figure per card at most; meta on one line on a phone.
- [ ] Colors only from tokens; green/amber/red only for states, rich color
      only inside a moment.
- [ ] No shadow on anything that does not float; outline buttons only inside
      cards; no box inside a box on a phone.
- [ ] One primary button per view; everything else secondary/outline/link.
- [ ] Checked on a phone in dark mode and light mode: nothing cut off,
      nothing crowded, one clear thing to look at.
- [ ] `/design` updated if a block changed.

## Migration notes

* Foundation first: tokens, Tailwind mapping, blocks, modal, `/design`.
  Legacy aliases (`cream`/`paper`/`bubble`/`leafdark`, `shadow-card` as
  none, weight cap, `.btn-chunky` as a pill) mean unmigrated screens already
  sit on the neutral chrome without edits.
* Then one area at a time: replace hand-rolled cards/rows/pills/buttons with
  blocks, drop `color` props that are not a moment/state, drop
  `font-extrabold`/`font-black`, and delete the old classes. Suggested
  order: guided home, Explore/library, conversations, masters, reading,
  lab, games chrome (game surfaces themselves stay rich).
* `.btn-chunky` border-radius is layered so a not-yet-migrated card-button
  with `rounded-3xl` keeps its corners; a plain button is a pill. When a
  screen migrates to `Card`, that exception goes away with it.
* Theme: `.dark` on `<html>`, init in `app/layout.tsx` from
  `localStorage["frenchy-theme"]` (`"dark"`/`"light"`), else the system
  preference. Anything toggling theme must write that key.
* Not in scope for the foundation: Scroll/Games/mascot/confetti/tense
  palettes (moments), audio, account sync. Those keep their own colors by
  design, inside a quiet frame.
