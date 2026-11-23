import { createTag, listTags } from "@/db/repositories/tags.repo";
import { createTagSchema } from "@/domain/schemas";
import { handleApiError, jsonOk, parseJsonBody } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await listTags();
    return jsonOk({ items, total: items.length });
  } catch (error) {
    return handleApiError(error, "tags:GET");
  }
}

export async function POST(request: Request) {
  try {
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = createTagSchema.parse(parsedBody.data);
    const created = await createTag(input);
    return jsonOk(created, 201);
  } catch (error) {
    return handleApiError(error, "tags:POST");
  }
}
