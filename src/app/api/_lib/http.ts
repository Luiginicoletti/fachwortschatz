import { NextResponse } from "next/server";
import { ZodError } from "zod";

interface PgLikeError {
  code?: string;
  detail?: string;
  constraint?: string;
  cause?: PgLikeError;
}

export function jsonOk<T>(data: T, status = 200): NextResponse<T> {
  return NextResponse.json(data, { status });
}

export function jsonError(
  message: string,
  status = 400,
  details?: unknown,
): NextResponse {
  return NextResponse.json(
    {
      error: message,
      ...(details !== undefined ? { details } : {}),
    },
    { status },
  );
}

export async function parseJsonBody(
  request: Request,
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  try {
    const data = await request.json();
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: jsonError("Corpo da requisição JSON inválido ou ausente.", 400),
    };
  }
}

export function handleApiError(error: unknown, context?: string): NextResponse {
  if (error instanceof ZodError) {
    const issues = error.issues.map((issue) => ({
      path: issue.path.map(String).join("."),
      message: issue.message,
    }));
    return jsonError("Dados de entrada inválidos.", 400, issues);
  }

  const pgErr = error as PgLikeError | undefined;
  const pgCode = pgErr?.code ?? pgErr?.cause?.code;
  const pgDetail = pgErr?.detail ?? pgErr?.cause?.detail;

  if (pgCode === "23505") {
    return jsonError(
      "Conflito de unicidade: já existe um registro com este slug ou combinação.",
      409,
      pgDetail,
    );
  }

  if (pgCode === "23503") {
    return jsonError(
      "Operação violou integridade referencial: verifique se o registro está vinculado a outros itens ou se o ID informado existe.",
      409,
      pgDetail,
    );
  }

  if (pgCode === "23514") {
    return jsonError(
      "Restrição de validação do banco violada.",
      400,
      pgDetail,
    );
  }

  if (pgCode === "22P02") {
    return jsonError("Identificador ou formato de parâmetro inválido.", 400);
  }

  console.error(`[api${context ? `:${context}` : ""}] Unexpected error:`, error);
  return jsonError("Erro interno do servidor.", 500);
}
