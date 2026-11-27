
import { NextResponse } from "next/server";
import { ChatGroq } from "@langchain/groq";
import {
  SystemMessage,
  HumanMessage,
  AIMessage,
} from "@langchain/core/messages";

export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "Groq API key is missing." },
        { status: 500 }
      );
    }

    const model = new ChatGroq({
      model: "openai/gpt-oss-120b",
      temperature: 0.7,
      apiKey: process.env.GROQ_API_KEY,
    });

    const conversation = [
      new SystemMessage(
        "You are a friendly, helpful general-purpose AI chatbot. " +
          "Answer questions clearly and use Markdown formatting."
      ),

      ...messages.slice(-20).map((message) =>
        message.role === "user"
          ? new HumanMessage(message.content)
          : new AIMessage(message.content)
      ),
    ];

    const response = await model.invoke(conversation);

    return NextResponse.json({
      reply:
        typeof response.content === "string"
          ? response.content
          : JSON.stringify(response.content),
    });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      {
        error: error.message || "Something went wrong.",
      },
      { status: 500 }
    );
  }
}
