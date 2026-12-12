import { resolveExamRequest, ValidationError } from "@/lib/exam";
import { renderExamPdf } from "@/lib/pdf/exam-rules-document";

function fileNameFor(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${slug || "exam"}-rules.pdf`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  let exam;
  try {
    exam = resolveExamRequest(body);
  } catch (error) {
    if (error instanceof ValidationError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }

  const pdf = await renderExamPdf(exam);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${fileNameFor(exam.details.title)}"`,
      "Cache-Control": "no-store",
    },
  });
}
