import { NextRequest, NextResponse } from "next/server"
import { GoogleGenAI } from "@google/genai"

// 每种画家风格对应的 prompt 描述
const STYLE_PROMPTS: Record<string, string> = {
  vangogh:
    "Transform this photo into a painting in the distinctive style of Vincent van Gogh: swirling, expressive brushstrokes, vivid contrasting colors (cobalt blue, cadmium yellow, emerald green), thick impasto texture, emotional intensity, post-impressionist style. Keep the composition and subject recognizable.",
  monet:
    "Transform this photo into a painting in the style of Claude Monet: soft, feathery brushstrokes, impressionist technique, pastel and muted color palette, dappled light effects, water reflections, atmospheric haze. Keep the subject recognizable.",
  picasso:
    "Transform this photo into a cubist painting in the style of Pablo Picasso: geometric fragmented forms, multiple simultaneous viewpoints, angular shapes, muted earth tones mixed with bold primaries, flat planes of color. Keep the subject recognizable.",
  hokusai:
    "Transform this photo into a woodblock print in the style of Katsushika Hokusai: bold dark outlines, flat areas of color (indigo blue, vermillion, off-white), ukiyo-e style, dramatic composition, minimal shading, stylized natural forms. Keep the subject recognizable.",
  inkwash:
    "Transform this photo into a traditional Chinese ink wash painting (shuimo hua): minimal black ink brushstrokes, delicate gradations from black to pale grey, large areas of unpainted white space, poetic emptiness, spare elegant composition. Keep the subject recognizable.",
  klimt:
    "Transform this photo into a painting in the style of Gustav Klimt: Art Nouveau decorative style, gold leaf patterns, ornamental geometric and floral motifs, rich jewel-like colors (gold, teal, burgundy), Byzantine mosaic-like details. Keep the subject recognizable.",
  vermeer:
    "Transform this photo into a painting in the style of Johannes Vermeer: Dutch Golden Age realism, luminous soft window light from the left, pearl-like highlights, rich deep shadows, intimate domestic atmosphere, meticulously detailed textures of fabric and skin. Keep the subject recognizable.",
  cezanne:
    "Transform this photo into a painting in the style of Paul Cézanne: post-impressionist planes of flat color building geometric form, visible parallel brushstrokes, muted earthy palette (ochre, sienna, viridian green), structured solid forms. Keep the subject recognizable.",
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured." },
      { status: 500 }
    )
  }

  try {
    const formData = await req.formData()
    const imageFile = formData.get("image") as File | null
    const artistId = formData.get("artistId") as string
    const artistName = formData.get("artistName") as string

    if (!imageFile) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    const stylePrompt =
      STYLE_PROMPTS[artistId] ??
      `Transform this photo into a painting in the style of ${artistName}. Keep the subject recognizable.`

    // 读取图片为 base64
    const arrayBuffer = await imageFile.arrayBuffer()
    const base64Image = Buffer.from(arrayBuffer).toString("base64")
    const mimeType = (imageFile.type || "image/jpeg") as "image/jpeg" | "image/png" | "image/webp"

    const ai = new GoogleGenAI({ apiKey })

    // gemini-2.5-flash-image 是当前可用的图生图模型
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Image,
              },
            },
            {
              text: stylePrompt,
            },
          ],
        },
      ],
      config: {
        responseModalities: ["image", "text"],
      },
    })

    // 提取生成的图片
    const parts = response.candidates?.[0]?.content?.parts ?? []
    for (const part of parts) {
      if (part.inlineData?.data) {
        const resultMime = part.inlineData.mimeType ?? "image/png"
        const dataUrl = `data:${resultMime};base64,${part.inlineData.data}`
        return NextResponse.json({ imageUrl: dataUrl })
      }
    }

    return NextResponse.json({ error: "No image generated" }, { status: 500 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error"
    console.error("[style-transfer]", message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
