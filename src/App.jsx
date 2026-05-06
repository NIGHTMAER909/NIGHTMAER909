import { useState, useEffect, useRef, useCallback } from 'react'

// ═══════════════════════════════════════════════════════════
//  CONSTANTS
// ═══════════════════════════════════════════════════════════

const AFFIRMATIONS = [
  'I AM BUILT FOR THE STAGE',
  'MY VOICE IS A WEAPON',
  'I AM SPECIAL FORCES MATERIAL',
  'BRANDS WANT ME. FANS NEED ME.',
  'I PERFORM AT ELITE LEVELS EVERY SINGLE DAY',
  '200K IS JUST THE BEGINNING',
  'MY BODY IS A MACHINE. MY MIND IS THE ENGINE.',
  'I DOMINATE EVERY STAGE I STEP ON',
  'MY VOICE COMMANDS ATTENTION AND COMMANDS ROOMS',
  'SFAS IS MINE TO CONQUER',
  'I CREATE CONTENT THAT CONVERTS AND CONNECTS',
  'I AM THE HARDEST WORKER IN ANY ROOM',
  'EVERY REP. EVERY TAKE. EVERY MILE. BUILDS THE LEGEND.',
  'MY ART CHANGES LIVES AND I OWN THAT RESPONSIBILITY',
  'I WAS BORN TO DO THIS. ALL OF IT.',
  'THE GRIND IS MY RELIGION. I AM ITS HIGH PRIEST.',
  'I AM AN UNSTOPPABLE FORCE OF NATURE',
  'ELITE IS NOT A GOAL. IT IS MY ONLY BASELINE.',
  'WHEN I STEP ON STAGE THE WORLD SHIFTS',
  'MY DISCIPLINE IS MY GREATEST SUPERPOWER',
  'I SHOW UP WHEN IT COUNTS — AND I ALWAYS SHOW UP',
  'I AM SIMULTANEOUSLY AN ARTIST AND A WARRIOR',
  'THE SELECTION WILL NOT BREAK ME. IT WILL REVEAL ME.',
  'I GROW MY AUDIENCE BY BEING UNDENIABLY MYSELF',
]

const PILLAR = {
  VOICE: { color: '#FF0033', bg: 'rgba(255,0,51,0.1)', border: 'rgba(255,0,51,0.25)', label: 'VOICE', icon: '🎤' },
  STAGE: { color: '#FF6B00', bg: 'rgba(255,107,0,0.1)', border: 'rgba(255,107,0,0.25)', label: 'STAGE', icon: '⚡' },
  GROWTH: { color: '#00BFFF', bg: 'rgba(0,191,255,0.1)', border: 'rgba(0,191,255,0.25)', label: 'GROWTH', icon: '📡' },
  SFAS: { color: '#00FF88', bg: 'rgba(0,255,136,0.1)', border: 'rgba(0,255,136,0.25)', label: 'SFAS PREP', icon: '🎯' },
}

const BREATH = {
  box: {
    name: 'Box Breathing',
    phases: [
      { n: 'INHALE', d: 4, scale: 1.0, color: '#00BFFF' },
      { n: 'HOLD', d: 4, scale: 1.0, color: '#FF6B00' },
      { n: 'EXHALE', d: 4, scale: 0.55, color: '#FF0033' },
      { n: 'HOLD', d: 4, scale: 0.55, color: '#FF6B00' },
    ],
  },
  tactical: {
    name: 'Tactical Breathing',
    phases: [
      { n: 'INHALE', d: 4, scale: 1.0, color: '#00BFFF' },
      { n: 'HOLD', d: 4, scale: 1.0, color: '#FF6B00' },
      { n: 'EXHALE', d: 4, scale: 0.55, color: '#FF0033' },
    ],
  },
  calm: {
    name: '4-7-8 Calm',
    phases: [
      { n: 'INHALE', d: 4, scale: 1.0, color: '#00BFFF' },
      { n: 'HOLD', d: 7, scale: 1.0, color: '#FF6B00' },
      { n: 'EXHALE', d: 8, scale: 0.55, color: '#FF0033' },
    ],
  },
}

// ═══════════════════════════════════════════════════════════
//  UTILS
// ═══════════════════════════════════════════════════════════

function useLS(key, def) {
  const [val, setVal] = useState(() => {
    try {
      const s = localStorage.getItem(key)
      return s !== null ? JSON.parse(s) : def
    } catch {
      return def
    }
  })
  const set = useCallback(
    (v) => {
      setVal((prev) => {
        const next = typeof v === 'function' ? v(prev) : v
        try { localStorage.setItem(key, JSON.stringify(next)) } catch {}
        return next
      })
    },
    [key],
  )
  return [val, set]
}

function fmt(s) {
  const m = Math.floor(s / 60)
  return `${m}:${(s % 60).toString().padStart(2, '0')}`
}

function todayKey() {
  return new Date().toDateString()
}

// ═══════════════════════════════════════════════════════════
//  ANTHROPIC API
// ═══════════════════════════════════════════════════════════

async function callClaude(apiKey, messages, system = '', maxTokens = 2048) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      system,
      messages,
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `HTTP ${res.status}`)
  }
  const data = await res.json()
  return data.content[0].text
}

// ═══════════════════════════════════════════════════════════
//  PARTICLE CANVAS
// ═══════════════════════════════════════════════════════════

function Particles({ density = 60 }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let raf

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const pts = Array.from({ length: density }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.4 + 0.3,
      op: Math.random() * 0.45 + 0.05,
      c: ['#FF0033', '#C0C0C0', '#ffffff', '#FF6B00', '#00BFFF'][
        Math.floor(Math.random() * 5)
      ],
    }))

    let scanY = -200
    let scanOn = false
    let scanTick = 0

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = 'rgba(0,0,0,0.97)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      pts.forEach((p) => {
        p.x = (p.x + p.vx + canvas.width) % canvas.width
        p.y = (p.y + p.vy + canvas.height) % canvas.height
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.c
        ctx.globalAlpha = p.op
        ctx.fill()
      })

      ctx.globalAlpha = 1
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x
          const dy = pts[i].y - pts[j].y
          const d = Math.sqrt(dx * dx + dy * dy)
          if (d < 85) {
            ctx.beginPath()
            ctx.moveTo(pts[i].x, pts[i].y)
            ctx.lineTo(pts[j].x, pts[j].y)
            ctx.strokeStyle = '#FF0033'
            ctx.globalAlpha = (1 - d / 85) * 0.07
            ctx.lineWidth = 0.4
            ctx.stroke()
          }
        }
      }
      ctx.globalAlpha = 1

      // Periodic scan line
      scanTick++
      if (scanTick > 220 && !scanOn) { scanOn = true; scanY = -10; scanTick = 0 }
      if (scanOn) {
        scanY += 3
        const g = ctx.createLinearGradient(0, scanY - 18, 0, scanY + 18)
        g.addColorStop(0, 'transparent')
        g.addColorStop(0.5, 'rgba(255,0,51,0.07)')
        g.addColorStop(1, 'transparent')
        ctx.fillStyle = g
        ctx.fillRect(0, scanY - 18, canvas.width, 36)
        if (scanY > canvas.height + 18) scanOn = false
      }

      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [density])

  return (
    <canvas
      ref={ref}
      style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
    />
  )
}

// ═══════════════════════════════════════════════════════════
//  BREATHING CIRCLE
// ═══════════════════════════════════════════════════════════

function BreathingCircle({ pattern }) {
  const phases = BREATH[pattern]?.phases || BREATH.box.phases
  const [idx, setIdx] = useState(0)
  const [count, setCount] = useState(phases[0].d)
  const stateRef = useRef({ idx: 0, count: phases[0].d, phases })

  useEffect(() => {
    stateRef.current = { idx: 0, count: phases[0].d, phases }
    setIdx(0)
    setCount(phases[0].d)

    const t = setInterval(() => {
      const s = stateRef.current
      s.count--
      if (s.count <= 0) {
        s.idx = (s.idx + 1) % s.phases.length
        s.count = s.phases[s.idx].d
        setIdx(s.idx)
      }
      setCount(s.count)
    }, 1000)

    return () => clearInterval(t)
  }, [pattern]) // eslint-disable-line

  const ph = phases[idx]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, userSelect: 'none' }}>
      <div
        style={{
          width: 134,
          height: 134,
          borderRadius: '50%',
          border: `2px solid ${ph.color}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${ph.scale})`,
          transition: `transform ${ph.d}s ease-in-out, border-color 0.5s`,
          boxShadow: `0 0 28px ${ph.color}44, inset 0 0 28px ${ph.color}11`,
          background: `radial-gradient(circle at center, ${ph.color}0a, transparent 70%)`,
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: -8,
            borderRadius: '50%',
            border: `1px solid ${ph.color}22`,
            transition: `border-color 0.5s`,
          }}
        />
        <span
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 34,
            fontWeight: 'bold',
            color: ph.color,
            lineHeight: 1,
            transition: 'color 0.5s',
          }}
        >
          {count}
        </span>
      </div>
      <span
        style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: 18,
          letterSpacing: 5,
          color: ph.color,
          transition: 'color 0.5s',
        }}
      >
        {ph.n}
      </span>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  API KEY MODAL
// ═══════════════════════════════════════════════════════════

function APIKeyModal({ onSave }) {
  const [key, setKey] = useState('')
  const [err, setErr] = useState('')
  const [testing, setTesting] = useState(false)

  const verify = async () => {
    const k = key.trim()
    if (!k) return setErr('Paste your Anthropic API key above.')
    setTesting(true)
    setErr('')
    try {
      await callClaude(k, [{ role: 'user', content: 'Reply with one word: READY' }], '', 16)
      onSave(k)
    } catch (e) {
      setErr(e.message)
    } finally {
      setTesting(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: 'rgba(0,0,0,0.97)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <Particles density={40} />
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          background: '#060606',
          border: '1px solid #FF0033',
          padding: '40px 36px',
          maxWidth: 480,
          width: '100%',
          boxShadow: '0 0 80px rgba(255,0,51,0.15)',
        }}
      >
        <div
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 11,
            letterSpacing: 4,
            color: '#FF0033',
            marginBottom: 10,
          }}
        >
          ◆ SYSTEM INITIALIZATION ◆
        </div>
        <h2
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 38,
            color: '#fff',
            letterSpacing: 3,
            margin: '0 0 10px',
          }}
        >
          API ACCESS REQUIRED
        </h2>
        <p
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 12,
            color: '#555',
            lineHeight: 1.7,
            marginBottom: 28,
          }}
        >
          THE GRIND runs on Claude AI. Enter your Anthropic API key to activate all
          systems. Your key is stored locally in your browser only — never transmitted
          anywhere else.
        </p>
        <input
          type="password"
          placeholder="sk-ant-api03-..."
          value={key}
          onChange={(e) => setKey(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && verify()}
          autoFocus
          style={{
            width: '100%',
            padding: '13px 16px',
            background: '#0d0d0d',
            border: '1px solid #222',
            borderBottom: `1px solid ${err ? '#FF0033' : '#333'}`,
            color: '#fff',
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 14,
            marginBottom: 12,
            outline: 'none',
            letterSpacing: 1,
          }}
        />
        {err && (
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 11,
              color: '#FF0033',
              marginBottom: 14,
              letterSpacing: 1,
            }}
          >
            ⚠ {err}
          </div>
        )}
        <button
          onClick={verify}
          disabled={testing}
          style={{
            width: '100%',
            padding: '15px',
            background: testing ? '#111' : 'linear-gradient(135deg, #FF0033 0%, #8B0000 100%)',
            border: `1px solid ${testing ? '#222' : '#FF0033'}`,
            color: testing ? '#444' : '#fff',
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 22,
            letterSpacing: 5,
            cursor: testing ? 'not-allowed' : 'pointer',
            boxShadow: testing ? 'none' : '0 0 30px rgba(255,0,51,0.35)',
            transition: 'all 0.2s',
          }}
        >
          {testing ? 'VERIFYING CONNECTION...' : 'ACTIVATE THE GRIND'}
        </button>
        <p
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 10,
            color: '#2a2a2a',
            marginTop: 16,
            textAlign: 'center',
            letterSpacing: 1,
          }}
        >
          Get your key at console.anthropic.com
        </p>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  MANIFESTATION SCREEN
// ═══════════════════════════════════════════════════════════

function ManifestationScreen({ onEnter }) {
  const [phase, setPhase] = useState('setup') // setup | active | done
  const [duration, setDuration] = useState(5)
  const [breathPattern, setBreathPattern] = useState('box')
  const [timeLeft, setTimeLeft] = useState(null)
  const [lockLeft, setLockLeft] = useState(60)
  const [canSkip, setCanSkip] = useState(false)
  const [affirmIdx, setAffirmIdx] = useState(0)
  const [visible, setVisible] = useState(true)

  // 60-second skip lock
  useEffect(() => {
    if (phase !== 'active') return
    const t = setInterval(() => {
      setLockLeft((l) => {
        if (l <= 1) { clearInterval(t); setCanSkip(true); return 0 }
        return l - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [phase])

  // Main countdown
  useEffect(() => {
    if (phase !== 'active') return
    const total = duration * 60
    setTimeLeft(total)
    const t = setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) { clearInterval(t); setPhase('done'); return 0 }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [phase, duration])

  // Affirmation cycling with fade
  useEffect(() => {
    if (phase !== 'active') return
    const t = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setAffirmIdx((i) => (i + 1) % AFFIRMATIONS.length)
        setVisible(true)
      }, 600)
    }, 4800)
    return () => clearInterval(t)
  }, [phase])

  if (phase === 'setup') {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 10,
          background: '#000',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          textAlign: 'center',
        }}
      >
        <Particles density={90} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 11,
              letterSpacing: 6,
              color: '#FF0033',
              marginBottom: 20,
              animation: 'flicker 8s infinite',
            }}
          >
            ◆ DAILY ACTIVATION PROTOCOL ◆
          </div>

          <div style={{ marginBottom: 44 }}>
            <div
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 'clamp(80px, 20vw, 150px)',
                color: '#fff',
                lineHeight: 0.82,
                letterSpacing: 8,
                textShadow: '0 0 100px rgba(255,0,51,0.25)',
              }}
            >
              THE
            </div>
            <div
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: 'clamp(80px, 20vw, 150px)',
                color: '#FF0033',
                lineHeight: 0.82,
                letterSpacing: 8,
                textShadow: '0 0 100px rgba(255,0,51,0.8), 0 0 200px rgba(255,0,51,0.3)',
                animation: 'flicker 12s infinite',
              }}
            >
              GRIND
            </div>
          </div>

          {/* Duration selector */}
          <div style={{ marginBottom: 28 }}>
            <div
              style={{
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: 10,
                letterSpacing: 4,
                color: '#333',
                marginBottom: 12,
              }}
            >
              MANIFESTATION DURATION
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              {[5, 10, 15].map((d) => (
                <button
                  key={d}
                  onClick={() => setDuration(d)}
                  style={{
                    padding: '10px 28px',
                    background: duration === d ? '#FF0033' : 'transparent',
                    border: `1px solid ${duration === d ? '#FF0033' : '#1e1e1e'}`,
                    color: duration === d ? '#fff' : '#444',
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 20,
                    letterSpacing: 3,
                    cursor: 'pointer',
                    boxShadow: duration === d ? '0 0 20px rgba(255,0,51,0.35)' : 'none',
                    transition: 'all 0.15s',
                  }}
                >
                  {d} MIN
                </button>
              ))}
            </div>
          </div>

          {/* Breathing selector */}
          <div style={{ marginBottom: 44 }}>
            <div
              style={{
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: 10,
                letterSpacing: 4,
                color: '#333',
                marginBottom: 12,
              }}
            >
              BREATHING PROTOCOL
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              {Object.entries(BREATH).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => setBreathPattern(k)}
                  style={{
                    padding: '7px 18px',
                    background: breathPattern === k ? 'rgba(255,0,51,0.12)' : 'transparent',
                    border: `1px solid ${breathPattern === k ? '#FF0033' : '#1a1a1a'}`,
                    color: breathPattern === k ? '#FF0033' : '#383838',
                    fontFamily: "'Share Tech Mono', monospace",
                    fontSize: 11,
                    letterSpacing: 1,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => setPhase('active')}
            style={{
              padding: '17px 56px',
              background: 'linear-gradient(135deg, #FF0033 0%, #7a0000 100%)',
              border: '1px solid #FF0033',
              color: '#fff',
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 26,
              letterSpacing: 7,
              cursor: 'pointer',
              boxShadow: '0 0 50px rgba(255,0,51,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.boxShadow = '0 0 80px rgba(255,0,51,0.7)')}
            onMouseLeave={(e) =>
              (e.currentTarget.style.boxShadow = '0 0 50px rgba(255,0,51,0.45), inset 0 1px 0 rgba(255,255,255,0.08)')
            }
          >
            BEGIN MANIFESTATION
          </button>
        </div>
      </div>
    )
  }

  const isDone = phase === 'done'

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10,
        background: '#000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <Particles density={65} />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: 720,
          padding: '24px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
        }}
      >
        {/* Timer */}
        <div
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 56,
            color: isDone ? '#FF0033' : '#fff',
            letterSpacing: 8,
            textShadow: isDone ? '0 0 40px rgba(255,0,51,0.8)' : '0 0 20px rgba(255,255,255,0.1)',
            lineHeight: 1,
          }}
        >
          {timeLeft !== null ? fmt(timeLeft) : `${duration}:00`}
        </div>

        {/* Breathing */}
        {!isDone && <BreathingCircle pattern={breathPattern} />}

        {/* Current affirmation */}
        <div style={{ minHeight: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 'clamp(24px, 5vw, 50px)',
              color: '#fff',
              letterSpacing: 4,
              lineHeight: 1.15,
              opacity: visible ? 1 : 0,
              transform: visible ? 'translateY(0)' : 'translateY(6px)',
              transition: 'opacity 0.6s ease, transform 0.6s ease',
              textShadow: '0 0 50px rgba(255,0,51,0.3)',
              maxWidth: 640,
            }}
          >
            {AFFIRMATIONS[affirmIdx]}
          </div>
        </div>

        {/* Goal anchors */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { t: 'STAGE ELITE', c: '#FF6B00' },
            { t: 'VOICE MASTERY', c: '#FF0033' },
            { t: '1M FOLLOWERS', c: '#00BFFF' },
            { t: 'SFAS SELECTED', c: '#00FF88' },
          ].map((g) => (
            <div
              key={g.t}
              style={{
                padding: '4px 14px',
                border: `1px solid ${g.c}33`,
                color: `${g.c}aa`,
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: 10,
                letterSpacing: 2,
              }}
            >
              {g.t}
            </div>
          ))}
        </div>

        {/* CTA */}
        {isDone ? (
          <button
            onClick={onEnter}
            style={{
              padding: '18px 60px',
              background: 'linear-gradient(135deg, #FF0033, #7a0000)',
              border: '1px solid #FF0033',
              color: '#fff',
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 28,
              letterSpacing: 7,
              cursor: 'pointer',
              animation: 'pulse-glow 2s infinite',
            }}
          >
            ⚡ ENTER THE GRIND ⚡
          </button>
        ) : canSkip ? (
          <button
            onClick={onEnter}
            style={{
              padding: '9px 28px',
              background: 'transparent',
              border: '1px solid #1a1a1a',
              color: '#2a2a2a',
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 11,
              letterSpacing: 2,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#333'
              e.currentTarget.style.color = '#555'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#1a1a1a'
              e.currentTarget.style.color = '#2a2a2a'
            }}
          >
            SKIP SESSION →
          </button>
        ) : (
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 11,
              color: '#1e1e1e',
              letterSpacing: 2,
            }}
          >
            SKIP UNLOCKS IN {lockLeft}s
          </div>
        )}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  NAV BAR
// ═══════════════════════════════════════════════════════════

function NavBar({ screen, setScreen }) {
  const tabs = [
    { id: 'dashboard', label: 'MISSION', icon: '⚡' },
    { id: 'log', label: 'LOG', icon: '📋' },
    { id: 'progress', label: 'PROGRESS', icon: '📡' },
  ]
  return (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'rgba(4,4,4,0.97)',
        borderTop: '1px solid #111',
        display: 'flex',
        zIndex: 50,
        backdropFilter: 'blur(12px)',
      }}
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => setScreen(t.id)}
          style={{
            flex: 1,
            padding: '13px 8px',
            background: 'transparent',
            border: 'none',
            borderTop: `2px solid ${screen === t.id ? '#FF0033' : 'transparent'}`,
            color: screen === t.id ? '#FF0033' : '#383838',
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 13,
            letterSpacing: 2,
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            transition: 'all 0.15s',
          }}
        >
          <span style={{ fontSize: 17 }}>{t.icon}</span>
          {t.label}
        </button>
      ))}
    </nav>
  )
}

// ═══════════════════════════════════════════════════════════
//  TASK CARD
// ═══════════════════════════════════════════════════════════

function TaskCard({ task, onToggle }) {
  const [open, setOpen] = useState(false)
  const cfg = PILLAR[task.pillar] || PILLAR.VOICE

  const diffColor = { HARD: '#FF0033', MEDIUM: '#FF6B00', STANDARD: '#555' }[task.difficulty] || '#555'

  return (
    <div
      style={{
        background: task.done ? 'rgba(255,255,255,0.01)' : cfg.bg,
        border: `1px solid ${task.done ? '#111' : cfg.border}`,
        marginBottom: 8,
        opacity: task.done ? 0.38 : 1,
        transition: 'all 0.25s',
      }}
    >
      <div
        style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 16px', cursor: 'pointer' }}
        onClick={() => setOpen((o) => !o)}
      >
        {/* Check */}
        <button
          onClick={(e) => { e.stopPropagation(); onToggle(task.id) }}
          style={{
            width: 20,
            height: 20,
            flexShrink: 0,
            marginTop: 2,
            border: `2px solid ${task.done ? '#333' : cfg.color}`,
            background: task.done ? '#FF0033' : 'transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
        >
          {task.done && (
            <span style={{ color: '#fff', fontSize: 11, lineHeight: 1 }}>✓</span>
          )}
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Meta row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5, flexWrap: 'wrap' }}>
            <span
              style={{
                padding: '1px 9px',
                background: cfg.bg,
                border: `1px solid ${cfg.border}`,
                color: cfg.color,
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: 9,
                letterSpacing: 1.5,
              }}
            >
              {cfg.icon} {cfg.label}
            </span>
            <span
              style={{
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: 9,
                color: diffColor,
                letterSpacing: 1,
              }}
            >
              {task.difficulty}
            </span>
            <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#333', letterSpacing: 1 }}>
              {task.duration}
            </span>
          </div>

          {/* Title */}
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 19,
              color: task.done ? '#333' : '#fff',
              letterSpacing: 1,
              lineHeight: 1.15,
              textDecoration: task.done ? 'line-through' : 'none',
            }}
          >
            {task.title}
          </div>

          {/* Instructions */}
          {open && task.instructions && (
            <div
              style={{
                marginTop: 10,
                paddingTop: 10,
                borderTop: `1px solid ${cfg.border}`,
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: 12,
                color: '#777',
                lineHeight: 1.75,
                whiteSpace: 'pre-wrap',
                animation: 'slideUp 0.2s ease',
              }}
            >
              {task.instructions}
            </div>
          )}
        </div>

        <span style={{ color: '#222', fontSize: 10, flexShrink: 0, marginTop: 4 }}>
          {open ? '▲' : '▼'}
        </span>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  DASHBOARD — TODAY'S MISSION
// ═══════════════════════════════════════════════════════════

function Dashboard({ apiKey, logs }) {
  const today = todayKey()
  const [taskMap, setTaskMap] = useLS('grind_tasks', {})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const tasks = taskMap[today] || []
  const done = tasks.filter((t) => t.done).length

  const generate = async () => {
    setLoading(true)
    setError('')
    setNotice('')

    const recent = logs
      .slice(-7)
      .map((l) => `${l.date}: ${l.text}`)
      .join('\n')

    const system = `You are THE GRIND AI — an elite, no-excuses performance coach for someone pursuing four simultaneous elite paths:
1. VOICE: Becoming the best singer they can be — specific vocal techniques, breath control, resonance, range, recording critique
2. STAGE: Becoming one of the best alt/pop-punk performers alive — choreography, crowd command, presence, energy, video review
3. GROWTH: 200K → 400K followers this year, earning from music and brand deals — content strategy, posting, DM engagement, brand pitching
4. SFAS PREP: Passing Special Forces Assessment & Selection in ~1 year — rucking, PT, land nav, mental toughness, ruck weights, mile times

Generate exactly 8 daily tasks — 2 per pillar. Tasks must be specific, time-boxed, and immediately actionable. No vague goals. No filler.

RESPOND WITH ONLY A VALID JSON ARRAY. No markdown fences, no explanation text. Schema:
[{
  "pillar": "VOICE" | "STAGE" | "GROWTH" | "SFAS",
  "title": "Specific, punchy task name under 60 chars",
  "duration": "Xmin" | "Xhr",
  "difficulty": "HARD" | "MEDIUM" | "STANDARD",
  "instructions": "3-5 sentences of specific, tactical how-to instructions. Include specific reps, time splits, techniques, or metrics."
}]`

    const prompt = recent
      ? `Recent training logs (last 7 days):\n${recent}\n\nAdapt today's 8 tasks to fill gaps and build on what was done. Generate elite daily mission.`
      : `No prior logs. Generate a strong opening day: 8 elite, specific tasks across all 4 pillars.`

    try {
      const raw = await callClaude(apiKey, [{ role: 'user', content: prompt }], system, 2400)
      const match = raw.match(/\[[\s\S]*\]/)
      if (!match) throw new Error('Unexpected response — could not parse tasks.')
      const parsed = JSON.parse(match[0])
      if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('Empty task list returned.')
      const withMeta = parsed.map((t, i) => ({
        id: i,
        pillar: t.pillar,
        title: t.title,
        duration: t.duration,
        difficulty: t.difficulty,
        instructions: t.instructions,
        done: false,
      }))
      setTaskMap((prev) => ({ ...prev, [today]: withMeta }))
      setNotice('Mission generated.')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  // Auto-generate on first mount if no tasks for today
  const generatedRef = useRef(false)
  useEffect(() => {
    if (tasks.length === 0 && !loading && !generatedRef.current) {
      generatedRef.current = true
      generate()
    }
  }, []) // eslint-disable-line

  const toggle = (id) => {
    setTaskMap((prev) => ({
      ...prev,
      [today]: (prev[today] || []).map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }))
  }

  const pillars = ['VOICE', 'STAGE', 'GROWTH', 'SFAS']
  const pct = tasks.length ? (done / tasks.length) * 100 : 0

  return (
    <div style={{ padding: '20px 20px 90px', maxWidth: 700, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 10,
            color: '#333',
            letterSpacing: 3,
            marginBottom: 4,
          }}
        >
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}
        </div>
        <h1
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 42,
            color: '#fff',
            letterSpacing: 3,
            margin: '0 0 12px',
          }}
        >
          TODAY'S MISSION
        </h1>

        {/* Progress bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 11,
              color: done === tasks.length && tasks.length > 0 ? '#00FF88' : '#444',
              letterSpacing: 1,
              flexShrink: 0,
            }}
          >
            {done}/{tasks.length}
          </div>
          <div style={{ flex: 1, height: 2, background: '#111', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${pct}%`,
                background: pct === 100 ? '#00FF88' : 'linear-gradient(90deg, #FF0033, #FF6B00)',
                transition: 'width 0.4s ease',
                boxShadow: pct === 100 ? '0 0 8px #00FF88' : 'none',
              }}
            />
          </div>
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 10,
              color: '#333',
              letterSpacing: 1,
              flexShrink: 0,
            }}
          >
            {pct.toFixed(0)}%
          </div>
        </div>
      </div>

      {/* Pillar summary row */}
      {tasks.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 22, flexWrap: 'wrap' }}>
          {pillars.map((p) => {
            const cfg = PILLAR[p]
            const pt = tasks.filter((t) => t.pillar === p)
            const pd = pt.filter((t) => t.done).length
            return (
              <div
                key={p}
                style={{
                  padding: '5px 12px',
                  background: cfg.bg,
                  border: `1px solid ${cfg.border}`,
                  color: cfg.color,
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: 9,
                  letterSpacing: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {cfg.icon} {cfg.label}
                <span style={{ color: '#444' }}>
                  {pd}/{pt.length}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          style={{
            padding: '14px 16px',
            background: 'rgba(255,0,51,0.08)',
            border: '1px solid rgba(255,0,51,0.25)',
            marginBottom: 16,
          }}
        >
          <span
            style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: '#FF0033', letterSpacing: 1 }}
          >
            ⚠ {error}
          </span>
          <button
            onClick={generate}
            style={{
              marginLeft: 12,
              background: 'none',
              border: 'none',
              color: '#FF0033',
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 11,
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
          >
            retry
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div
            style={{
              width: 36,
              height: 36,
              border: '2px solid #111',
              borderTop: '2px solid #FF0033',
              borderRadius: '50%',
              margin: '0 auto 16px',
              animation: 'spin 0.8s linear infinite',
            }}
          />
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 22,
              color: '#FF0033',
              letterSpacing: 4,
              marginBottom: 6,
            }}
          >
            BUILDING YOUR MISSION
          </div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: '#333', letterSpacing: 1 }}>
            AI is generating elite tasks...
          </div>
        </div>
      )}

      {/* Task list by pillar */}
      {!loading &&
        pillars.map((p) => {
          const pt = tasks.filter((t) => t.pillar === p)
          if (pt.length === 0) return null
          const cfg = PILLAR[p]
          return (
            <div key={p} style={{ marginBottom: 26 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <span
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 15,
                    color: cfg.color,
                    letterSpacing: 4,
                  }}
                >
                  {cfg.icon} {cfg.label}
                </span>
                <div style={{ flex: 1, height: 1, background: cfg.border }} />
              </div>
              {pt.map((task) => (
                <TaskCard key={task.id} task={task} onToggle={toggle} />
              ))}
            </div>
          )
        })}

      {/* Regenerate */}
      {!loading && tasks.length > 0 && (
        <button
          onClick={generate}
          style={{
            width: '100%',
            padding: '11px',
            background: 'transparent',
            border: '1px solid #111',
            color: '#2a2a2a',
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 10,
            letterSpacing: 2,
            cursor: 'pointer',
            marginTop: 4,
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#222'; e.currentTarget.style.color = '#444' }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#111'; e.currentTarget.style.color = '#2a2a2a' }}
        >
          ↻ REGENERATE MISSION
        </button>
      )}

      {notice && (
        <div
          style={{
            marginTop: 10,
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 10,
            color: '#00FF88',
            letterSpacing: 1,
            textAlign: 'center',
          }}
        >
          {notice}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  DAILY LOG
// ═══════════════════════════════════════════════════════════

function DailyLog({ apiKey, logs, setLogs }) {
  const today = todayKey()
  const todayLog = logs.find((l) => l.date === today)

  const [text, setText] = useState(todayLog?.text || '')
  const [analysis, setAnalysis] = useState(todayLog?.analysis || null)
  const [analyzing, setAnalyzing] = useState(false)
  const [recording, setRecording] = useState(false)
  const [error, setError] = useState('')
  const recognitionRef = useRef(null)

  // Streak calculation (consecutive days with any log)
  const streak = (() => {
    let count = 0
    const d = new Date()
    while (true) {
      const key = d.toDateString()
      if (!logs.find((l) => l.date === key)) break
      count++
      d.setDate(d.getDate() - 1)
    }
    return count
  })()

  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setError('Voice input requires Chrome or Edge.')
      return
    }

    if (recording) {
      recognitionRef.current?.stop()
      setRecording(false)
      return
    }

    const r = new SR()
    r.continuous = true
    r.interimResults = true
    r.lang = 'en-US'
    recognitionRef.current = r

    let committed = text
    r.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) { committed += (committed ? ' ' : '') + t }
        else interim = t
      }
      setText(committed + (interim ? ' ' + interim : ''))
    }
    r.onerror = (e) => { setError('Mic error: ' + e.error); setRecording(false) }
    r.onend = () => setRecording(false)
    r.start()
    setRecording(true)
    setError('')
  }

  const submit = async () => {
    if (!text.trim()) return setError('Write something first.')
    setAnalyzing(true)
    setError('')

    const ctx = logs
      .slice(-6)
      .map((l) => `${l.date}: ${l.text}`)
      .join('\n')

    const system = `You are THE GRIND AI coach — ruthlessly honest, precise, and motivating.
The user is on four elite simultaneous paths: VOICE (best singer they can be), STAGE (elite alt/pop-punk performer), GROWTH (200K→1M followers + music income + brand deals), SFAS PREP (Special Forces selection in ~1 year).

Analyze their daily log with brutal honesty and surgical precision. Never sugarcoat. Be specific — reference what they actually wrote.

Format your entire response with EXACTLY these three markdown headers (include the ## prefix):

## WHAT YOU CRUSHED
(Specific wins — recognize real work and call out exactly what was strong)

## NEEDS MORE FIRE
(What was skipped, weak, or absent — be direct and name it)

## TOMORROW'S PRIORITY SHIFT
(1-3 specific, actionable things to attack tomorrow — based on what you see in today's log)`

    try {
      const result = await callClaude(
        apiKey,
        [{ role: 'user', content: `Recent logs:\n${ctx}\n\nToday's log:\n${text.trim()}` }],
        system,
      )
      const entry = { date: today, text: text.trim(), analysis: result, timestamp: Date.now() }
      setLogs((prev) => [...prev.filter((l) => l.date !== today), entry].slice(-30))
      setAnalysis(result)
    } catch (e) {
      setError(e.message)
    } finally {
      setAnalyzing(false)
    }
  }

  const parse = (raw) => {
    if (!raw) return null
    return {
      crushed: raw.match(/## WHAT YOU CRUSHED\n([\s\S]*?)(?=##|$)/)?.[1]?.trim() || '',
      fire: raw.match(/## NEEDS MORE FIRE\n([\s\S]*?)(?=##|$)/)?.[1]?.trim() || '',
      priority: raw.match(/## TOMORROW'S PRIORITY SHIFT\n([\s\S]*?)(?=##|$)/)?.[1]?.trim() || '',
    }
  }

  const sections = parse(analysis)

  return (
    <div style={{ padding: '20px 20px 90px', maxWidth: 700, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 10,
            color: '#333',
            letterSpacing: 3,
            marginBottom: 4,
          }}
        >
          DAILY DEBRIEF
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <h1
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 42,
              color: '#fff',
              letterSpacing: 3,
              margin: 0,
            }}
          >
            THE LOG
          </h1>
          {streak > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                background: 'rgba(255,107,0,0.1)',
                border: '1px solid rgba(255,107,0,0.25)',
              }}
            >
              <span style={{ fontSize: 16 }}>🔥</span>
              <div>
                <div
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: 22,
                    color: '#FF6B00',
                    lineHeight: 1,
                    letterSpacing: 2,
                  }}
                >
                  {streak} DAY{streak !== 1 ? 'S' : ''}
                </div>
                <div
                  style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#444', letterSpacing: 1 }}
                >
                  STREAK
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input label */}
      <div
        style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: 10,
          color: '#333',
          letterSpacing: 3,
          marginBottom: 8,
        }}
      >
        WHAT DID YOU DO TODAY? BE SPECIFIC.
      </div>

      {/* Textarea */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={6}
        placeholder={
          'Voice warmup: 30 min, lip trills + sirens + chest voice to mixed.\n' +
          '50lb ruck: 4.2 miles in 68 min — felt strong, legs held.\n' +
          'Posted reel: 2.4K views, 200 shares — best performing yet.\n' +
          'Ran chorus choreo 20x, recorded video. Footwork still sloppy right side...'
        }
        style={{
          width: '100%',
          padding: '14px 16px',
          background: '#070707',
          border: '1px solid #181818',
          color: '#bbb',
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: 12,
          lineHeight: 1.75,
          resize: 'vertical',
          outline: 'none',
          boxSizing: 'border-box',
          marginBottom: 12,
        }}
      />

      {/* Buttons */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <button
          onClick={toggleVoice}
          style={{
            padding: '11px 18px',
            background: recording ? 'rgba(255,0,51,0.15)' : 'transparent',
            border: `1px solid ${recording ? '#FF0033' : '#1e1e1e'}`,
            color: recording ? '#FF0033' : '#383838',
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 11,
            letterSpacing: 1,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            animation: recording ? 'blink 1.2s infinite' : 'none',
            transition: 'all 0.15s',
          }}
        >
          {recording ? '⏹ STOP' : '🎙 VOICE'}
        </button>

        <button
          onClick={submit}
          disabled={analyzing || !text.trim()}
          style={{
            flex: 1,
            padding: '11px',
            background: analyzing ? '#0a0a0a' : 'linear-gradient(135deg, #FF0033, #7a0000)',
            border: `1px solid ${analyzing ? '#111' : '#FF0033'}`,
            color: analyzing ? '#333' : '#fff',
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 20,
            letterSpacing: 4,
            cursor: analyzing || !text.trim() ? 'not-allowed' : 'pointer',
            boxShadow: analyzing ? 'none' : '0 0 20px rgba(255,0,51,0.25)',
            transition: 'all 0.2s',
          }}
        >
          {analyzing ? 'ANALYZING...' : 'SUBMIT LOG →'}
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: '10px 14px',
            background: 'rgba(255,0,51,0.08)',
            border: '1px solid rgba(255,0,51,0.2)',
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 11,
            color: '#FF0033',
            marginBottom: 16,
            letterSpacing: 1,
          }}
        >
          {error}
        </div>
      )}

      {/* AI analysis */}
      {sections && (
        <div style={{ marginTop: 28 }}>
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 10,
              color: '#222',
              letterSpacing: 3,
              marginBottom: 16,
            }}
          >
            ◆ AI DEBRIEF ◆
          </div>
          {[
            { key: 'crushed', label: 'WHAT YOU CRUSHED', color: '#00FF88' },
            { key: 'fire', label: 'NEEDS MORE FIRE', color: '#FF6B00' },
            { key: 'priority', label: "TOMORROW'S PRIORITY SHIFT", color: '#00BFFF' },
          ].map(
            ({ key, label, color }) =>
              sections[key] && (
                <div
                  key={key}
                  style={{
                    marginBottom: 14,
                    padding: '15px 16px',
                    background: `${color}07`,
                    border: `1px solid ${color}1a`,
                    animation: 'slideUp 0.3s ease',
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: 13,
                      color,
                      letterSpacing: 3,
                      marginBottom: 8,
                    }}
                  >
                    {label}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Share Tech Mono', monospace",
                      fontSize: 12,
                      color: '#777',
                      lineHeight: 1.8,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {sections[key]}
                  </div>
                </div>
              ),
          )}
        </div>
      )}

      {/* Recent logs */}
      {logs.length > 1 && (
        <div style={{ marginTop: 32 }}>
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 10,
              color: '#1e1e1e',
              letterSpacing: 3,
              marginBottom: 12,
            }}
          >
            RECENT ENTRIES
          </div>
          {logs
            .slice(-5)
            .reverse()
            .filter((l) => l.date !== today)
            .map((l) => (
              <div
                key={l.date}
                style={{
                  padding: '9px 14px',
                  border: '1px solid #0e0e0e',
                  marginBottom: 5,
                  display: 'flex',
                  gap: 14,
                  alignItems: 'flex-start',
                }}
              >
                <div
                  style={{
                    fontFamily: "'Share Tech Mono', monospace",
                    fontSize: 9,
                    color: '#222',
                    flexShrink: 0,
                    marginTop: 1,
                    letterSpacing: 1,
                  }}
                >
                  {new Date(l.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div
                  style={{
                    fontFamily: "'Share Tech Mono', monospace",
                    fontSize: 11,
                    color: '#383838',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    flex: 1,
                  }}
                >
                  {l.text.substring(0, 90)}
                  {l.text.length > 90 ? '…' : ''}
                </div>
                {l.analysis && (
                  <div
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      background: '#00FF88',
                      flexShrink: 0,
                      marginTop: 3,
                    }}
                  />
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  PROGRESS DASHBOARD
// ═══════════════════════════════════════════════════════════

function Progress({ apiKey, logs }) {
  const [followers, setFollowers] = useLS('grind_followers', 200000)
  const [followerInput, setFollowerInput] = useState('')
  const [sfasDate, setSfasDate] = useLS('grind_sfas_date', '')
  const [sfasInput, setSfasInput] = useState(sfasDate)
  const [weeklySummary, setWeeklySummary] = useLS('grind_weekly_summary', '')
  const [weeklyDate, setWeeklyDate] = useLS('grind_weekly_date', '')
  const [generating, setGenerating] = useState(false)

  const GOAL = 1_000_000
  const START = 200_000
  const followerPct = Math.min(100, ((followers - START) / (GOAL - START)) * 100)

  const daysLeft = sfasDate
    ? Math.max(0, Math.ceil((new Date(sfasDate) - new Date()) / 86_400_000))
    : null

  // Pillar mentions in last 7 logs
  const week = logs.slice(-7)
  const balance = { VOICE: 0, STAGE: 0, GROWTH: 0, SFAS: 0 }
  week.forEach((l) => {
    const t = l.text.toLowerCase()
    if (/vocal|warm.?up|sing|voice|mix|chest|falsetto|breath|resonan/.test(t)) balance.VOICE++
    if (/stage|choreograph|perform|crowd|presence|improv|dance|blocking|set list/.test(t)) balance.STAGE++
    if (/post|content|reel|follower|brand|pitch|dm|engage|collab|story|tiktok|instagram/.test(t)) balance.GROWTH++
    if (/ruck|pt |push.up|pull.up|run|mile|sfas|land.?nav|mental|oper|selection|squat|htlh/.test(t)) balance.SFAS++
  })
  const bTotal = Object.values(balance).reduce((a, b) => a + b, 0) || 1
  const neglected = Object.entries(balance).filter(([, v]) => v === 0).map(([k]) => k)

  const generateWeekly = async () => {
    if (week.length === 0) return
    setGenerating(true)
    try {
      const logText = week.map((l) => `${l.date}: ${l.text}`).join('\n\n')
      const system = `You are THE GRIND AI. Give a direct, no-bullshit weekly debrief. The user is pursuing: elite stage performance (alt/pop-punk), vocal mastery, 200K→1M followers + music income, and SFAS selection.
Keep it under 280 words. Use these exact section headers: ## THE WEEK IN REVIEW, ## PATTERNS I SEE, ## NEXT WEEK'S FOCUS`
      const result = await callClaude(
        apiKey,
        [{ role: 'user', content: `Last 7 days of logs:\n\n${logText}\n\nGenerate my weekly debrief.` }],
        system,
        700,
      )
      setWeeklySummary(result)
      setWeeklyDate(todayKey())
    } catch {
      // silent
    } finally {
      setGenerating(false)
    }
  }

  const updateFollowers = () => {
    const n = parseInt(followerInput.replace(/[^0-9]/g, ''))
    if (!isNaN(n) && n > 0) { setFollowers(n); setFollowerInput('') }
  }

  const milestones = [
    { label: '400K', val: 400_000 },
    { label: '600K', val: 600_000 },
    { label: '800K', val: 800_000 },
    { label: '1M', val: 1_000_000 },
  ]

  const sectionStyle = (color) => ({
    padding: '22px',
    background: `${color}06`,
    border: `1px solid ${color}18`,
    marginBottom: 16,
  })

  const sectionTitle = (color, text) => (
    <div
      style={{
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: 13,
        color,
        letterSpacing: 4,
        marginBottom: 16,
      }}
    >
      {text}
    </div>
  )

  return (
    <div style={{ padding: '20px 20px 90px', maxWidth: 700, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 10,
            color: '#333',
            letterSpacing: 3,
            marginBottom: 4,
          }}
        >
          STATUS REPORT
        </div>
        <h1
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 42,
            color: '#fff',
            letterSpacing: 3,
            margin: 0,
          }}
        >
          PROGRESS
        </h1>
      </div>

      {/* ── Followers ── */}
      <div style={sectionStyle('#00BFFF')}>
        {sectionTitle('#00BFFF', '📡 FOLLOWER COUNT')}

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 4 }}>
          <span
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 52,
              color: '#fff',
              letterSpacing: 3,
              lineHeight: 1,
            }}
          >
            {followers.toLocaleString()}
          </span>
          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 11, color: '#333' }}>
            / 1,000,000
          </span>
        </div>

        {/* Bar */}
        <div style={{ marginBottom: 14 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 5,
            }}
          >
            <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#2a2a2a', letterSpacing: 1 }}>
              200K START
            </span>
            <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#00BFFF', letterSpacing: 1 }}>
              {followerPct.toFixed(1)}% TO 1M
            </span>
            <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, color: '#2a2a2a', letterSpacing: 1 }}>
              1M GOAL
            </span>
          </div>
          <div style={{ height: 6, background: '#0a0a0a', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${followerPct}%`,
                background: 'linear-gradient(90deg, #00BFFF, #0055AA)',
                transition: 'width 0.7s ease',
                boxShadow: '0 0 10px rgba(0,191,255,0.3)',
              }}
            />
          </div>
        </div>

        {/* Milestones */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          {milestones.map((m) => (
            <div
              key={m.label}
              style={{
                padding: '3px 12px',
                border: `1px solid ${followers >= m.val ? '#00BFFF' : '#111'}`,
                color: followers >= m.val ? '#00BFFF' : '#1e1e1e',
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: 9,
                letterSpacing: 1,
                background: followers >= m.val ? 'rgba(0,191,255,0.08)' : 'transparent',
                transition: 'all 0.3s',
              }}
            >
              {followers >= m.val ? '✓' : '○'} {m.label}
            </div>
          ))}
        </div>

        {/* Update */}
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="number"
            value={followerInput}
            onChange={(e) => setFollowerInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && updateFollowers()}
            placeholder="Update count..."
            style={{
              flex: 1,
              padding: '9px 12px',
              background: '#070707',
              border: '1px solid #141414',
              color: '#fff',
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 13,
              outline: 'none',
            }}
          />
          <button
            onClick={updateFollowers}
            style={{
              padding: '9px 20px',
              background: 'rgba(0,191,255,0.08)',
              border: '1px solid rgba(0,191,255,0.2)',
              color: '#00BFFF',
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 10,
              letterSpacing: 1,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            UPDATE
          </button>
        </div>
      </div>

      {/* ── SFAS Countdown ── */}
      <div style={sectionStyle('#00FF88')}>
        {sectionTitle('#00FF88', '🎯 SFAS COUNTDOWN')}

        {daysLeft !== null ? (
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 28, marginBottom: 12 }}>
              {[
                { n: Math.floor(daysLeft / 7), u: 'WKS' },
                { n: daysLeft % 7, u: 'DAYS' },
                { n: daysLeft, u: 'TOTAL DAYS' },
              ].map(({ n, u }) => (
                <div key={u}>
                  <div
                    style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: 46,
                      color: daysLeft < 60 ? '#FF0033' : daysLeft < 90 ? '#FF6B00' : '#fff',
                      letterSpacing: 2,
                      lineHeight: 1,
                    }}
                  >
                    {n}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Share Tech Mono', monospace",
                      fontSize: 9,
                      color: '#333',
                      letterSpacing: 2,
                    }}
                  >
                    {u}
                  </div>
                </div>
              ))}
            </div>

            {/* Time elapsed bar */}
            <div>
              <div
                style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: 9,
                  color: '#222',
                  letterSpacing: 2,
                  marginBottom: 4,
                }}
              >
                PREPARATION ELAPSED
              </div>
              <div style={{ height: 4, background: '#0a0a0a', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${Math.min(100, Math.max(0, 100 - (daysLeft / 365) * 100))}%`,
                    background: daysLeft < 60 ? '#FF0033' : daysLeft < 90 ? '#FF6B00' : '#00FF88',
                    transition: 'width 0.6s, background 0.6s',
                  }}
                />
              </div>
            </div>

            {daysLeft < 90 && (
              <div
                style={{
                  marginTop: 10,
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: 10,
                  color: '#FF0033',
                  letterSpacing: 1,
                  animation: 'blink 2s infinite',
                }}
              >
                ⚠ FINAL STRETCH — PEAK MODE REQUIRED
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 11,
              color: '#222',
              marginBottom: 16,
              letterSpacing: 1,
            }}
          >
            Set your SFAS target date to activate countdown.
          </div>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="date"
            value={sfasInput}
            onChange={(e) => setSfasInput(e.target.value)}
            style={{
              flex: 1,
              padding: '9px 12px',
              background: '#070707',
              border: '1px solid #141414',
              color: '#fff',
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 12,
              outline: 'none',
            }}
          />
          <button
            onClick={() => { setSfasDate(sfasInput) }}
            style={{
              padding: '9px 20px',
              background: 'rgba(0,255,136,0.07)',
              border: '1px solid rgba(0,255,136,0.2)',
              color: '#00FF88',
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 10,
              letterSpacing: 1,
              cursor: 'pointer',
            }}
          >
            SET DATE
          </button>
        </div>
      </div>

      {/* ── Pillar Balance ── */}
      <div style={{ padding: '22px', background: '#070707', border: '1px solid #111', marginBottom: 16 }}>
        <div
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 13,
            color: '#333',
            letterSpacing: 4,
            marginBottom: 16,
          }}
        >
          PILLAR BALANCE — LAST 7 DAYS
        </div>

        {week.length === 0 ? (
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 11,
              color: '#1e1e1e',
              letterSpacing: 1,
            }}
          >
            No logs yet. Start the daily log to track pillar balance.
          </div>
        ) : (
          <>
            {Object.entries(balance).map(([key, count]) => {
              const cfg = PILLAR[key]
              const pct = (count / bTotal) * 100
              return (
                <div key={key} style={{ marginBottom: 13 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 4,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Share Tech Mono', monospace",
                        fontSize: 10,
                        color: count === 0 ? '#2a2a2a' : cfg.color,
                        letterSpacing: 1,
                      }}
                    >
                      {cfg.icon} {cfg.label}
                    </span>
                    <span
                      style={{
                        fontFamily: "'Share Tech Mono', monospace",
                        fontSize: 9,
                        color: '#222',
                        letterSpacing: 1,
                      }}
                    >
                      {count} day{count !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div style={{ height: 3, background: '#0d0d0d', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: count === 0 ? '#1a1a1a' : cfg.color,
                        opacity: count === 0 ? 1 : 0.75,
                        transition: 'width 0.6s ease',
                      }}
                    />
                  </div>
                </div>
              )
            })}

            <div
              style={{
                marginTop: 12,
                padding: '9px 12px',
                background: '#0a0a0a',
                border: '1px solid #0e0e0e',
              }}
            >
              {neglected.length > 0 ? (
                <div
                  style={{
                    fontFamily: "'Share Tech Mono', monospace",
                    fontSize: 10,
                    color: '#FF6B00',
                    letterSpacing: 1,
                  }}
                >
                  ⚠ NEGLECTED THIS WEEK: {neglected.join(' · ')}
                </div>
              ) : (
                <div
                  style={{
                    fontFamily: "'Share Tech Mono', monospace",
                    fontSize: 10,
                    color: '#00FF88',
                    letterSpacing: 1,
                  }}
                >
                  ✓ ALL PILLARS ACTIVE THIS WEEK
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* ── Weekly AI Debrief ── */}
      <div style={{ padding: '22px', background: '#070707', border: '1px solid #111' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 13,
              color: '#333',
              letterSpacing: 4,
            }}
          >
            WEEKLY AI DEBRIEF
          </div>
          <button
            onClick={generateWeekly}
            disabled={generating || week.length === 0}
            style={{
              padding: '6px 16px',
              background: 'transparent',
              border: '1px solid #1a1a1a',
              color: generating ? '#1e1e1e' : '#383838',
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 9,
              letterSpacing: 1,
              cursor: generating || week.length === 0 ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {generating ? 'GENERATING...' : '↻ GENERATE'}
          </button>
        </div>

        {weeklySummary ? (
          <>
            {weeklyDate && (
              <div
                style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: 9,
                  color: '#1e1e1e',
                  letterSpacing: 1,
                  marginBottom: 12,
                }}
              >
                GENERATED {weeklyDate.toUpperCase()}
              </div>
            )}
            <div
              style={{
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: 12,
                color: '#5a5a5a',
                lineHeight: 1.8,
                whiteSpace: 'pre-wrap',
              }}
            >
              {weeklySummary}
            </div>
          </>
        ) : (
          <div
            style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 11,
              color: '#1a1a1a',
              letterSpacing: 1,
            }}
          >
            {week.length === 0
              ? 'Start logging daily to unlock weekly debriefs.'
              : 'Hit generate to get your weekly AI breakdown.'}
          </div>
        )}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  SETTINGS PANEL
// ═══════════════════════════════════════════════════════════

function Settings({ onReset, onClose }) {
  const [confirm, setConfirm] = useState(false)

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(0,0,0,0.92)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        backdropFilter: 'blur(6px)',
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#080808',
          border: '1px solid #1a1a1a',
          borderBottom: 'none',
          padding: '32px 28px',
          width: '100%',
          maxWidth: 480,
          animation: 'slideUp 0.25s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 22,
            color: '#fff',
            letterSpacing: 3,
            marginBottom: 20,
          }}
        >
          SETTINGS
        </div>
        <button
          onClick={() => {
            if (confirm) {
              onReset()
            } else {
              setConfirm(true)
              setTimeout(() => setConfirm(false), 3000)
            }
          }}
          style={{
            width: '100%',
            padding: '12px',
            background: confirm ? 'rgba(255,0,51,0.15)' : 'transparent',
            border: `1px solid ${confirm ? '#FF0033' : '#1e1e1e'}`,
            color: confirm ? '#FF0033' : '#444',
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 11,
            letterSpacing: 2,
            cursor: 'pointer',
            marginBottom: 10,
            transition: 'all 0.2s',
          }}
        >
          {confirm ? '⚠ CONFIRM: RESET API KEY' : 'RESET API KEY'}
        </button>
        <button
          onClick={onClose}
          style={{
            width: '100%',
            padding: '12px',
            background: 'transparent',
            border: '1px solid #111',
            color: '#2a2a2a',
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 11,
            letterSpacing: 2,
            cursor: 'pointer',
          }}
        >
          CLOSE
        </button>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════
//  ROOT APP
// ═══════════════════════════════════════════════════════════

export default function App() {
  const [apiKey, setApiKey] = useLS('grind_apikey', '')
  const [manifested, setManifested] = useState(false)
  const [screen, setScreen] = useState('dashboard')
  const [logs, setLogs] = useLS('grind_logs', [])
  const [showSettings, setShowSettings] = useState(false)

  if (!apiKey) {
    return <APIKeyModal onSave={setApiKey} />
  }

  if (!manifested) {
    return <ManifestationScreen onEnter={() => setManifested(true)} />
  }

  return (
    <div style={{ minHeight: '100vh', background: '#000', color: '#fff' }}>
      <Particles density={55} />

      {/* Top bar */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 52,
          background: 'rgba(3,3,3,0.96)',
          borderBottom: '1px solid #0e0e0e',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 20px',
          zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: 22,
              letterSpacing: 5,
              color: '#fff',
              lineHeight: 1,
            }}
          >
            THE <span style={{ color: '#FF0033' }}>GRIND</span>
          </div>
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: '#00FF88',
              boxShadow: '0 0 8px #00FF88',
              animation: 'blink 2.5s infinite',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => setManifested(false)}
            style={{
              padding: '5px 13px',
              background: 'transparent',
              border: '1px solid #141414',
              color: '#2a2a2a',
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 9,
              letterSpacing: 2,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#555'; e.currentTarget.style.borderColor = '#222' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#2a2a2a'; e.currentTarget.style.borderColor = '#141414' }}
          >
            ◈ MANIFEST
          </button>
          <button
            onClick={() => setShowSettings(true)}
            style={{
              padding: '5px 10px',
              background: 'transparent',
              border: '1px solid #141414',
              color: '#2a2a2a',
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 9,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = '#555'; e.currentTarget.style.borderColor = '#222' }}
            onMouseLeave={(e) => { e.currentTarget.style.color = '#2a2a2a'; e.currentTarget.style.borderColor = '#141414' }}
          >
            ⚙
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ paddingTop: 52, position: 'relative', zIndex: 1 }}>
        {screen === 'dashboard' && <Dashboard apiKey={apiKey} logs={logs} />}
        {screen === 'log' && <DailyLog apiKey={apiKey} logs={logs} setLogs={setLogs} />}
        {screen === 'progress' && <Progress apiKey={apiKey} logs={logs} />}
      </div>

      <NavBar screen={screen} setScreen={setScreen} />

      {showSettings && (
        <Settings
          onReset={() => {
            setApiKey('')
            setShowSettings(false)
          }}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}
