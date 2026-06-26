import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { generateContent } from "@/lib/ai-provider";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { type, context } = await req.json();

    if (!type || !context?.title) {
      return NextResponse.json({ message: "type and context.title are required" }, { status: 400 });
    }

    let prompt = "";

    if (type === "page") {
      prompt = `You are an expert SEO content writer. Generate a high-quality, SEO-optimized service landing page for a local services marketplace called "Traders".

Title: ${context.title}
${context.keywords ? `Target Keywords: ${context.keywords}` : ""}
${context.city ? `Target City: ${context.city}` : ""}
${context.service ? `Service: ${context.service}` : ""}

Requirements:
- Write the page content in clean HTML (use h2, h3, p, ul, li tags only).
- Include a compelling introduction, benefits section, and a call to action linking to /services.
- The tone should be professional yet approachable.
- Make it 400-600 words.

Also generate:
1. A meta title (max 60 chars)
2. A meta description (max 160 chars)
3. A JSON-LD schema object for LocalBusiness

Return your response in this exact JSON format (no markdown, just raw JSON):
{
  "content": "<h2>...</h2><p>...</p>...",
  "metaTitle": "...",
  "metaDescription": "...",
  "schemaJson": "{...}"
}`;
    } else if (type === "blog") {
      prompt = `You are an expert blog writer specializing in home services and local trades. Write a well-structured, engaging blog post for a marketplace called "Traders".

Title: ${context.title}
${context.keywords ? `Target Keywords: ${context.keywords}` : ""}

Requirements:
- Write the content in clean HTML (h2, h3, p, ul, li, strong, em, blockquote tags).
- Include an introduction, 3-5 main sections with subheadings, and a conclusion.
- Add internal links to /services where natural.
- 600-900 words.
- Informative and valuable for homeowners.

Also generate:
1. A meta title (max 60 chars)
2. A meta description (max 160 chars)

Return your response in this exact JSON format (no markdown, just raw JSON):
{
  "content": "<p>...</p><h2>...</h2>...",
  "metaTitle": "...",
  "metaDescription": "..."
}`;
    } else {
      return NextResponse.json({ message: "Invalid type. Use 'page' or 'blog'." }, { status: 400 });
    }

    const raw = await generateContent(prompt);

    // Try to parse AI response as JSON
    let parsed;
    try {
      // Some AI models wrap JSON in markdown code blocks
      const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      // If parsing fails, return raw content
      parsed = { content: raw, metaTitle: "", metaDescription: "", schemaJson: "" };
    }

    return NextResponse.json(parsed);
  } catch (error: any) {
    console.error("AI Generate Error:", error);
    return NextResponse.json({ message: error.message || "AI generation failed" }, { status: 500 });
  }
}
