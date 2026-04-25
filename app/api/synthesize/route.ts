import { NextRequest, NextResponse } from "next/server";
import { synthesizeToBuffer } from "@/lib/synthesize";
import { isAllowedVoice } from "@/lib/voices";

export const runtime = "nodejs";
export const maxDuration = 30;

const MAX_TEXT_LENGTH = 500;

export async function POST(req: NextRequest) {
  let body: { text?: unknown; voice?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  const voice = typeof body.voice === "string" ? body.voice : "";

  if (!text) {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
  }
  if (text.length > MAX_TEXT_LENGTH) {
    return NextResponse.json(
      { error: `text must be <= ${MAX_TEXT_LENGTH} characters` },
      { status: 400 },
    );
  }
  if (!isAllowedVoice(voice)) {
    return NextResponse.json(
      { error: "voice is not in the allowed list" },
      { status: 400 },
    );
  }

  try {
    const audio = await synthesizeToBuffer(voice, text);
    return new NextResponse(new Uint8Array(audio), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err) {
    console.error("synthesize failed", err);
    return NextResponse.json(
      { error: "synthesis failed" },
      { status: 500 },
    );
  }
}
