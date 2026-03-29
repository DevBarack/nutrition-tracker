import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

interface VideoInfo {
  title: string;
  description: string;
  transcript: string;
}

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?#]+)/,
    /youtube\.com\/shorts\/([^&\s?#]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

async function getYouTubeInfo(videoId: string): Promise<VideoInfo> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error("YouTube API key not configured");

  // Get video details
  const detailsRes = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${apiKey}`
  );
  const details = await detailsRes.json();

  if (!details.items?.length) throw new Error("Video not found");

  const snippet = details.items[0].snippet;
  const title = snippet.title;
  const description = snippet.description;

  // Get captions
  let transcript = "";
  try {
    const captionsRes = await fetch(
      `https://www.googleapis.com/youtube/v3/captions?part=snippet&videoId=${videoId}&key=${apiKey}`
    );
    const captions = await captionsRes.json();

    if (captions.items?.length) {
      // Try to get English captions first
      const englishCaption = captions.items.find(
        (c: { snippet: { language: string } }) =>
          c.snippet.language === "en" || c.snippet.language === "ar"
      );
      const captionId = englishCaption?.id || captions.items[0]?.id;

      if (captionId) {
        const captionRes = await fetch(
          `https://www.googleapis.com/youtube/v3/captions/${captionId}?key=${apiKey}`,
          { headers: { Accept: "text/plain" } }
        );
        if (captionRes.ok) {
          transcript = await captionRes.text();
        }
      }
    }
  } catch {
    // Captions may not be available — continue with title + description
  }

  return { title, description, transcript };
}

function extractTikTokInfo(url: string): VideoInfo {
  // TikTok doesn't have a free public API for transcripts
  // We extract what we can from the URL and let Claude work with it
  return {
    title: "TikTok Video",
    description: `Video from TikTok: ${url}. Please analyze based on any available context.`,
    transcript: "",
  };
}

export async function POST(req: NextRequest) {
  try {
    const { url } = await req.json();

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    let videoInfo: VideoInfo;

    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      const videoId = extractYouTubeId(url);
      if (!videoId) {
        return NextResponse.json(
          { error: "Invalid YouTube URL" },
          { status: 400 }
        );
      }
      videoInfo = await getYouTubeInfo(videoId);
    } else if (url.includes("tiktok.com")) {
      videoInfo = extractTikTokInfo(url);
    } else {
      return NextResponse.json(
        { error: "Only YouTube and TikTok URLs are supported" },
        { status: 400 }
      );
    }

    // Send to Claude for analysis
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    const contextParts = [
      `Video Title: ${videoInfo.title}`,
      `Description: ${videoInfo.description}`,
    ];
    if (videoInfo.transcript) {
      contextParts.push(`Transcript: ${videoInfo.transcript}`);
    }

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      system:
        "You are a professional nutritionist. Based on the following video transcript and description about a meal or recipe, estimate the total calorie count and macro breakdown (fat, protein, carbs) for one serving. Return ONLY a valid JSON object with these exact fields: { \"meal_name\": string, \"calories\": number, \"fat_g\": number, \"protein_g\": number, \"carbs_g\": number, \"confidence_level\": \"low\" | \"medium\" | \"high\", \"reasoning\": string }. Do not include any text before or after the JSON.",
      messages: [
        {
          role: "user",
          content: contextParts.join("\n\n"),
        },
      ],
    });

    const responseText =
      message.content[0].type === "text" ? message.content[0].text : "";

    // Parse the JSON response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Failed to parse AI response" },
        { status: 500 }
      );
    }

    const analysis = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ analysis, videoTitle: videoInfo.title });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
