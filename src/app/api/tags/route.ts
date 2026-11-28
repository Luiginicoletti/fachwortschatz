import { listTags } from "@/content/repositories/tags.repo";
import { handleApiError, jsonOk } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await listTags();
    return jsonOk({ items, total: items.length });
  } catch (error) {
    return handleApiError(error, "tags:GET");
  }
}
