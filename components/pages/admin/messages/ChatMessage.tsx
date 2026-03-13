import { cn } from "@/lib/utils";

interface ChatMessageProps {
  message: string;
  time: string;
  isOwn: boolean;
  avatarUrl?: string;
}

const ChatMessage = ({ message, time, isOwn, avatarUrl }: ChatMessageProps) => {
  return (
    <div className={cn("flex gap-3 max-w-[75%]", isOwn && "ml-auto flex-row-reverse")}>
      <img
        src={avatarUrl || "/placeholder.svg"}
        alt="avatar"
        className="w-9 h-9 rounded-full object-cover shrink-0 mt-1"
      />
      <div>
        <div
          className={cn(
            "px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
            isOwn
              ? "bg-primary text-primary-foreground rounded-br-sm"
              : "bg-muted text-foreground rounded-bl-sm"
          )}
        >
          {message}
        </div>
        <span className={cn("text-[11px] text-muted-foreground mt-1 block", isOwn && "text-right")}>
          {time}
        </span>
      </div>
    </div>
  );
};

export default ChatMessage;
