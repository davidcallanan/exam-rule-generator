# Exam Rule Generator

A Next.js app for building a printable PDF of exam rules. Users first click through one question per screen (exam details, then each rule, then any custom rules). They then land on a full list view, where they can change any answer and generate the PDF again. Every field is optional. The PDF is generated on the server.

## Running it

The dev environment comes from `shell.nix` (Node 20 and pnpm):

```sh
nix-shell shell.nix
pnpm install
pnpm dev
```

`shell.nix` uses `buildFHSEnv`, so `nix-shell --run "..."` silently does nothing. To run a single command without opening the shell, pipe it in instead:

```sh
echo 'pnpm dev' | nix-shell shell.nix
```

## Changing the rule options

All rule options are in [`src/config/exam-rules.ts`](src/config/exam-rules.ts). The step-by-step view, the list view and the PDF all read it, so editing that file is all it takes:

- **Section**: a heading in the PDF, such as "During the exam".
- **Category**: one question in the step-by-step view and one dropdown in the list view, such as "Calculators".
- **Option**: one choice. `label` is the short name the user picks, and `text` is the sentence printed in the PDF (the step-by-step view shows both).

Every category gets a "Not included" / "Leave this out" choice automatically. Add `allowCustom: true` to a category to also offer "Write your own", where the user types the rule text themselves (see "Late entry"). Set `defaultOptionId` to choose which option is pre-selected. Keep ids stable once they are in use, because the form sends ids to the server, not text.

For example, to add a "Dictionaries" question under "Permitted materials":

```ts
{
  id: "dictionary",
  label: "Dictionaries",
  defaultOptionId: "not-allowed",
  options: [
    { id: "not-allowed", label: "Not allowed", text: "Dictionaries are not permitted." },
    { id: "translation", label: "Translation only", text: "A paper translation dictionary is permitted, subject to inspection." },
  ],
},
```

## Changing the exam detail questions

The exam detail questions (title, date, start time and so on) are in [`src/config/exam-details.ts`](src/config/exam-details.ts). Give a question `choices` to make it multiple choice, as the start time is: the user can enter a value, pick a choice, write their own text (with `allowCustom`), or leave it out.

## How it fits together

| File | What it does |
| --- | --- |
| `src/config/exam-rules.ts` | Rule sections, categories and options |
| `src/config/exam-details.ts` | Exam detail questions, including multiple-choice ones |
| `src/components/exam-builder.tsx` | Switches between the step-by-step view and the list view |
| `src/components/exam-wizard.tsx` | The step-by-step view, one question per screen |
| `src/components/exam-rule-form.tsx` | The list view with the PDF preview |
| `src/components/exam-details-fields.tsx` | The inputs for the exam detail questions |
| `src/components/use-exam-builder.ts` | Form state shared by both views, and the call that generates the PDF |
| `src/app/api/exam-pdf/route.ts` | `POST /api/exam-pdf`, which returns the PDF |
| `src/lib/exam.ts` | Request types, plus validation that turns selected ids back into rule text |
| `src/lib/pdf/exam-rules-document.tsx` | The PDF layout, built with `@react-pdf/renderer` |

The server only accepts option ids that exist in the config, so custom rules are the only free text that can reach the rules list.

In the PDF styles, set `lineHeight` on individual text styles, never on the `Page`. A page-level line height is inherited by the fixed footer and stops it from rendering.
