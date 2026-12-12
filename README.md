# Exam Rule Generator

A Next.js app for building a printable PDF of exam rules. Users enter the exam details, choose rules from dropdowns, add their own rules, and generate a PDF on the server.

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

All dropdown options are in [`src/config/exam-rules.ts`](src/config/exam-rules.ts). The form and the PDF both read it, so editing that file is all it takes:

- **Section**: a heading in the PDF, such as "During the exam".
- **Category**: one dropdown in the form, such as "Calculators".
- **Option**: one choice in a dropdown. `label` is what the user sees in the dropdown, and `text` is the sentence printed in the PDF.

Every category gets a "Not included" choice automatically. Set `defaultOptionId` to choose which option is pre-selected. Keep ids stable once they are in use, because the form sends ids to the server, not text.

For example, to add a "Dictionaries" dropdown under "Permitted materials":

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

## How it fits together

| File | What it does |
| --- | --- |
| `src/config/exam-rules.ts` | Rule sections, categories and options |
| `src/components/exam-rule-form.tsx` | The form and PDF preview (client component) |
| `src/app/api/exam-pdf/route.ts` | `POST /api/exam-pdf`, which returns the PDF |
| `src/lib/exam.ts` | Request types, plus validation that turns selected ids back into rule text |
| `src/lib/pdf/exam-rules-document.tsx` | The PDF layout, built with `@react-pdf/renderer` |

The server only accepts option ids that exist in the config, so custom rules are the only free text that can reach the rules list.

In the PDF styles, set `lineHeight` on individual text styles, never on the `Page`. A page-level line height is inherited by the fixed footer and stops it from rendering.
