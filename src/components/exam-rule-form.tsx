"use client";

import { CUSTOM_OPTION, NOT_INCLUDED, RULE_SECTIONS } from "@/config/exam-rules";
import { CustomRulesEditor } from "./custom-rules-editor";
import { ExamDetailsFields } from "./exam-details-fields";
import { Card, Field, inputClass, linkButtonClass, PdfText, primaryButtonClass } from "./ui";
import type { ExamBuilder } from "./use-exam-builder";

/** The full list view: every field on one page, next to the PDF preview. */
export function ExamRuleForm({
  builder,
  onOpenWizard,
}: {
  builder: ExamBuilder;
  onOpenWizard: () => void;
}) {
  const {
    selections,
    updateSelection,
    customOptionTexts,
    updateCustomOptionText,
    setAllRules,
    generate,
    pdf,
  } = builder;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          generate();
        }}
        className="flex flex-col gap-6"
      >
        <button type="button" className={`${linkButtonClass} self-end`} onClick={onOpenWizard}>
          Step-by-step view
        </button>

        <Card title="Exam details">
          <ExamDetailsFields builder={builder} />
        </Card>

        <Card
          title="Rules"
          action={
            <div className="flex shrink-0 gap-3">
              <button type="button" className={linkButtonClass} onClick={() => setAllRules("defaults")}>
                Defaults
              </button>
              <button type="button" className={linkButtonClass} onClick={() => setAllRules("none")}>
                Clear all
              </button>
            </div>
          }
        >
          <div className="flex flex-col gap-6">
            {RULE_SECTIONS.map((section) => (
              <fieldset key={section.id}>
                <legend className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {section.title}
                </legend>
                <div className="flex flex-col gap-4">
                  {section.categories.map((category) => {
                    const value = selections[category.id] ?? NOT_INCLUDED;
                    const isCustom = value === CUSTOM_OPTION;
                    const chosen = category.options.find((o) => o.id === value);
                    return (
                      <Field key={category.id} label={category.label}>
                        {(id) => (
                          <>
                            <select
                              id={id}
                              className={`${inputClass} ${value === NOT_INCLUDED ? "text-slate-400" : ""}`}
                              value={value}
                              onChange={(e) => updateSelection(category.id, e.target.value)}
                            >
                              {category.options.map((option) => (
                                <option key={option.id} value={option.id} className="text-slate-900">
                                  {option.label}
                                </option>
                              ))}
                              {category.allowCustom ? (
                                <option value={CUSTOM_OPTION} className="text-slate-900">
                                  Write your own text…
                                </option>
                              ) : null}
                              <option value={NOT_INCLUDED} className="text-slate-900">
                                Leave this out
                              </option>
                            </select>
                            {isCustom ? (
                              <textarea
                                aria-label={`Your own rule for ${category.label}`}
                                rows={2}
                                maxLength={500}
                                className={`${inputClass} mt-2`}
                                placeholder="Type your rule here"
                                value={customOptionTexts[category.id] ?? ""}
                                onChange={(e) => updateCustomOptionText(category.id, e.target.value)}
                              />
                            ) : null}
                            {chosen ? (
                              <PdfText text={chosen.text} className="mt-2 text-sm text-slate-700" />
                            ) : null}
                          </>
                        )}
                      </Field>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        </Card>

        <Card title="Custom rules">
          <CustomRulesEditor builder={builder} />
        </Card>

        <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50/95 px-1 py-4 backdrop-blur">
          <button type="submit" disabled={pdf.loading} className={primaryButtonClass}>
            {pdf.loading ? "Generating…" : "Generate PDF"}
          </button>
          {pdf.error ? (
            <p role="alert" className="w-full text-sm text-red-600">
              {pdf.error}
            </p>
          ) : null}
        </div>
      </form>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="flex h-[80vh] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900">Preview</h2>
              {pdf.url && pdf.stale ? (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                  Out of date
                </span>
              ) : null}
            </div>
            {pdf.url ? (
              <a
                href={pdf.url}
                download={pdf.fileName}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Download PDF
              </a>
            ) : null}
          </div>
          {pdf.url ? (
            <iframe src={pdf.url} title="Generated exam rules PDF" className="flex-1" />
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-slate-500">
              {pdf.loading ? "Generating…" : null}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
