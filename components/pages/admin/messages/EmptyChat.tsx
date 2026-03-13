import { MessageSquare } from "lucide-react";
import React from "react";

function EmptyChat() {
  return (
    <div className="w-full h-[87vh] bg-card border border-border rounded-xl flex flex-col items-center justify-center shadow-lg">
      {" "}
      <div className="flex flex-col items-center gap-4 text-muted-foreground">
        {" "}
        <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
          {" "}
          <MessageSquare className="w-10 h-10" />{" "}
        </div>{" "}
        <div className="text-center space-y-2">
          {" "}
          <h2 className="text-xl font-semibold text-foreground">Your Messages</h2>{" "}
          <p className="text-sm max-w-[280px]">
            {" "}
            Select a conversation to start chatting or send a new message.{" "}
          </p>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}

export default EmptyChat;
