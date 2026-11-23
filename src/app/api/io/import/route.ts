import { z } from "zod";
import {
  executeImport,
  parseAndValidateCSV,
  parseAndValidateJSON,
} from "@/services/import-export/codec";
import {
  handleApiError,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

const importRequestSchema = z.object({
  format: z.enum(["json", "csv"]),
  payload: z.union([z.string(), z.record(z.string(), z.unknown()), z.array(z.unknown())]),
  dryRun: z.boolean().default(false),
  mode: z.enum(["upsert", "skip_existing"]).default("upsert"),
});

export async function POST(request: Request) {
  try {
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = importRequestSchema.parse(parsedBody.data);

    const serializedPayload =
      typeof input.payload === "string"
        ? input.payload
        : JSON.stringify(input.payload);

    if (!serializedPayload.trim()) {
      return jsonError("O campo payload não pode estar vazio.", 400);
    }

    const report =
      input.format === "json"
        ? parseAndValidateJSON(serializedPayload)
        : parseAndValidateCSV(serializedPayload);

    const hasRootError = report.errors.some((err) => err.section === "payload");
    if (hasRootError) {
      return jsonError(
        report.errors[0]?.errors[0] ?? "Payload de importação inválido.",
        400,
        { errors: report.errors, validation: report.summary },
      );
    }

    const result = await executeImport(report, {
      dryRun: input.dryRun,
      mode: input.mode,
    });

    return jsonOk(result, 200);
  } catch (error) {
    return handleApiError(error, "io/import:POST");
  }
}
