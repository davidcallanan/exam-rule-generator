import { CUSTOM_OPTION, RULE_SECTIONS } from "@/config/exam-rules";

/** Free-text details about the exam, entered by the user. */
export type ExamDetails = {
  title: string;
  description: string;
  date: string;
  startTime: string;
  duration: string;
};

/** What the form sends to the PDF endpoint. */
export type ExamPdfRequest = {
  details: ExamDetails;
  /** categoryId -> optionId. Missing or empty means "not included". */
  selections: Record<string, string>;
  /** categoryId -> the user's own text, for categories set to CUSTOM_OPTION. */
  customOptionTexts?: Record<string, string>;
  customRules: string[];
};

/** Everything the PDF needs, with rule ids already turned into text. */
export type ResolvedExam = {
  details: ExamDetails;
  sections: { title: string; rules: string[] }[];
  customRules: string[];
};

export const EMPTY_DETAILS: ExamDetails = {
  title: "",
  description: "",
  date: "",
  startTime: "",
  duration: "",
};

const MAX_FIELD = 200;
const MAX_DESCRIPTION = 2000;
const MAX_CUSTOM_RULES = 50;
const MAX_CUSTOM_RULE = 500;

export class ValidationError extends Error {}

function asString(value: unknown, field: string, max: number): string {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string") {
    throw new ValidationError(`${field} must be text.`);
  }
  const trimmed = value.trim();
  if (trimmed.length > max) {
    throw new ValidationError(`${field} must be at most ${max} characters.`);
  }
  return trimmed;
}

/**
 * Checks an untrusted request body and resolves dropdown selections to rule
 * text from the config. Unknown categories or options are rejected, so only
 * custom rules can carry arbitrary text.
 */
export function resolveExamRequest(body: unknown): ResolvedExam {
  if (typeof body !== "object" || body === null) {
    throw new ValidationError("Request body must be a JSON object.");
  }
  const { details, selections, customOptionTexts, customRules } = body as Partial<
    Record<keyof ExamPdfRequest, unknown>
  >;

  const rawDetails = (details ?? {}) as Record<string, unknown>;
  const resolvedDetails = Object.fromEntries(
    (Object.keys(EMPTY_DETAILS) as (keyof ExamDetails)[]).map((key) => [
      key,
      asString(
        rawDetails[key],
        key,
        key === "description" ? MAX_DESCRIPTION : MAX_FIELD,
      ),
    ]),
  ) as ExamDetails;

  const rawSelections = (selections ?? {}) as Record<string, unknown>;
  const rawCustomTexts = (customOptionTexts ?? {}) as Record<string, unknown>;
  const knownCategories = new Set(
    RULE_SECTIONS.flatMap((s) => s.categories.map((c) => c.id)),
  );
  for (const key of Object.keys(rawSelections)) {
    if (!knownCategories.has(key)) {
      throw new ValidationError(`Unknown rule category "${key}".`);
    }
  }

  const sections = RULE_SECTIONS.map((section) => ({
    title: section.title,
    rules: section.categories.flatMap((category) => {
      const optionId = rawSelections[category.id];
      if (optionId === undefined || optionId === null || optionId === "") {
        return [];
      }
      if (optionId === CUSTOM_OPTION && category.allowCustom) {
        const text = asString(
          rawCustomTexts[category.id],
          category.label,
          MAX_CUSTOM_RULE,
        );
        // An empty "write your own" box leaves the rule out.
        return text ? [text] : [];
      }
      const option = category.options.find((o) => o.id === optionId);
      if (!option) {
        throw new ValidationError(
          `Unknown option "${String(optionId)}" for "${category.label}".`,
        );
      }
      return [option.text];
    }),
  })).filter((section) => section.rules.length > 0);

  if (customRules !== undefined && !Array.isArray(customRules)) {
    throw new ValidationError("customRules must be a list.");
  }
  const resolvedCustom = (customRules ?? [])
    .map((rule, i) => asString(rule, `Custom rule ${i + 1}`, MAX_CUSTOM_RULE))
    .filter(Boolean);
  if (resolvedCustom.length > MAX_CUSTOM_RULES) {
    throw new ValidationError(
      `At most ${MAX_CUSTOM_RULES} custom rules are allowed.`,
    );
  }

  return { details: resolvedDetails, sections, customRules: resolvedCustom };
}
