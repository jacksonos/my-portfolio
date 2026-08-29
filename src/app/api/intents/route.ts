import { NextResponse } from "next/server";
import { INTENTS } from "@/lib/markdown";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(INTENTS);
}
