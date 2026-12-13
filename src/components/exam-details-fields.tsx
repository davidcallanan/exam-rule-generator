"use client";

import {
  DETAIL_CUSTOM,
  DETAIL_FIELDS,
  DETAIL_INPUT,
  DETAIL_OMIT,
  presetChoice,
  type DetailField,
} from "@/config/exam-details";
import { Field, inputClass, PdfText } from "./ui";
import type { ExamBuilder } from "./use-exam-builder";

/** The plain input for a detail: text, date, time or a textarea. */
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

/** Text box for the "Write your own text" answer on a multiple-choice detail. */
export function DetailCustomInput({
  field,
  builder,
  autoFocus,
  className = "",
}: {
  field: DetailField;
  builder: ExamBuilder;
  autoFocus?: boolean;
  className?: string;
}) {
  return (
    <input
      aria-label={`Your own text for ${field.label}`}
      maxLength={200}
      autoFocus={autoFocus}
      className={`${inputClass} ${className}`}
      placeholder="Type your own text"
      value={builder.detailCustomTexts[field.key] ?? ""}
      onChange={(e) => builder.updateDetailCustomText(field.key, e.target.value)}
    />
  );
}

/** Dropdown plus the matching input, for a multiple-choice detail in the list view. */
function ChoiceDetail({
  field,
  builder,
  id,
}: {
  field: DetailField;
  builder: ExamBuilder;
  id: string;
}) {
  const choice = builder.detailChoices[field.key] ?? DETAIL_OMIT;
  return (
    <>
      <select
        id={id}
        className={`${inputClass} ${choice === DETAIL_OMIT ? "text-slate-400" : ""}`}
        value={choice}
        onChange={(e) => builder.setDetailChoice(field.key, e.target.value)}
      >
        <option value={DETAIL_INPUT} className="text-slate-900">
          {field.inputLabel ?? "Enter a value"}
        </option>
        {field.choices?.map((text, i) => (
          <option key={text} value={presetChoice(i)} className="text-slate-900">
            {text}
          </option>
        ))}
        {field.allowCustom ? (
          <option value={DETAIL_CUSTOM} className="text-slate-900">
            Write your own text…
          </option>
        ) : null}
        <option value={DETAIL_OMIT} className="text-slate-900">
          Leave this out
        </option>
      </select>
      {choice === DETAIL_INPUT ? (
        <div className="mt-2">
          <DetailInput field={field} builder={builder} />
        </div>
      ) : null}
      {choice === DETAIL_CUSTOM ? (
        <DetailCustomInput field={field} builder={builder} className="mt-2" />
      ) : null}
      {choice.startsWith("preset:") ? (
        <PdfText
          text={field.choices?.[Number(choice.slice(7))] ?? ""}
          className="mt-2 text-sm text-slate-700"
        />
      ) : null}
    </>
  );
}

/** All detail fields on one page, for the list view. */
export function ExamDetailsFields({ builder }: { builder: ExamBuilder }) {
  return (
    <div className="flex flex-col gap-4">
      {DETAIL_FIELDS.map((field) => (
        <Field key={field.key} label={field.label}>
          {(id) =>
            field.choices ? (
              <ChoiceDetail field={field} builder={builder} id={id} />
            ) : (
              <DetailInput field={field} builder={builder} id={id} />
            )
          }
        </Field>
      ))}
    </div>
  );
}
