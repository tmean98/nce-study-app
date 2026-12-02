import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function FlagModal({ item, type, onClose, userId }) {
  const [feedback, setFeedback] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | success | error

  async function submit() {
    setStatus('loading')
    const label = type === 'card' ? item.front : item.question

    if (supabase) {
      const { error } = await supabase.from('flags').insert({
        item_id: item.id,
        item_type: type,
        content: label,
        issue: feedback || null,
        user_id: userId || null,
      })
      if (error) {
        setStatus('error')
        return
      }
    }

    setStatus('success')
    setTimeout(onClose, 1200)
  }

  return (
    <div className="modal-overlay" onClick={status === 'loading' ? undefined : onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3 className="modal-title">Flag this {type}</h3>

        {status === 'success' ? (
          <p style={{ textAlign: 'center', padding: '16px 0', color: '#22c55e', fontWeight: 600 }}>
            Report sent. Thanks!
          </p>
        ) : (
          <>
            <p className="modal-item-preview">{type === 'card' ? item.front : item.question}</p>
            <textarea
              className="modal-textarea"
              placeholder="What seems wrong? (optional)"
              value={feedback}
              onChange={e => setFeedback(e.target.value)}
              rows={4}
              disabled={status === 'loading'}
            />
            {status === 'error' && (
              <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '8px' }}>
                Something went wrong. Try again.
              </p>
            )}
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={onClose} disabled={status === 'loading'}>Cancel</button>
              <button className="btn btn-danger" onClick={submit} disabled={status === 'loading'}>
                {status === 'loading' ? 'Sending…' : 'Send Report'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
