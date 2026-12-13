"use client";

import { useEffect, useState } from "react";
import { CUSTOM_OPTION, NOT_INCLUDED, RULE_SECTIONS } from "@/config/exam-rules";
import { EMPTY_DETAILS, type ExamDetails, type ExamPdfRequest } from "@/lib/exam";

export type CustomRule = { key: number; text: string };

export const MAX_CUSTOM_RULES = 50;

export function defaultSelections(): Record<string, string> {
  return Object.fromEntries(
    RULE_SECTIONS.flatMap((section) =>
      section.categories.map((c) => [c.id, c.defaultOptionId ?? NOT_INCLUDED]),
    ),
  );
}

/**
 * All the form's state, shared by the step-by-step wizard and the list view
 * so that switching between them keeps every answer.
 */
export function useExamBuilder() {
  const [details, setDetails] = useState<ExamDetails>(EMPTY_DETAILS);
  const [selections, setSelections] = useState(defaultSelections);
  const [customOptionTexts, setCustomOptionTexts] = useState<Record<string, string>>({});
  const [customRules, setCustomRules] = useState<CustomRule[]>([]);
  const [nextKey, setNextKey] = useState(0);
  const [lastAddedKey, setLastAddedKey] = useState<number | null>(null);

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

  function updateCustomOptionText(categoryId: string, text: string) {
    setCustomOptionTexts((t) => ({ ...t, [categoryId]: text }));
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

  function addCustomRule() {
    setCustomRules((rules) => [...rules, { key: nextKey, text: "" }]);
    setLastAddedKey(nextKey);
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

  async function generate() {
    setLoading(true);
    setError(null);

    const body: ExamPdfRequest = {
      details,
      selections,
      customOptionTexts,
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

  const ruleCount =
    Object.entries(selections).filter(
      ([id, value]) =>
        value !== NOT_INCLUDED &&
        (value !== CUSTOM_OPTION || Boolean(customOptionTexts[id]?.trim())),
    ).length +
    customRules.filter((r) => r.text.trim()).length;

  return {
    details,
    updateDetail,
    selections,
    updateSelection,
    customOptionTexts,
    updateCustomOptionText,
    setAllRules,
    customRules,
    lastAddedKey,
    /** Stop focusing the last added custom rule, e.g. when switching views. */
    clearLastAdded: () => setLastAddedKey(null),
    addCustomRule,
    updateCustomRule,
    removeCustomRule,
    ruleCount,
    generate,
    pdf: { url: pdfUrl, fileName, error, loading, stale },
  };
}

export type ExamBuilder = ReturnType<typeof useExamBuilder>;
