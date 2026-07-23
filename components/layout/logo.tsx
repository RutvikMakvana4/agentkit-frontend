export function AgentKitMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="6" r="2.6" fill="var(--primary)" />
      <circle
        cx="5"
        cy="18"
        r="2.2"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="1.4"
      />
      <circle
        cx="19"
        cy="18"
        r="2.2"
        fill="none"
        stroke="var(--primary)"
        strokeWidth="1.4"
      />
      <path
        d="M10.3 7.8L6.5 15.8M13.7 7.8l3.8 8"
        stroke="var(--primary)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AgentKitLogo({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className ?? ""}`}>
      <AgentKitMark className="size-5" />
      <span className="font-mono text-sm font-medium tracking-tight text-foreground">
        agent<span className="text-primary">kit</span>
      </span>
    </div>
  );
}
