import { useEffect, useRef, useState } from 'react'
import type { ChatMessage, LearnerProfile, University } from '@/types'
import { OPENING_MESSAGE } from '@/lib/chat'
import { requestGuideReply } from '@/lib/guideService'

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
  const [consentToUseMarks, setConsentToUseMarks] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing, open])

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 50)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [open, onClose])

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || typing) return
    const history = messages.slice(-12)
    setMessages((current) => [...current, { role: 'user', text: trimmed }])
    setInput('')
    setTyping(true)
    const reply = await requestGuideReply(trimmed, { profile, selectedUnis: unis }, history, consentToUseMarks)
    setMessages((current) => [...current, reply])
    setTyping(false)
  }

  const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant')

  return (
    <div className={`fixed inset-0 z-50 transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={!open}>
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Bokamoso guide chat"
        className="absolute bottom-3 right-3 flex h-[min(520px,60dvh)] max-h-[calc(100dvh-24px)] w-[min(370px,calc(100vw-24px))] flex-col overflow-hidden rounded-3xl border shadow-2xl transition-transform duration-300 sm:bottom-5 sm:right-5 sm:h-[min(520px,65dvh)] sm:w-[370px]"
        style={{
          background: 'var(--ok-cream)',
          borderColor: 'rgba(86,51,110,0.22)',
          transform: open ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.98)',
        }}
      >
        <div className="flex shrink-0 items-center justify-between px-4 py-3" style={{ background: 'var(--ok-indigo)' }}>
          <div>
            <p className="font-display text-base font-semibold text-white">The Guide</p>
            <p className="text-[11px] text-white/80">Source-linked planning help</p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close chat" className="min-h-10 min-w-10 cursor-pointer rounded-full p-2 text-2xl leading-none text-white transition-colors hover:bg-white/20">×</button>
        </div>

        <details className="shrink-0 border-b bg-white/75 px-4 py-2 text-xs" style={{ color: 'var(--ok-ink-soft)', borderColor: 'rgba(0,0,0,0.08)' }}>
          <summary className="cursor-pointer font-semibold">Privacy &amp; mark sharing · off by default</summary>
          <label className="mt-2 flex cursor-pointer items-start gap-2 leading-relaxed">
            <input type="checkbox" className="mt-0.5 shrink-0" checked={consentToUseMarks} onChange={(e) => setConsentToUseMarks(e.target.checked)} />
            <span>Allow Guide AI to use your saved grade, marks, interests and earlier chat messages as extra context. When off, those saved details are not sent. Your current question is sent either way, so avoid typing marks while consent is off. Live AI also depends on the site owner’s server configuration.</span>
          </label>
        </details>
        <p className="shrink-0 bg-white/60 px-4 py-1.5 text-[10px]" style={{ color: 'var(--ok-ink-soft)' }}>
          {selected.length} universities selected · calculations use Bokamoso’s tested engine.
        </p>

        <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
          {messages.map((m, i) => (
            <div key={i} className={`animate-rise flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${m.role === 'user' ? 'text-white' : 'bg-white/90 text-black'}`} style={m.role === 'user' ? { background: 'var(--ok-teal)', borderBottomRightRadius: 4 } : { borderBottomLeftRadius: 4 }}>
                <p className="whitespace-pre-line">{m.text}</p>
                {m.sources && m.sources.length > 0 && (
                  <div className="mt-3 border-t pt-2 text-xs" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
                    <p className="font-semibold">Supporting official sources</p>
                    <ul className="mt-1 space-y-1">{m.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="underline" style={{ color: 'var(--ok-indigo)' }}>{source.label} ↗</a></li>)}</ul>
                  </div>
                )}
                {m.modeLabel && <p className="mt-2 text-[10px] opacity-70">{m.modeLabel}</p>}
              </div>
            </div>
          ))}
          {typing && <div className="flex justify-start"><div className="rounded-2xl bg-white/90 px-4 py-3 text-sm">Checking verified data and preparing a response…</div></div>}
          {lastAssistant?.chips && !typing && (
            <div className="flex flex-wrap gap-2 pt-1">{lastAssistant.chips.map((chip) => <button type="button" key={chip} onClick={() => send(chip)} className="cursor-pointer rounded-full border px-3 py-2 text-xs font-semibold hover:bg-white" style={{ borderColor: 'var(--ok-indigo)', color: 'var(--ok-indigo)' }}>{chip}</button>)}</div>
          )}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); void send(input) }} className="flex shrink-0 items-center gap-2 border-t bg-white/70 px-3 py-2" style={{ borderColor: 'rgba(0,0,0,0.08)' }}>
          <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question or follow-up…" aria-label="Message the guide" className="min-h-10 min-w-0 flex-1 rounded-full border bg-white px-3 py-2 text-sm outline-none" />
          <button type="submit" disabled={!input.trim() || typing} aria-label="Send message" className="min-h-10 cursor-pointer rounded-full px-4 py-2 text-sm font-bold text-white disabled:opacity-40" style={{ background: 'var(--ok-indigo)' }}>{typing ? '…' : 'Send'}</button>
        </form>
        <p className="shrink-0 bg-white/70 px-3 pb-2 text-[10px]" style={{ color: 'var(--ok-ink-soft)' }}>Planning guidance only — not an admission offer, bursary approval or substitute for an official prospectus.</p>
      </div>
    </div>
  )
}
