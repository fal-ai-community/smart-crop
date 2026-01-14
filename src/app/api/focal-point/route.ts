import { fal } from "@fal-ai/client";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const apiKey = request.headers.get("x-fal-key");

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key is required" },
        { status: 401 }
      );
    }

    fal.config({
      credentials: apiKey,
    });

    const { image_url } = await request.json();

    if (!image_url) {
      return NextResponse.json(
        { error: "image_url is required" },
        { status: 400 }
      );
    }

    const result = await fal.subscribe("fal-ai/moondream3-preview/point", {
      input: {
        image_url,
        prompt: "focal point",
        preview: true,
      },
      logs: true,
    });

    return NextResponse.json(result.data);
  } catch (error) {
    console.error("Focal point detection error:", error);
    return NextResponse.json(
      { error: "Failed to detect focal point. Please check your API key." },
      { status: 500 }
    );
  }
}
