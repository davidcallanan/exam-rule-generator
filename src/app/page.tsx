import { ExamRuleForm } from "@/components/exam-rule-form";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Exam Rule Generator
        </h1>
        <p className="mt-1 max-w-2xl text-slate-600">
          Enter the exam details, pick the rules that apply, add any of your
          own, and generate a printable PDF for candidates.
        </p>
      </header>
      <ExamRuleForm />
    </main>
  );
}
