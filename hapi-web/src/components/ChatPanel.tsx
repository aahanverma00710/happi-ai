import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { ChatController } from '../hooks/useChat'
import { MessageBubble, TypingIndicator } from './MessageBubble'
import { ArrowIcon } from './PillButton'
import { QuickReplies } from './QuickReplies'

export function ChatPanel({ chat, className = '' }: { chat: ChatController; className?: string }) {
  const { messages, send, isSending } = chat
  const [draft, setDraft] = useState('')
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, isSending])

  useEffect(() => {
    if (!isSending) inputRef.current?.focus()
  }, [isSending])

  const last = messages[messages.length - 1]
  const quickReplies = !isSending && last?.role === 'hapi' ? (last.quickReplies ?? []) : []

  function submit() {
    if (send(draft)) setDraft('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <section aria-labelledby="chat-title" className={`flex min-h-0 flex-col rounded-card border border-line bg-white ${className}`}>
      <div className="border-b border-line px-6 py-4">
        <h2 id="chat-title" className="text-lg font-bold text-ink">
          talk to hapi
        </h2>
        <p className="text-sm text-body">your wellbeing companion</p>
      </div>

      <div ref={logRef} role="log" aria-label="Conversation" className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        {isSending && <TypingIndicator />}
        <QuickReplies options={quickReplies} onSelect={send} disabled={isSending} />
      </div>

      <form
        className="flex items-end gap-3 border-t border-line p-4"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <label htmlFor="chat-input" className="sr-only">
          Message hapi
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          rows={1}
          value={draft}
          disabled={isSending}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Tell hapi how you're feeling…"
          className="max-h-32 min-h-12 flex-1 resize-none rounded-input border border-line bg-page px-4 py-3 text-[15px] text-ink outline-none placeholder:text-body focus:border-input-line disabled:opacity-60"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={isSending || !draft.trim()}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-white transition hover:bg-muted disabled:bg-input-line"
        >
          <ArrowIcon />
        </button>
      </form>
    </section>
  )
}
