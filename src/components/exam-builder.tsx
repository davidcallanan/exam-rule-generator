"use client";

import { useState } from "react";
import { ExamRuleForm } from "./exam-rule-form";
import { ExamWizard } from "./exam-wizard";
import { useExamBuilder } from "./use-exam-builder";

/**
 * Starts with the step-by-step wizard, then shows the full list view for
 * changes. Both views share the same answers.
 */
export function ExamBuilder() {
  const builder = useExamBuilder();
  const [view, setView] = useState<"wizard" | "list">("wizard");

  function show(next: "wizard" | "list") {
    builder.clearLastAdded();
    setView(next);
    window.scrollTo({ top: 0 });
  }

  if (view === "wizard") {
    return (
      <ExamWizard
        builder={builder}
        onSkip={() => show("list")}
        onFinish={() => {
          show("list");
          builder.generate();
        }}
      />
    );
  }
  return <ExamRuleForm builder={builder} onOpenWizard={() => show("wizard")} />;
}
