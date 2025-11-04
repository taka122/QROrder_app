import { NextRequest, NextResponse } from "next/server";
import { mockMenu, tableMappings } from "@/lib/mockMenu";

export async function GET(request: NextRequest) {
  const tableId = request.nextUrl.searchParams.get("table");
  if (!tableId) {
    return NextResponse.json(
      { message: "table パラメータを指定してください。" },
      { status: 400 },
    );
  }

  if (!tableMappings.includes(tableId)) {
    return NextResponse.json(
      { message: "指定されたテーブルは存在しません。", categories: [] },
      { status: 404 },
    );
  }

  return NextResponse.json({ categories: mockMenu.categories }, { status: 200 });
}
