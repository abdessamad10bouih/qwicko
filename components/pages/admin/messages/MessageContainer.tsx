"use client";

import { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import ChatMessage from "./ChatMessage";
import { Message, ChatMessageType } from "@/types";

const MY_AVATAR = "https://i.pravatar.cc/150?img=12";

interface MessageContainerProps {
  user: Message;
}

const MessageContainer = ({ user }: MessageContainerProps) => {
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  // Reset conversation when user changes
  useEffect(() => {
    setMessages([
      {
        id: 1,
        text: user.message,
        time: "10:30 AM",
        isOwn: false,
      },
    ]);
  }, [user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const now = new Date();
    const time = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        text: input.trim(),
        time,
        isOwn: true,
      },
    ]);

    setInput("");
  };

  return (
    <div className="flex w-full bg-background">
      <div className="w-full h-[87vh] bg-card border border-border rounded-xl flex flex-col shadow-lg">
        
        {/* Header */}
        <div className="w-full p-4 flex items-center gap-4 border-b border-border">
          <img
            src={user.avatar}
            alt={user.fullName}
            className="w-12 h-12 rounded-full object-cover border border-border"
          />
          <div>
            <h1 className="text-lg font-semibold text-foreground">
              {user.fullName}
            </h1>
            <p className="text-xs text-muted-foreground">Online</p>
          </div>
        </div>

        {/* Messages */}
        <main className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              message={msg.text}
              time={msg.time}
              isOwn={msg.isOwn}
              avatarUrl={msg.isOwn ? MY_AVATAR : user.avatar}
            />
          ))}
          <div ref={bottomRef} />
        </main>

        {/* Input */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type a message..."
              className="flex-1 bg-muted text-foreground placeholder:text-muted-foreground rounded-full px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              onClick={sendMessage}
              className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90 transition-opacity"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default MessageContainer;