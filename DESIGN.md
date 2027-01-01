# ShorolMoney design language

Read this before building or changing any screen.

## Genre
Quiet + data. People open the app to get something done and see where their money stands.
- One job per screen. One hero number. Small labels, lots of space.
- Colour means something: green = good or income, red = warning or expense, gold = a reward or a highlight. Never decoration.
- Tell people what a number means in a few words, not just the number.
- One signature moment per area (the cash-flow card, the first-open story, the coin tree). Everything else stays calm.
- Two characters only: the Climber (empty Goals screen) and the coin companion (Home header, its face follows the real month). Do not add others.

## Look
- Tokens live in `app/globals.css`: `--background --card --border --foreground --muted --primary --primary-dark --success --danger --gold --gold-soft --forest --forest-grad`. Never hard-code colours; dark mode redefines the same tokens.
- Corners (set in `globals.css`): cards and sheets 20px (`rounded-2xl` or `rounded-3xl`), controls inside a card 12px (`rounded-xl`), small chips 8px (`rounded-lg`). Inner corner = card corner minus the gap. Cards: 1px `--border`, no heavy shadows.
- Buttons: pill or rounded-2xl, solid `--primary`. Every button shrinks slightly when pressed (global rule in `globals.css`).
- One font family, one icon set (lucide-react), one spacing scale (Tailwind steps).
- Bottom sheets: `fixed inset-0 z-[1000]`, portal to `document.body`. Toast 1100, splash 3000, story 3100.

## Language
- Bangla is the default. Every text has English and Bangla (`useLanguage`). Bangla digits show in Bangla mode only; inputs keep 1 2 3.
- Short and human. Say what happens ("Undo", "Saved"), not what the system does. No lecturing, no shaming.
- Never show invented numbers. Budgets, prices and advice come from the user's own data.

## Moments to design, not skip
Empty screen, saved, undone, streak kept, first week. Each has a short, kind line and one clear next step.

## Rejected (do not bring back)
Lakhpati titles, days-of-freedom counters, rent-to-own, Money Map, class labels, auto-made budgets, My Vision, Opportunities, other mascots.

## Next wave (ideas, only if asked)
Home-screen widget with one number; specific, well-timed reminders; an evening check-in that stops nagging after missed days.
