"use client";

import { useState } from "react";
import {
  CUSTOM_OPTION,
  NOT_INCLUDED,
  RULE_SECTIONS,
  type RuleCategory,
  type RuleSection,
} from "@/config/exam-rules";
import { CustomRulesEditor } from "./custom-rules-editor";
import {
  DETAIL_CUSTOM,
  DETAIL_FIELDS,
  DETAIL_INPUT,
  DETAIL_OMIT,
  presetChoice,
  type DetailField,
} from "@/config/exam-details";
import { DetailCustomInput, DetailInput } from "./exam-details-fields";
import { inputClass, linkButtonClass, primaryButtonClass, secondaryButtonClass } from "./ui";
import type { ExamBuilder } from "./use-exam-builder";

type Step =
  | { kind: "detail"; field: DetailField }
  | { kind: "rule"; section: RuleSection; category: RuleCategory }
  | { kind: "custom" };

// One question per screen: each exam detail, each rule dropdown in the
// config, then custom rules.
const STEPS: Step[] = [
  ...DETAIL_FIELDS.map((field) => ({ kind: "detail" as const, field })),
  ...RULE_SECTIONS.flatMap((section) =>
    section.categories.map((category) => ({ kind: "rule" as const, section, category })),
  ),
  { kind: "custom" },
];

function OptionCard({
  label,
  text,
  selected,
  muted,
  onClick,
}: {
  label: string;
  text?: string;
  selected: boolean;
  muted?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      autoFocus={selected}
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
        selected
          ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
          : "border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50"
      }`}
    >
      <span
        aria-hidden
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
          selected ? "border-slate-900" : "border-slate-300"
        }`}
      >
        {selected ? <span className="h-2 w-2 rounded-full bg-slate-900" /> : null}
      </span>
      <span>
        <span className={`block text-sm font-semibold ${muted ? "text-slate-600" : "text-slate-900"}`}>
          {label}
        </span>
        {/* Skip the sentence when it only repeats the label. */}
        {text && text.replace(/\.$/, "") !== label ? (
          <span className="mt-0.5 block text-sm text-slate-500">{text}</span>
        ) : null}
      </span>
    </button>
  );
}

/** A multiple-choice detail question, such as the start time. */
function ChoiceDetailStep({
  field,
  builder,
  onPicked,
}: {
  field: DetailField;
  builder: ExamBuilder;
  onPicked: () => void;
}) {
  const choice = builder.detailChoices[field.key] ?? DETAIL_OMIT;
  // Choices that need typing stay on this step; the rest move straight on.
  function pick(value: string, moveOn: boolean) {
    builder.setDetailChoice(field.key, value);
    if (moveOn) onPicked();
  }
  return (
    <div role="radiogroup" aria-label={field.question} className="flex flex-col gap-2">
      <OptionCard
        label={field.inputLabel ?? "Enter a value"}
        selected={choice === DETAIL_INPUT}
        onClick={() => pick(DETAIL_INPUT, false)}
      />
      {choice === DETAIL_INPUT ? (
        <div className="mb-1">
          <DetailInput field={field} builder={builder} autoFocus />
        </div>
      ) : null}
      {field.choices?.map((text, i) => (
        <OptionCard
          key={text}
          label={text}
          selected={choice === presetChoice(i)}
          onClick={() => pick(presetChoice(i), true)}
        />
      ))}
      {field.allowCustom ? (
        <OptionCard
          label="Write your own"
          text="Type exactly what the PDF should say."
          selected={choice === DETAIL_CUSTOM}
          onClick={() => pick(DETAIL_CUSTOM, false)}
        />
      ) : null}
      {choice === DETAIL_CUSTOM ? (
        <DetailCustomInput field={field} builder={builder} autoFocus className="mb-1" />
      ) : null}
      <OptionCard
        label="Leave this out"
        text={`Don't show the ${field.label.toLowerCase()} in the PDF.`}
        muted
        selected={choice === DETAIL_OMIT}
        onClick={() => pick(DETAIL_OMIT, true)}
      />
    </div>
  );
}

/** Today's date as YYYY-MM-DD in the user's time zone, the format of <input type="date">. */
function todayIso(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Walks through the exam details, then each rule one at a time, then custom rules. */
export function ExamWizard({
  builder,
  onFinish,
  onSkip,
}: {
  builder: ExamBuilder;
  onFinish: () => void;
  onSkip: () => void;
}) {
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;
  const { details, selections, updateSelection, customOptionTexts, updateCustomOptionText } =
    builder;
  // On the date question, an empty answer offers today's date instead of "Skip".
  const offerToday = step.kind === "detail" && step.field.type === "date" && !details.date;

  function next() {
    if (offerToday) builder.updateDetail("date", todayIso());
    if (isLast) onFinish();
    else setIndex((i) => i + 1);
  }

  function back() {
    setIndex((i) => Math.max(0, i - 1));
  }

  function choose(categoryId: string, optionId: string) {
    updateSelection(categoryId, optionId);
    next();
  }

  const progress = Math.round(((index + 1) / STEPS.length) * 100);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-4 text-sm text-slate-500">
        <span>
          Step {index + 1} of {STEPS.length}
        </span>
        <button type="button" className={linkButtonClass} onClick={onSkip}>
          Skip to the full list
        </button>
      </div>
      <div
        className="mb-6 h-1.5 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-slate-900 transition-all" style={{ width: `${progress}%` }} />
      </div>

      <form
        // Re-mount on each step so autoFocus moves to the new step's input.
        key={index}
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        {step.kind === "detail" ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Exam details</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">
              {step.field.choices ? (
                step.field.question
              ) : (
                <label htmlFor={`detail-${step.field.key}`}>{step.field.question}</label>
              )}
            </h2>
            {step.field.choices || step.field.type === "date" ? (
              <p className="mb-6 mt-1 text-sm text-slate-500">
                {step.field.choices
                  ? "Choose one. You can change it later."
                  : "Pick a date, or use today's."}
              </p>
            ) : (
              <div className="mb-6" />
            )}
            {step.field.choices ? (
              <ChoiceDetailStep field={step.field} builder={builder} onPicked={next} />
            ) : (
              <DetailInput
                field={step.field}
                builder={builder}
                id={`detail-${step.field.key}`}
                autoFocus
              />
            )}
          </>
        ) : null}

        {step.kind === "rule" ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {step.section.title}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">{step.category.label}</h2>
            <p className="mb-6 mt-1 text-sm text-slate-500">
              {step.category.hint ?? "Choose one. You can change it later."}
            </p>
            <div role="radiogroup" aria-label={step.category.label} className="flex flex-col gap-2">
              {step.category.options.map((option) => (
                <OptionCard
                  key={option.id}
                  label={option.label}
                  text={option.text}
                  selected={selections[step.category.id] === option.id}
                  onClick={() => choose(step.category.id, option.id)}
                />
              ))}
              {step.category.allowCustom ? (
                <>
                  <OptionCard
                    label="Write your own"
                    text="Type the rule exactly as it should appear in the PDF."
                    selected={selections[step.category.id] === CUSTOM_OPTION}
                    onClick={() => updateSelection(step.category.id, CUSTOM_OPTION)}
                  />
                  {selections[step.category.id] === CUSTOM_OPTION ? (
                    <textarea
                      aria-label={`Your own rule for ${step.category.label}`}
                      rows={2}
                      maxLength={500}
                      autoFocus
                      className={`${inputClass} mb-1`}
                      placeholder="Type your rule here"
                      value={customOptionTexts[step.category.id] ?? ""}
                      onChange={(e) => updateCustomOptionText(step.category.id, e.target.value)}
                    />
                  ) : null}
                </>
              ) : null}
              <OptionCard
                label="Leave this out"
                text="Don't include a rule about this in the PDF."
                muted
                selected={(selections[step.category.id] ?? NOT_INCLUDED) === NOT_INCLUDED}
                onClick={() => choose(step.category.id, NOT_INCLUDED)}
              />
            </div>
          </>
        ) : null}

        {step.kind === "custom" ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Last step</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">Any rules of your own?</h2>
            <p className="mb-6 mt-1 text-sm text-slate-500">
              These are listed under “Additional rules” in the PDF. You can skip this.
            </p>
            <CustomRulesEditor builder={builder} />
          </>
        ) : null}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-6">
          <button type="button" onClick={back} disabled={index === 0} className={secondaryButtonClass}>
            Back
          </button>
          <button type="submit" className={primaryButtonClass}>
            {isLast
              ? "Finish and generate PDF"
              : step.kind === "rule"
                ? "Keep and continue"
                : offerToday
                  ? "Set to today's date"
                  : step.kind === "detail" && !step.field.choices && !details[step.field.key]
                    ? "Skip"
                    : "Continue"}
          </button>
        </div>
      </form>
    </div>
  );
}
