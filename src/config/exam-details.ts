import type { ExamDetails } from "@/lib/exam";

/**
 * The exam detail questions, in the order they are asked.
 *
 * - `label` is the field name in the list view and the PDF.
 * - `question` is what the step-by-step view asks.
 * - Add `choices` to make a question multiple choice. The user can then
 *   enter a value (`inputLabel`), pick one of the choices, write their own
 *   text (if `allowCustom`), or leave it out. The PDF prints whichever they
 *   picked. Entering a value is selected by default.
 */
export type DetailField = {
  key: keyof ExamDetails;
  label: string;
  question: string;
  placeholder?: string;
  type?: "text" | "date" | "time" | "textarea";
  choices?: string[];
  /** Label of the "type a value" choice, for multiple-choice questions. */
  inputLabel?: string;
  allowCustom?: boolean;
};

export const DETAIL_FIELDS: DetailField[] = [
  {
    key: "title",
    label: "Exam title",
    question: "What is the exam called?",
    placeholder: "e.g. CS210 - Final MCQ",
  },
  { key: "date", label: "Date", question: "What date is the exam?", type: "date" },
  {
    key: "startTime",
    label: "Start time",
    question: "What time does it start?",
    placeholder: "e.g. 09:30 or 14:00",
    inputLabel: "Enter a time",
    choices: ["Consult the invigilation team", "Check Moodle"],
  },
  {
    key: "duration",
    label: "Duration",
    question: "How long is the exam?",
    placeholder: "e.g. 2 hours",
    inputLabel: "Enter a duration",
    choices: ["Consult the invigilation team", "Check Moodle"],
  },
  {
    key: "description",
    label: "Description or instructions",
    question: "Any description or instructions for candidates?",
    type: "textarea",
    placeholder:
      "e.g. Answer all questions in Section A and two from Section B. Leave a blank line to start a new paragraph.",
  },
];

/** Which answer is picked on a multiple-choice detail question. */
export const DETAIL_INPUT = "input";
export const DETAIL_CUSTOM = "custom";
export const DETAIL_OMIT = "omit";
export const presetChoice = (index: number) => `preset:${index}`;

/** The text a multiple-choice detail resolves to, for the PDF. */
export function resolveDetailChoice(
  field: DetailField,
  choice: string,
  inputValue: string,
  customText: string,
): string {
  if (choice === DETAIL_INPUT) return inputValue;
  if (choice === DETAIL_CUSTOM) return customText;
  if (choice.startsWith("preset:")) return field.choices?.[Number(choice.slice(7))] ?? "";
  return "";
}
