"use client";

import type { ExamDetails } from "@/lib/exam";
import { Field, inputClass } from "./ui";
import type { ExamBuilder } from "./use-exam-builder";

export type DetailField = {
  key: keyof ExamDetails;
  label: string;
  /** Asked as the question in the step-by-step view. */
  question: string;
  placeholder?: string;
  type?: "text" | "date" | "time" | "textarea";
};

export const DETAIL_FIELDS: DetailField[] = [
  { key: "title", label: "Exam title", question: "What is the exam called?", placeholder: "e.g. Data Structures – Final Exam" },
  { key: "courseCode", label: "Course code", question: "What is the course code?", placeholder: "e.g. CS2010" },
  { key: "institution", label: "Institution", question: "Which institution or department?", placeholder: "e.g. School of Computer Science" },
  { key: "date", label: "Date", question: "What date is the exam?", type: "date" },
  { key: "startTime", label: "Start time", question: "What time does it start?", type: "time" },
  { key: "duration", label: "Duration", question: "How long is the exam?", placeholder: "e.g. 2 hours" },
  { key: "location", label: "Location", question: "Where is it being held?", placeholder: "e.g. Main Hall" },
  { key: "examiner", label: "Examiner", question: "Who is the examiner?", placeholder: "e.g. Dr. Jane Smith" },
  {
    key: "description",
    label: "Description or instructions",
    question: "Any description or instructions for candidates?",
    type: "textarea",
    placeholder:
      "e.g. Answer all questions in Section A and two from Section B. Leave a blank line to start a new paragraph.",
  },
];

export function DetailInput({
  field,
  builder,
  id,
  autoFocus,
}: {
  field: DetailField;
  builder: ExamBuilder;
  id?: string;
  autoFocus?: boolean;
}) {
  const { key, placeholder, type = "text" } = field;
  const value = builder.details[key];
  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    builder.updateDetail(key, e.target.value);
  return type === "textarea" ? (
    <textarea
      id={id}
      rows={4}
      maxLength={2000}
      autoFocus={autoFocus}
      aria-label={id ? undefined : field.label}
      className={inputClass}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
  ) : (
    <input
      id={id}
      type={type}
      maxLength={200}
      autoFocus={autoFocus}
      aria-label={id ? undefined : field.label}
      className={inputClass}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
  );
}

/** All detail fields on one page, for the list view. */
export function ExamDetailsFields({ builder }: { builder: ExamBuilder }) {
  return (
    <div className="flex flex-col gap-4">
      {DETAIL_FIELDS.map((field) => (
        <Field key={field.key} label={field.label}>
          {(id) => <DetailInput field={field} builder={builder} id={id} />}
        </Field>
      ))}
    </div>
  );
}
