
"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState } from "react";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage(e) {
    e.preventDefault();

    if (!input.trim() || loading) return;

    const userMessage = {
      role: "user",
      content: input.trim(),
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Request failed");
      }

      const assistantMessage = {
        role: "assistant",
        content: data.reply,
      };

      setMessages([...updatedMessages, assistantMessage]);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col">
      <header className="border-b border-slate-800 p-6">
        <h1 className="text-3xl font-bold text-blue-400">
          AI Chatbot
        </h1>

        <p className="text-slate-400 mt-2">
          Powered by LangChain and Groq
        </p>
      </header>

      <section className="flex-1 overflow-y-auto p-6 space-y-5">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`max-w-3xl mx-auto p-5 rounded-2xl ${
              message.role === "user"
                ? "bg-blue-600"
                : "bg-slate-800"
            }`}
          >
            <p className="font-semibold mb-2">
              {message.role === "user" ? "You" : "AI"}
            </p>

            <div className="prose prose-invert max-w-none">
    
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
  {message.content}
</ReactMarkdown>
              
            </div>
          </div>
        ))}

        {loading && (
          <div className="max-w-3xl mx-auto text-blue-400">
            AI is thinking...
          </div>
        )}

        {error && (
          <div className="max-w-3xl mx-auto text-red-400">
            Error: {error}
          </div>
        )}
      </section>

      <form
        onSubmit={sendMessage}
        className="border-t border-slate-800 p-5 flex gap-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 rounded-xl bg-slate-800 border border-slate-700 p-4 outline-none focus:border-blue-500"
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl px-6 py-3 font-semibold"
        >
          {loading ? "..." : "Send"}
        </button>
      </form>
    </main>
  );
}
