"use client";

import { inputClass } from "./ui";
import { MAX_CUSTOM_RULES, type ExamBuilder } from "./use-exam-builder";

export function CustomRulesEditor({ builder }: { builder: ExamBuilder }) {
  const { customRules, lastAddedKey, addCustomRule, updateCustomRule, removeCustomRule } =
    builder;
  return (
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
            autoFocus={rule.key === lastAddedKey}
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
        disabled={customRules.length >= MAX_CUSTOM_RULES}
        className="self-start rounded-md border border-dashed border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:bg-slate-50 disabled:opacity-50"
      >
        + Add custom rule
      </button>
    </div>
  );
}
