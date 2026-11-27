import { useEffect, useRef, useState } from 'react'
import { Icon } from './ui.jsx'

const SUGGESTIONS = ['Which voyage is the shortest?', 'Compare the cabins', 'What discounts can I use?']
const ERRORS = {
  not_configured: 'The assistant isn’t set up yet. Add ANTHROPIC_API_KEY to the server environment.',
  rate_limited: 'Too many messages just now. Try again in a few minutes.',
}
const FALLBACK_ERROR = 'The assistant couldn’t reply. Check your connection and try again.'

function summarize(booking) {
  return {
    ref: booking.ref, status: booking.status, routeName: booking.routeName, date: booking.date, returnDate: booking.returnDate,
    cabinName: booking.cabinName, pax: booking.pax, addons: booking.addons.map(addon => addon.name), total: booking.breakdown.total,
  }
}

export default function Chat({ session, bookings }) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const log = useRef(null)
  const field = useRef(null)
  const launcher = useRef(null)
  const request = useRef(null)
  const guest = session?.role === 'guest'

  useEffect(() => {
    if (open) field.current.focus()
  }, [open])

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight })
  }, [messages, error, open])

  useEffect(() => () => request.current?.abort(), [])

  function close() {
    setOpen(false)
    launcher.current.focus()
  }

  async function send(content) {
    const question = content.trim()
    if (!question || busy) return
    const history = [...messages, { role: 'user', content: question }]
    setMessages([...history, { role: 'assistant', content: '' }])
    setInput('')
    setError('')
    setBusy(true)
    request.current = new AbortController()
    let reply = ''
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history, bookings: guest ? bookings.map(summarize) : [] }),
        signal: request.current.signal,
      })
      if (!response.ok) {
        const detail = await response.json().catch(() => ({}))
        throw new Error(ERRORS[detail.error] || FALLBACK_ERROR)
      }
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        reply += decoder.decode(value, { stream: true })
        setMessages([...history, { role: 'assistant', content: reply }])
      }
      if (!reply) throw new Error(FALLBACK_ERROR)
    } catch (failure) {
      if (failure.name === 'AbortError') return
      // Keep a partial answer; drop the empty placeholder so the next request stays valid.
      setMessages(reply ? [...history, { role: 'assistant', content: reply }] : history)
      setError(failure instanceof TypeError ? FALLBACK_ERROR : failure.message)
    } finally {
      setBusy(false)
    }
  }

  function submit(event) {
    event.preventDefault()
    send(input)
  }

  function keyDown(event) {
    if (event.key === 'Escape') close()
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      send(input)
    }
  }

  return (
    <div className={`chat${open ? ' open' : ''}`}>
      <section className="chat-panel" id="chatPanel" aria-label="Guest assistant" inert={!open}>
        <header className="chat-head">
          <span className="chat-avatar" aria-hidden="true"><Icon name="brand" /></span>
          <div><strong>Guest assistant</strong><small>AI replies can be wrong. Check details before you book.</small></div>
          <button type="button" className="chat-close" aria-label="Close assistant" onClick={close}><Icon name="x" /></button>
        </header>
        <div className="chat-log" ref={log} role="log" aria-live="polite" aria-busy={busy}>
          {!messages.length && <div className="chat-empty">
            <p>Ask about voyages, cabins, prices{guest ? ', or your bookings' : ''}.</p>
            <div className="chat-suggestions">
              {SUGGESTIONS.map(suggestion => <button key={suggestion} type="button" onClick={() => send(suggestion)}>{suggestion}</button>)}
              {guest && bookings.length > 0 && <button type="button" onClick={() => send('When is my next sailing?')}>When is my next sailing?</button>}
            </div>
          </div>}
          {messages.map((message, index) => (
            <div key={index} className={`chat-msg ${message.role}`}>
              {message.content || <span className="chat-typing" aria-label="Assistant is typing"><i /><i /><i /></span>}
            </div>
          ))}
          {error && <p className="chat-error" role="alert"><Icon name="alert-circle" /> {error}</p>}
        </div>
        <form className="chat-form" onSubmit={submit}>
          <label htmlFor="chatInput" className="sr-only">Message</label>
          <textarea id="chatInput" ref={field} rows={1} maxLength={2000} placeholder="Type a question" value={input}
            onChange={event => setInput(event.target.value)} onKeyDown={keyDown} />
          <button type="submit" className="chat-send" aria-label="Send message" disabled={busy || !input.trim()}><Icon name="send" /></button>
        </form>
      </section>
      <button type="button" ref={launcher} className="chat-fab" aria-expanded={open} aria-controls="chatPanel"
        aria-label={open ? 'Close assistant' : 'Open guest assistant'} onClick={() => open ? close() : setOpen(true)}>
        <Icon name={open ? 'x' : 'message'} />
      </button>
    </div>
  )
}
