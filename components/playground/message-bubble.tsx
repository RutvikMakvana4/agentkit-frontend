import { cn } from "@/lib/utils";
import { ToolCallCard } from "@/components/playground/tool-call-card";
import type { ChatMessage } from "@/components/playground/types";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div
      className={cn("flex flex-col gap-2", isUser ? "items-end" : "items-start")}
    >
      {message.toolCalls?.map((call, i) => (
        <ToolCallCard key={`${message.id}-tool-${i}`} call={call} />
      ))}

      {(message.content || message.isStreaming) && (
        <div
          className={cn(
            "max-w-[85%] rounded-lg px-3 py-2 text-sm",
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-card border border-border text-foreground",
          )}
        >
          {message.content}
          {message.isStreaming && (
            <span className="ml-0.5 inline-block h-3.5 w-1 animate-pulse bg-current align-middle" />
          )}
        </div>
      )}
    </div>
  );
}
