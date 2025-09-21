import { useEffect, useMemo, useRef, useState } from "react";
import { X, Sparkles, Send, Loader } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Msg { id: string; role: "user" | "bot"; text: string; t: number }

const quickReplies = [
  "How to find donors?",
  "Am I eligible to donate?",
  "Is my data private?",
];

const GEMINI_API_KEY = "AIzaSyALOosxNP_1QQflXxisGxA44oCitRciVTw";

// Enhanced context for BloodLink-specific responses
const BLOODLINK_CONTEXT = `You are a helpful assistant for BloodLink, a blood donation platform that connects donors with recipients. 

Key features of BloodLink:
- Users can register as donors or recipients
- Search donors by blood type and city
- Real-time chat between donors and recipients
- 3D map showing donor locations
- Profile management with availability status
- Blood request creation system
- 90-day donation interval tracking

Please provide helpful, accurate information about blood donation and using the BloodLink platform. Keep responses concise and actionable.`;

async function geminiReply(prompt: string): Promise<string> {
  if (!GEMINI_API_KEY) return;
  try {
    const contextualPrompt = `${BLOODLINK_CONTEXT}\n\nUser question: ${prompt}`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: contextualPrompt }]
        }],
        generationConfig: {
          maxOutputTokens: 200,
          temperature: 0.7,
        }
      })
    });

    if (!res.ok) {
      throw new Error(`API Error: ${res.status}`);
    }

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!reply) {
      throw new Error('No response from Gemini');
    }

    return reply;
  } catch (error) {
    console.warn('Gemini API failed, using fallback:', error);
  }
}


export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      id: "intro",
      role: "bot",
      text: "Hi! I'm your BloodLink assistant 🩸 I can help you find donors, create requests, use chat features, and navigate the platform. How can I assist you?",
      t: Date.now()
    }
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        if (listRef.current) {
          listRef.current.scrollTo({
            top: listRef.current.scrollHeight,
            behavior: "smooth"
          });
        }
      }, 100);
    }
  }, [open, msgs.length]);

  const send = async (value?: string) => {
    const content = (value ?? text).trim();
    if (!content || loading) return;

    const userMsg: Msg = {
      id: crypto.randomUUID(),
      role: "user",
      text: content,
      t: Date.now()
    };

    setMsgs((m) => [...m, userMsg]);
    setText("");
    setLoading(true);

    try {
      const reply = await geminiReply(content);
      const botMsg: Msg = {
        id: crypto.randomUUID(),
        role: "bot",
        text: reply,
        t: Date.now()
      };
      setMsgs((m) => [...m, botMsg]);
    } catch (error) {
      const errorMsg: Msg = {
        id: crypto.randomUUID(),
        role: "bot",
        text: "Sorry, I'm having trouble right now. Please try again or use the quick replies below.",
        t: Date.now()
      };
      setMsgs((m) => [...m, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      {/* Enhanced Floating Button */}
      <button
        aria-label="BloodLink Assistant"
        className="fixed right-4 bottom-4 z-30 inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-white shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200 animate-pulse"
        onClick={() => setOpen((o) => !o)}
      >
        <Sparkles className="h-6 w-6" />
      </button>

      {/* Enhanced Chat Window */}
      {open && (
        <div className="fixed right-4 bottom-20 z-30 w-80 max-w-[95vw] rounded-2xl border-0 bg-white shadow-2xl flex flex-col overflow-hidden h-[500px]">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-red-500 to-rose-500 text-white p-4 shrink-0">
            <div className="font-semibold flex items-center gap-2">
              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                <Sparkles className="h-3 w-3" />
              </div>
              BloodLink Assistant
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="p-4 space-y-3 flex-1 overflow-y-auto bg-gradient-to-b from-gray-50 to-white"
          >
            {msgs.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className="max-w-[85%]">
                  <div className={`rounded-2xl px-4 py-2 text-sm shadow-sm transition-all hover:shadow-md ${m.role === "user"
                      ? "bg-gradient-to-r from-red-500 to-rose-500 text-white rounded-br-md"
                      : "bg-white border border-gray-200 text-gray-800 rounded-bl-md"
                    }`}>
                    {m.text}
                  </div>
                  <div className={`text-xs mt-1 ${m.role === "user" ? "text-right text-gray-400" : "text-left text-gray-400"
                    }`}>
                    {formatTime(m.t)}
                  </div>
                </div>
              </div>
            ))}

            {/* Loading indicator */}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-2 shadow-sm">
                  <div className="flex items-center space-x-2">
                    <Loader className="h-3 w-3 animate-spin text-gray-500" />
                    <span className="text-sm text-gray-500">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Replies */}
          <div className="px-4 py-2 bg-gray-50 border-t shrink-0">
            <div className="text-xs text-gray-500 mb-2">Quick questions:</div>
            <div className="flex gap-1 flex-wrap">
              {quickReplies.map((q) => (
                <button
                  key={q}
                  className="text-xs rounded-full bg-white border border-gray-200 px-3 py-1 hover:bg-red-50 hover:border-red-200 transition-colors disabled:opacity-50"
                  onClick={() => send(q)}
                  disabled={loading}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="flex gap-2 p-4 border-t bg-white shrink-0">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask about donors, requests, chat..."
              onKeyDown={(e) => e.key === "Enter" && !loading && send()}
              className="border-2 border-gray-200 focus:border-red-300 rounded-lg"
              disabled={loading}
            />
            <Button
              onClick={() => send()}
              disabled={loading || !text.trim()}
              className="bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 rounded-lg px-3"
            >
              {loading ? <Loader className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>

          {/* API Status */}
          <div className="px-4 pb-2 shrink-0">
            <div className="text-xs text-center text-gray-400">
              {GEMINI_API_KEY ? (
                <span className="flex items-center justify-center gap-1">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                  AI-powered responses
                </span>
              ) : (
                <span className="flex items-center justify-center gap-1">
                  <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
                  Basic responses (Add VITE_GEMINI_API_KEY for AI)
                </span>
              )}
            </div>
          </div>
        </div>
      )}

    </>
  );
}