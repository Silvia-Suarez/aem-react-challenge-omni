import { NextRequest, NextResponse } from "next/server";
import { MOCK_ORDERS, PAGE_SIZE } from "@/mocks/data/orders";
import { extractBearerToken, isTokenValid } from "@/mocks/token";
import type { OrdersPage } from "@/types/orders";

export async function GET(request: NextRequest) {
  const token = extractBearerToken(request.headers.get("authorization"));

  if (!isTokenValid(token)) {
    return NextResponse.json({ error: "token_expired" }, { status: 401 });
  }

  const pageParam = request.nextUrl.searchParams.get("page");
  const page = Math.max(1, Number(pageParam) || 1);

  // Deliberately simulate an upstream failure on page 3 (e.g. rate limiting).
  // Real production code has to survive this without crashing the UI.
  if (page === 3) {
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }

  const totalPages = Math.ceil(MOCK_ORDERS.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const orders = MOCK_ORDERS.slice(start, start + PAGE_SIZE);

  const body: OrdersPage = { orders, page, pageSize: PAGE_SIZE, totalPages };
  return NextResponse.json(body);
}
