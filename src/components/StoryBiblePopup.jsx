import { useEffect, useState } from 'react'
import { Browser } from '@capacitor/browser'
import { triggerHaptic, HapticStyle } from '../lib/haptics'

const STORY_BIBLE_AMAZON_URL = 'https://www.amazon.com/dp/B0HVMR3WJB'
const DISMISS_KEY = 'bic_story_bible_popup_dismissed_at'
const DISMISS_MS = 24 * 60 * 60 * 1000

function wasDismissedRecently() {
  try {
    const raw = localStorage.getItem(DISMISS_KEY)
    if (!raw) return false
    const dismissedAt = Number(raw)
    if (!Number.isFinite(dismissedAt)) return false
    return Date.now() - dismissedAt < DISMISS_MS
  } catch {
    return false
  }
}

function rememberDismissal() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()))
  } catch {}
}

async function openAmazonPage() {
  try {
    await Browser.open({ url: STORY_BIBLE_AMAZON_URL })
  } catch {
    window.open(STORY_BIBLE_AMAZON_URL, '_blank', 'noopener,noreferrer')
  }
}

function StoryBiblePopup() {
  const [open, setOpen] = useState(false)

  function dismiss() {
    triggerHaptic(HapticStyle.LIGHT)
    rememberDismissal()
    setOpen(false)
  }

  async function handleAmazon() {
    triggerHaptic(HapticStyle.SUCCESS)
    rememberDismissal()
    setOpen(false)
    await openAmazonPage()
  }

  useEffect(() => {
    if (wasDismissedRecently()) return undefined
    const timer = window.setTimeout(() => setOpen(true), 350)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    function onKey(event) {
      if (event.key === 'Escape') {
        triggerHaptic(HapticStyle.LIGHT)
        rememberDismissal()
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[99990] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-bible-popup-title"
      onClick={dismiss}
    >
      <div
        className="relative w-full max-w-sm bg-[var(--bg-elevated)] border border-[var(--gold-accent)]/40 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="absolute top-2 right-2 z-10">
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close"
            className="w-11 h-11 rounded-full bg-[var(--bg-elevated)]/90 border border-[var(--border-primary)] text-[var(--text-primary)] flex items-center justify-center active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
              <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="bg-[var(--bg-surface)] px-6 pt-5 pb-3 flex justify-center">
          <img
            src="/story-bible-cover.jpg"
            alt="The Bible in Context Story Bible hardcover cover"
            className="h-52 w-auto rounded-md shadow-lg object-cover"
          />
        </div>

        <div className="px-6 pt-4 pb-6 text-center">
          <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--gold-accent)] font-semibold mb-2">
            Hardcover
          </p>
          <h3 id="story-bible-popup-title" className="display text-xl text-[var(--text-primary)] mb-2">
            The Bible in Context Story Bible
          </h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5">
            48 illustrated Bible stories with maps, history, culture, and KJV key verses.
          </p>
          <button
            type="button"
            onClick={handleAmazon}
            className="w-full py-3 rounded-xl font-bold bg-[var(--gold-accent)] text-[var(--on-gold)] active:scale-95"
          >
            View on Amazon
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="w-full mt-2 py-2 text-sm text-[var(--text-secondary)]"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  )
}

export default StoryBiblePopup
