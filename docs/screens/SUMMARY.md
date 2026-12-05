# UI redesign (Prompt 3): before / after

Screens: `docs/screens/before/*.png` (old) and `docs/screens/*.png` (new), each at 375×812 and 1440×900.
Regenerate with `node scripts/screens.ts` against `vite preview --port 5191`.

## What changed (look and layout only; no logic, data, copy or flow changes)

- **Design system** in `src/components/ui.tsx`: ActionCard, IconBadge, IconTile, Chip, QuizOption, Option, BottomBar, ScreenHead/Title, Notice, Sheet (max 520), and the Listen pill. Screens use these, not their own copies of styles.
- **Tokens** (`src/index.css`): warm cream background, white cards, one terracotta accent, neutral soft shadows. Plus Jakarta Sans + Noto Sans Ethiopic, 17px body.
- **Tibeb** (`src/components/Tibeb.tsx`): an original woven SVG pattern. It appears only as the 8px app header band, the corner on the 3 main home cards, the certificate frame and the Hewan notice. It never appears on the weather disguise.
- **Layout**: one 520px column. On desktop the column sits on the background. Main actions are in the lower half, and Next / Back / Send are pinned at the bottom (with a safe-area inset).
- **Screens**:
  - Home: primary Help now card, then 2 cards, then 3 tiles.
  - Help now: a compact silent-alert card. The old coloured pulse ring is gone.
  - Find a safe place: 2-column icon chips.
  - Hewan:
    - a shield notice;
    - an original monogram avatar;
    - a Listen pill on every reply;
    - 2-column icon chips;
    - danger and support cards with an accent border.
  - Story: 5 big icon-tile steps.
  - Proof: thumbnail, "Proof stamp" badge and a short fingerprint.
  - Learn: a winding path (open, done and locked nodes) and QuizOption answers.
  - Certificate:
    - a Tibeb frame;
    - a new illustration of a young woman in a white Habesha Kemis;
    - confetti in accent, gold and ink that stops after about 3.5s.
  - Decks: a card with pinned Back/Next.
- **Icons**: Lucide outline, size 22, stroke 1.75. Only selected icons are filled.

## Checks

- Nothing in the app is wider than 520px, and there is no horizontal scroll at 375px (checked on 20 screens at both sizes).
- axe (WCAG 2 A/AA + best practice): 0 violations on all 20 screens at 375 and 1440, including colour contrast.
- Lighthouse accessibility: 100 on `/` and `/learn`.
- Behaviour suite: 54/54 pass (decoy, vault, share, Hewan crisis, learn gating, offline, insights). Unit tests: 37/37 pass.

## Known

- The silent-alert subtitle keeps the existing reviewed copy. The shorter "Your people get your area. No sound." has no reviewed Amharic or Afaan Oromoo translation yet.
- The Listen label keeps the reviewed feminine "አዳምጪ" rather than "ስማ", which is masculine.
