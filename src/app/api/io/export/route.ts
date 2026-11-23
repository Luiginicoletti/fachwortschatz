import { NextResponse } from "next/server";
import { exportCSV, exportJSON } from "@/services/import-export/codec";
import { handleApiError, jsonError } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = (searchParams.get("format") ?? "json").trim().toLowerCase();
    const download = searchParams.get("download") !== "false";

    const dateStamp = new Date().toISOString().slice(0, 10);

    if (format === "csv") {
      const csv = await exportCSV();
      const headers: Record<string, string> = {
        "Content-Type": "text/csv; charset=utf-8",
      };
      if (download) {
        headers["Content-Disposition"] =
          `attachment; filename="fachwortschatz-concepts-${dateStamp}.csv"`;
      }
      return new NextResponse(csv, { status: 200, headers });
    }

    if (format === "json") {
      const { serialized } = await exportJSON();
      const headers: Record<string, string> = {
        "Content-Type": "application/json; charset=utf-8",
      };
      if (download) {
        headers["Content-Disposition"] =
          `attachment; filename="fachwortschatz-export-${dateStamp}.json"`;
      }
      return new NextResponse(serialized, { status: 200, headers });
    }

    return jsonError(
      'Formato inválido. Use ?format=json ou ?format=csv.',
      400,
    );
  } catch (error) {
    return handleApiError(error, "io/export:GET");
  }
}
