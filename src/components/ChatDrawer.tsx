import { useEffect, useRef, useState } from 'react'
import type { ChatMessage, LearnerProfile, University } from '@/types'
import { getReply, OPENING_MESSAGE } from '@/lib/chat'

interface Props {
  open: boolean
  onClose: () => void
  profile: LearnerProfile
  selected: string[]
  unis: University[]
}

export default function ChatDrawer({ open, onClose, profile, selected, unis }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([OPENING_MESSAGE])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const replyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  useEffect(() => () => {
    if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current)
  }, [])

  const send = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    setMessages((m) => [...m, { role: 'user', text: trimmed }])
    setInput('')
    setTyping(true)
    const reply = getReply(trimmed, { profile, selectedUnis: unis })
    if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current)
    replyTimerRef.current = window.setTimeout(() => {
      replyTimerRef.current = null
      setTyping(false)
      setMessages((m) => [...m, reply])
    }, 550)
  }

  const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant')

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* Panel */}
      <div
        role="dialog"
        aria-label="Bokamoso guide chat"
        className="absolute top-0 right-0 flex h-full w-full flex-col shadow-2xl transition-transform duration-300 sm:w-[440px]"
        style={{
          background: 'var(--ok-cream)',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        <div className="flex items-center justify-between px-5 py-4" style={{ background: 'var(--ok-indigo)' }}>
          <div>
            <p className="font-display text-lg font-semibold text-white">The Guide</p>
            <p className="text-xs text-white/80">
              Knows your marks{selected.length > 0 ? ` & ${selected.length} universit${selected.length === 1 ? 'y' : 'ies'}` : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close chat"
            className="cursor-pointer rounded-full p-2 text-2xl leading-none text-white transition-colors hover:bg-white/20"
          >
            ×
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {messages.map((m, i) => (
            <div key={i} className={`animate-rise flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className="max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line"
                style={
                  m.role === 'user'
                    ? { background: 'var(--ok-teal)', color: '#fff', borderBottomRightRadius: 4 }
                    : { background: 'rgba(255,255,255,0.9)', color: 'var(--ok-ink)', borderBottomLeftRadius: 4 }
                }
              >
                {m.text}
              </div>
            </div>
          ))}
          {typing && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm bg-white/90 px-4 py-3 text-sm" style={{ color: 'var(--ok-ink-soft)' }}>
                Thinking…
              </div>
            </div>
          )}
          {lastAssistant?.chips && !typing && (
            <div className="flex flex-wrap gap-2 pt-1">
              {lastAssistant.chips.map((chip) => (
                <button
                  key={chip}
                  onClick={() => send(chip)}
                  className="cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors hover:bg-white"
                  style={{ borderColor: 'var(--ok-indigo)', color: 'var(--ok-indigo)' }}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
          className="flex items-center gap-2 border-t bg-white/70 px-4 py-3"
          style={{ borderColor: 'rgba(0,0,0,0.08)' }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your options…"
            aria-label="Message the guide"
            className="min-w-0 flex-1 rounded-full border bg-white px-4 py-3 text-sm outline-none focus:border-[var(--ok-indigo)]"
            style={{ borderColor: 'rgba(0,0,0,0.15)' }}
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send message"
            className="cursor-pointer rounded-full px-5 py-3 text-sm font-bold text-white transition-opacity disabled:opacity-40"
            style={{ background: 'var(--ok-indigo)' }}
          >
            Send
          </button>
        </form>
        <p className="bg-white/70 px-4 pb-3 text-[11px]" style={{ color: 'var(--ok-ink-soft)' }}>
          Guidance assistant — for planning only. Confirm decisions with official university prospectuses.
        </p>
      </div>
    </div>
  )
}
