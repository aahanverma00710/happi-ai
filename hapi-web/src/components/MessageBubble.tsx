import type { ChatMessage } from '../hooks/useChat'
import { LogoMark } from './Logo'

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user'
  return (
    <div data-role={message.role} className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && <LogoMark size={28} />}
      <p
        className={`max-w-[80%] px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap text-ink ${
          isUser ? 'rounded-[18px_18px_6px_18px] bg-user-bubble' : 'rounded-[18px_18px_18px_6px] bg-subtle'
        }`}
      >
        <span className="sr-only">{isUser ? 'You: ' : 'hapi: '}</span>
        {message.text}
      </p>
    </div>
  )
}

export function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <LogoMark size={28} />
      <div role="status" aria-label="hapi is typing" className="flex gap-1 rounded-[18px_18px_18px_6px] bg-subtle px-4 py-3.5">
        {[0, 150, 300].map((d) => (
          <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-body" style={{ animationDelay: `${d}ms` }} />
        ))}
      </div>
    </div>
  )
}
