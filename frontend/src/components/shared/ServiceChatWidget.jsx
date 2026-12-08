import { useState } from "react";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { askServiceChat } from "@/api/aiApi";
import { getErrorMessage } from "@/api/axiosClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const QUICK_QUESTIONS = [
  "What services do you offer?",
  "What is my current booking status?",
  "How do I cancel a pending booking?",
];

export function ServiceChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! Ask me about MyGarage's services, booking process, or your booking status.",
    },
  ]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const nextMessages = [...messages, { role: "user", text: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setSending(true);

    try {
      const res = await askServiceChat({
        message: trimmed,
        history: nextMessages.slice(-6),
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: res.reply || "No response received." },
      ]);
    } catch (err) {
      toast.error(getErrorMessage(err, "Assistant unavailable right now"));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open ? (
        <div className="flex h-[430px] w-80 max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#E1E3E5] bg-white shadow-2xl dark:border-[#2E2E32] dark:bg-[#1B1B1E]">
          <div className="flex items-center justify-between border-b border-[#E1E3E5] bg-[#1A1A1A] px-4 py-3 text-white dark:border-[#2E2E32]">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles className="h-4 w-4 text-[#36D399]" />
              <span>MyGarage AI Assistant</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 text-[#A1A1AA] hover:bg-[#2C2C2E] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-[#1A1A1A] text-white dark:bg-[#008060]"
                      : "border border-[#E1E3E5] bg-[#F6F6F7] text-[#1A1A1A] dark:border-[#2E2E32] dark:bg-[#27272A] dark:text-[#F4F4F5]"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {sending && (
              <div className="text-[11px] text-[#616161] dark:text-[#A1A1AA]">
                Thinking...
              </div>
            )}
          </div>

          {messages.length <= 2 && (
            <div className="flex flex-wrap gap-1 border-t border-[#F1F2F4] px-3 py-2 dark:border-[#2E2E32]">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-md border border-[#E1E3E5] bg-[#FAFAFA] px-2 py-1 text-[10px] text-[#4B5563] hover:border-[#008060] dark:border-[#2E2E32] dark:bg-[#141417] dark:text-[#D4D4D8] cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[#E1E3E5] p-2.5 dark:border-[#2E2E32]"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services or bookings..."
              className="h-8 text-xs"
            />
            <Button
              type="submit"
              size="icon"
              className="h-8 w-8 shrink-0"
              disabled={sending}
            >
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      ) : (
        <Button
          onClick={() => setOpen(true)}
          className="h-11 rounded-full px-4 shadow-lg"
        >
          <MessageCircle className="h-4 w-4 text-[#36D399]" />
          <span>AI Help</span>
        </Button>
      )}
    </div>
  );
}
