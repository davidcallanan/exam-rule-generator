"use client";

import { useEffect, useId, useState } from "react";
import { NOT_INCLUDED, RULE_SECTIONS } from "@/config/exam-rules";
import { EMPTY_DETAILS, type ExamDetails, type ExamPdfRequest } from "@/lib/exam";

type CustomRule = { key: number; text: string };

function defaultSelections(): Record<string, string> {
  return Object.fromEntries(
    RULE_SECTIONS.flatMap((section) =>
      section.categories.map((c) => [c.id, c.defaultOptionId ?? NOT_INCLUDED]),
    ),
  );
}

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200";

function Field({
  label,
  required,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  children: (id: string) => React.ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="text-red-600"> *</span> : null}
      </label>
      {children(id)}
    </div>
  );
}

function Card({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-sm text-slate-500">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function ExamRuleForm() {
  const [details, setDetails] = useState<ExamDetails>(EMPTY_DETAILS);
  const [selections, setSelections] = useState(defaultSelections);
  const [customRules, setCustomRules] = useState<CustomRule[]>([]);
  const [nextKey, setNextKey] = useState(0);

  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("exam-rules.pdf");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [stale, setStale] = useState(false);

  // Free the previous PDF's memory when a new one replaces it.
  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  function updateDetail(key: keyof ExamDetails, value: string) {
    setDetails((d) => ({ ...d, [key]: value }));
    setStale(true);
  }

  function updateSelection(categoryId: string, optionId: string) {
    setSelections((s) => ({ ...s, [categoryId]: optionId }));
    setStale(true);
  }

  function addCustomRule() {
    setCustomRules((rules) => [...rules, { key: nextKey, text: "" }]);
    setNextKey((k) => k + 1);
    setStale(true);
  }

  function updateCustomRule(key: number, text: string) {
    setCustomRules((rules) => rules.map((r) => (r.key === key ? { ...r, text } : r)));
    setStale(true);
  }

  function removeCustomRule(key: number) {
    setCustomRules((rules) => rules.filter((r) => r.key !== key));
    setStale(true);
  }

  function setAllRules(mode: "defaults" | "none") {
    setSelections(
      mode === "defaults"
        ? defaultSelections()
        : Object.fromEntries(Object.keys(selections).map((k) => [k, NOT_INCLUDED])),
    );
    setStale(true);
  }

  async function generate(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const body: ExamPdfRequest = {
      details,
      selections,
      customRules: customRules.map((r) => r.text),
    };

    try {
      const response = await fetch("/api/exam-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? `The server returned ${response.status}.`);
      }
      const disposition = response.headers.get("Content-Disposition") ?? "";
      const match = /filename="([^"]+)"/.exec(disposition);
      setFileName(match?.[1] ?? "exam-rules.pdf");
      setPdfUrl(URL.createObjectURL(await response.blob()));
      setStale(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const selectedCount = Object.values(selections).filter(Boolean).length;
  const customCount = customRules.filter((r) => r.text.trim()).length;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <form onSubmit={generate} className="flex flex-col gap-6">
        <Card title="Exam details" description="Shown at the top of the PDF. Only the title is required.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Exam title" required className="sm:col-span-2">
              {(id) => (
                <input
                  id={id}
                  required
                  maxLength={200}
                  className={inputClass}
                  placeholder="e.g. Data Structures – Final Exam"
                  value={details.title}
                  onChange={(e) => updateDetail("title", e.target.value)}
                />
              )}
            </Field>
            <Field label="Course code">
              {(id) => (
                <input
                  id={id}
                  maxLength={200}
                  className={inputClass}
                  placeholder="e.g. CS2010"
                  value={details.courseCode}
                  onChange={(e) => updateDetail("courseCode", e.target.value)}
                />
              )}
            </Field>
            <Field label="Institution">
              {(id) => (
                <input
                  id={id}
                  maxLength={200}
                  className={inputClass}
                  placeholder="e.g. School of Computer Science"
                  value={details.institution}
                  onChange={(e) => updateDetail("institution", e.target.value)}
                />
              )}
            </Field>
            <Field label="Date">
              {(id) => (
                <input
                  id={id}
                  type="date"
                  className={inputClass}
                  value={details.date}
                  onChange={(e) => updateDetail("date", e.target.value)}
                />
              )}
            </Field>
            <Field label="Start time">
              {(id) => (
                <input
                  id={id}
                  type="time"
                  className={inputClass}
                  value={details.startTime}
                  onChange={(e) => updateDetail("startTime", e.target.value)}
                />
              )}
            </Field>
            <Field label="Duration">
              {(id) => (
                <input
                  id={id}
                  maxLength={200}
                  className={inputClass}
                  placeholder="e.g. 2 hours"
                  value={details.duration}
                  onChange={(e) => updateDetail("duration", e.target.value)}
                />
              )}
            </Field>
            <Field label="Location">
              {(id) => (
                <input
                  id={id}
                  maxLength={200}
                  className={inputClass}
                  placeholder="e.g. Main Hall"
                  value={details.location}
                  onChange={(e) => updateDetail("location", e.target.value)}
                />
              )}
            </Field>
            <Field label="Examiner" className="sm:col-span-2">
              {(id) => (
                <input
                  id={id}
                  maxLength={200}
                  className={inputClass}
                  placeholder="e.g. Dr. Jane Smith"
                  value={details.examiner}
                  onChange={(e) => updateDetail("examiner", e.target.value)}
                />
              )}
            </Field>
            <Field label="Description or instructions" className="sm:col-span-2">
              {(id) => (
                <textarea
                  id={id}
                  rows={4}
                  maxLength={2000}
                  className={inputClass}
                  placeholder="e.g. Answer all questions in Section A and two from Section B. Leave a blank line to start a new paragraph."
                  value={details.description}
                  onChange={(e) => updateDetail("description", e.target.value)}
                />
              )}
            </Field>
          </div>
        </Card>

        <Card
          title="Rules"
          description="Choose an option for each rule, or leave it out of the PDF."
          action={
            <div className="flex shrink-0 gap-3 text-sm">
              <button type="button" className="text-slate-600 underline-offset-2 hover:underline" onClick={() => setAllRules("defaults")}>
                Defaults
              </button>
              <button type="button" className="text-slate-600 underline-offset-2 hover:underline" onClick={() => setAllRules("none")}>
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
                <div className="grid gap-4 sm:grid-cols-2">
                  {section.categories.map((category) => {
                    const chosen = category.options.find((o) => o.id === selections[category.id]);
                    return (
                      <Field key={category.id} label={category.label}>
                        {(id) => (
                          <>
                            <select
                              id={id}
                              className={`${inputClass} ${chosen ? "" : "text-slate-400"}`}
                              value={selections[category.id] ?? NOT_INCLUDED}
                              onChange={(e) => updateSelection(category.id, e.target.value)}
                            >
                              <option value={NOT_INCLUDED}>Not included</option>
                              {category.options.map((option) => (
                                <option key={option.id} value={option.id} className="text-slate-900">
                                  {option.label}
                                </option>
                              ))}
                            </select>
                            <p className="mt-1 text-xs leading-snug text-slate-500">
                              {chosen ? chosen.text : category.hint ?? "Left out of the PDF."}
                            </p>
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

        <Card
          title="Custom rules"
          description="Rules of your own, listed under “Additional rules” in the PDF."
        >
          <div className="flex flex-col gap-3">
            {customRules.map((rule, i) => (
              <div key={rule.key} className="flex items-start gap-2">
                <span className="mt-2 w-6 shrink-0 text-right text-sm font-medium text-slate-400">
                  {i + 1}.
                </span>
                <textarea
                  aria-label={`Custom rule ${i + 1}`}
                  rows={2}
                  maxLength={500}
                  className={inputClass}
                  placeholder="e.g. Use a separate answer booklet for each section."
                  value={rule.text}
                  onChange={(e) => updateCustomRule(rule.key, e.target.value)}
                  autoFocus={rule.key === nextKey - 1}
                />
                <button
                  type="button"
                  onClick={() => removeCustomRule(rule.key)}
                  className="mt-1 rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-red-600"
                  aria-label={`Remove custom rule ${i + 1}`}
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addCustomRule}
              disabled={customRules.length >= 50}
              className="self-start rounded-md border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:bg-slate-50 disabled:opacity-50"
            >
              + Add custom rule
            </button>
          </div>
        </Card>

        <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-3 border-t border-slate-200 bg-slate-50/95 px-1 py-4 backdrop-blur">
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-700 disabled:opacity-60"
          >
            {loading ? "Generating…" : "Generate PDF"}
          </button>
          <span className="text-sm text-slate-500">
            {selectedCount + customCount} rule{selectedCount + customCount === 1 ? "" : "s"} selected
          </span>
          {error ? (
            <p role="alert" className="w-full text-sm text-red-600">
              {error}
            </p>
          ) : null}
        </div>
      </form>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="flex h-[80vh] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900">Preview</h2>
              {pdfUrl && stale ? (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                  Out of date – generate again
                </span>
              ) : null}
            </div>
            {pdfUrl ? (
              <a
                href={pdfUrl}
                download={fileName}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Download PDF
              </a>
            ) : null}
          </div>
          {pdfUrl ? (
            <iframe src={pdfUrl} title="Generated exam rules PDF" className="flex-1" />
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-slate-500">
              Fill in the form and press <strong className="mx-1 text-slate-700">Generate PDF</strong> to see it here.
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
