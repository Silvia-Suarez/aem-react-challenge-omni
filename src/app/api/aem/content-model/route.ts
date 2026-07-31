import { NextResponse } from "next/server";
import { MOCK_CONTENT_MODEL } from "@/mocks/data/content-model";

export async function GET() {
  return NextResponse.json(MOCK_CONTENT_MODEL);
}
