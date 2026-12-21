import { auth } from "@/lib/auth/auth";
import { toNextJsHandler } from "better-auth/next-js";
import { NextResponse } from "next/server";

const { POST: authPostHandler, GET } = toNextJsHandler(auth);

export async function POST(req: Request) {
  const bodyText = await req.clone().text();

  if (bodyText.trim()) {
    try {
      JSON.parse(bodyText);
    } catch {
      return NextResponse.json(
        { code: "INVALID_JSON", message: "Request body must be valid JSON" },
        { status: 400 },
      );
    }
  }

  return authPostHandler(req);
}

export { GET };
