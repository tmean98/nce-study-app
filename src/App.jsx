import { useState, useEffect } from 'react'
import FlashcardView from './components/FlashcardView'
import QuizView from './components/QuizView'
import ExamView from './components/ExamView'
import MiniExamView from './components/MiniExamView'
import Leaderboard from './components/Leaderboard'
import LandingPage from './components/LandingPage'
import WelcomeModal from './components/WelcomeModal'
import { supabase } from './lib/supabase'
import { useMastery } from './lib/useMastery'
import { useMissedFlashcards } from './lib/useMissedFlashcards'
import { useAchievements, ACHIEVEMENTS } from './lib/useAchievements'
import { useStreaks } from './lib/useStreaks'
import AchievementToast from './components/AchievementToast'
import ExamCountdown from './components/ExamCountdown'
import AdminView from './components/AdminView'
import './App.css'

const ADMIN_USERNAMES = ['tommymeaney']

const EXAM_DOMAINS = [
  { chId: 'ch03', count: 24 },
  { chId: 'ch04', count: 22 },
  { chId: 'ch05', count: 52 },
  { chId: 'ch06', count: 14 },
  { chId: 'ch07', count: 22 },
  { chId: 'ch08', count: 26 },
  { chId: 'ch09', count: 16 },
  { chId: 'ch10', count: 24 },
]

const MC_CHAPTERS = [
  { id: 'mc01', name: 'MC Class 1', num: '1', title: 'Marriage Foundations & Statistics',         questions: 20 },
  { id: 'mc02', name: 'MC Class 2', num: '2', title: 'Cohabitation, Divorce & Compatibility',     questions: 20 },
  { id: 'mc03', name: 'MC Class 3', num: '3', title: 'Assessment Tools & Therapy Modalities',     questions: 20 },
  { id: 'mc04', name: 'MC Class 4', num: '4', title: 'Gottman I — 4 Horsemen & Friendship',       questions: 20 },
  { id: 'mc05', name: 'MC Class 5', num: '5', title: 'Gottman II — Communication & Conflict',     questions: 20 },
  { id: 'mc06', name: 'MC Class 6', num: '6', title: 'EFT & Attachment Theory',                   questions: 20 },
  { id: 'mc07', name: 'MC Class 7', num: '7', title: 'Abuse, DARVO, Infidelity & Sexual Disorders', questions: 20 },
  { id: 'mc08', name: 'MC Class 8', num: '8', title: 'Sexual Disorders & Discernment Counseling',   questions: 20 },
]

const CAF_CHAPTERS = [
  { id: 'caf01', name: 'CAF Ch 1', num: '1', title: 'Child & Adolescent Development',    questions: 11 },
  { id: 'caf02', name: 'CAF Ch 2', num: '2', title: 'Individual Counseling',             questions: 11 },
  { id: 'caf03', name: 'CAF Ch 3', num: '3', title: 'Creative Arts Interventions',       questions: 11 },
  { id: 'caf04', name: 'CAF Ch 4', num: '4', title: 'Play Therapy',                      questions: 11 },
  { id: 'caf05', name: 'CAF Ch 5', num: '5', title: 'Solution-Focused Brief Counseling', questions: 11 },
  { id: 'caf06', name: 'CAF Ch 6', num: '6', title: 'Reality Therapy / Choice Theory',   questions: 11 },
  { id: 'caf07', name: 'CAF Ch 7', num: '7', title: 'REBT with Children & Adolescents',  questions: 10 },
]

const CAF_FINAL_CHAPTERS = [
  { id: 'caf08', name: 'CAF Ch 8',  num: '8',  title: 'Exceptionalities',                       questions: 20 },
  { id: 'caf09', name: 'CAF Ch 9',  num: '9',  title: 'Diverse Backgrounds & Culture',           questions: 20 },
  { id: 'caf10', name: 'CAF Ch 10', num: '10', title: 'Trauma & Trauma-Informed Practice',       questions: 20 },
  { id: 'caf11', name: 'CAF Ch 11', num: '11', title: 'At-Risk Youth & Mandated Reporting',      questions: 20 },
  { id: 'caf12', name: 'CAF Ch 12', num: '12', title: 'Grief & Loss Counseling',                 questions: 20 },
  { id: 'caf13', name: 'CAF Ch 13', num: '13', title: 'Small Group Counseling',                  questions: 20 },
  { id: 'caf14', name: 'CAF Ch 14', num: '14', title: 'Working with Parents',                    questions: 20 },
  { id: 'caf15', name: 'CAF Ch 15', num: '15', title: 'Working with Families',                   questions: 20 },
]

const CHAPTERS = [
  { id: 'ch03', name: 'Ch 3',  num: '03', title: 'Human Growth & Development',       questions: 100 },
  { id: 'ch04', name: 'Ch 4',  num: '04', title: 'Social & Cultural Diversity',       questions: 100 },
  { id: 'ch05', name: 'Ch 5',  num: '05', title: 'Helping Relationships',             questions: 199 },
  { id: 'ch06', name: 'Ch 6',  num: '06', title: 'Group Work',                        questions: 100 },
  { id: 'ch07', name: 'Ch 7',  num: '07', title: 'Career Development',               questions: 100 },
  { id: 'ch08', name: 'Ch 8',  num: '08', title: 'Assessment & Testing',             questions: 100 },
  { id: 'ch09', name: 'Ch 9',  num: '09', title: 'Research & Program Evaluation',    questions: 100 },
  { id: 'ch10', name: 'Ch 10', num: '10', title: 'Professional Orientation & Ethics', questions: 100 },
  { id: 'ch11', name: 'Ch 11', num: '11', title: 'Family Therapy, Career & Research', questions: 100, supplementary: true },
  { id: 'ch12', name: 'Ch 12', num: '12', title: 'Neuro, CBT Waves, DBT, MI & ACT',  questions: 100, supplementary: true },
]

const ROGERS_QUOTES = [
  "You are unconditionally positively regarded.",
  "I hear you. I see you. You know the answer to question 47.",
  "Your worth is not determined by your scaled score.",
  "The therapeutic relationship you have with this app is genuine and empathic.",
  "You are the expert on your own studying experience.",
  "I trust that you have the inner resources to pass this exam.",
  "What I'm hearing is... you're going to crush it.",
  "Your feelings about the NCE are valid. All of them.",
  "Growth is not linear, but your score will be.",
  "You don't need my approval, but you have it unconditionally.",
  "It sounds like you're feeling anxious about tomorrow. That makes complete sense.",
  "I'm not going to tell you what to do. But maybe study ch. 5.",
  "You are a person of worth, dignity, and above-average test scores.",
  "The fact that you're here right now tells me everything I need to know about you.",
  "Congruence. Empathy. Unconditional positive regard. Also, know your theories.",
]

function getStressLevel() {
  const examTime = new Date('2026-09-19T09:00:00').getTime()
  const now = Date.now()
  const hoursLeft = (examTime - now) / (1000 * 60 * 60)
  if (hoursLeft <= 0) return { label: 'You Did It! Go Sleep.', emoji: '🎉', pct: 0, color: '#22c55e' }
  if (hoursLeft < 2)  return { label: 'You Should Be Asleep', emoji: '💀', pct: 100, color: '#ef4444' }
  if (hoursLeft < 6)  return { label: 'Full Carl Rogers Breakdown', emoji: '🫠', pct: 90, color: '#ef4444' }
  if (hoursLeft < 12) return { label: 'Existential Dread', emoji: '😱', pct: 75, color: '#f97316' }
  if (hoursLeft < 24) return { label: 'Getting Real', emoji: '😰', pct: 55, color: '#eab308' }
  if (hoursLeft < 48) return { label: 'Mild Concern', emoji: '🤔', pct: 30, color: '#D4A84F' }
  return { label: 'Totally Fine', emoji: '😌', pct: 10, color: '#22c55e' }
}

const MODULE_TAGLINES = [
  "Study smarter. Counsel better.",
  "Your clients deserve a counselor who did the readings.",
  "Midterms are temporary. Licensure is forever.",
  "One flashcard closer to that degree.",
  "You didn't come this far to only come this far.",
  "The NCE won't pass itself.",
  "Somewhere, Albert Ellis is disputing your excuse not to study.",
  "Pro tip: know the material before Room 205.",
  "Carl Rogers believes in you unconditionally. Now believe in yourself.",
  "What would your future clients want you to do right now?",
]

const QUOTES = [
  { text: "Excellence is the gradual result of always striving to do better.", author: "Pat Riley" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Preparation is the key to success.", author: "Alexander Graham Bell" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
]
const quote = QUOTES[Math.floor(Date.now() / 86400000) % QUOTES.length]

export default function App() {
  const [view, setView] = useState('modules')
  const [activeChapter, setActiveChapter] = useState(null)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(undefined) // undefined = still checking
  const [userStats, setUserStats] = useState(null)
  const [chapterScores, setChapterScores] = useState({})
  const [showWelcome, setShowWelcome] = useState(false)
  const [miniExamMeta, setMiniExamMeta] = useState(null)
  const [rogersIndex, setRogersIndex] = useState(() => Math.floor(Math.random() * ROGERS_QUOTES.length))
  const [taglineIndex, setTaglineIndex] = useState(() => Math.floor(Math.random() * MODULE_TAGLINES.length))
  const { mastered, masteredByChapter, markMastered } = useMastery(user?.id)
  const { missedByChapter, addMissed, removeMissed } = useMissedFlashcards(user?.id)
  const { earned: earnedAchievements, newlyEarned, dismissToast, check: checkAchievements } = useAchievements(user?.id)
  const { streak, recordActivity } = useStreaks(user?.id)

  useEffect(() => {
    if (!supabase) { setUser(null); return }
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (user && localStorage.getItem(`nce_onboarded_${user.id}`) !== 'dismissed') {
      setShowWelcome(true)
    }
  }, [user])

  useEffect(() => {
    // Always reset on user change so stale data from a previous session never bleeds through
    setUserStats(null)
    setChapterScores({})
    if (!supabase || !user) return
    async function fetchStats() {
      const { data: rows, error } = await supabase
        .from('quiz_scores')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error || !rows || rows.length === 0) return

      const totalAnswered = rows.reduce((sum, r) => sum + (r.total || 0), 0)
      const avgScore = Math.round(rows.reduce((sum, r) => sum + (r.percentage || 0), 0) / rows.length)

      // Best % per chapter
      const bestByChapter = {}
      rows.forEach(r => {
        const key = r.chapter_id
        if (!bestByChapter[key] || r.percentage > bestByChapter[key]) {
          bestByChapter[key] = r.percentage
        }
      })
      const allChapterIds = CHAPTERS.map(c => c.id)
      const overallPct = Math.round(
        allChapterIds.reduce((sum, id) => sum + (bestByChapter[id] || 0), 0) / allChapterIds.length
      )

      const scores = {}
      Object.entries(bestByChapter).forEach(([id, pct]) => {
        scores[id] = { bestPct: pct }
      })
      setChapterScores(scores)

      const mostRecent = rows[0]
      setUserStats({
        totalAnswered,
        avgScore,
        overallPct,
        recentChapterId: mostRecent.chapter_id,
        recentChapterName: mostRecent.chapter_name,
      })
    }
    fetchStats()
  }, [user])

  function shuffleOptions(q) {
    const correct = q.options[q.correct_index]
    const opts = [...q.options].sort(() => Math.random() - 0.5)
    return { ...q, options: opts, correct_index: opts.indexOf(correct) }
  }

  async function openView(ch, mode) {
    setLoading(true)
    const res = await fetch(`/${ch.id}_${mode}.json?v=3`, { cache: 'no-store' })
    const json = await res.json()
    setData(mode === 'flashcards' ? json : json.map(shuffleOptions))
    setActiveChapter(ch)
    setView(mode === 'flashcards' ? 'flashcards' : 'quiz')
    setLoading(false)
  }

  async function openMCExam() {
    setLoading(true)
    const allData = await Promise.all(
      MC_CHAPTERS.map(ch => fetch(`/${ch.id}_quiz.json?v=3`, { cache: 'no-store' }).then(r => r.json()))
    )
    const shuffled = allData.flat().map(shuffleOptions).sort(() => Math.random() - 0.5)
    setData(shuffled)
    setActiveChapter({ id: 'mc_exam', name: 'MC', title: 'Marriage & Couples Final Practice' })
    setView('caf_exam')
    setLoading(false)
  }

  async function openCAFExam() {
    setLoading(true)
    const allData = await Promise.all(
      CAF_CHAPTERS.map(ch => fetch(`/${ch.id}_quiz.json?v=3`, { cache: 'no-store' }).then(r => r.json()))
    )
    const shuffled = allData.flat().map(shuffleOptions).sort(() => Math.random() - 0.5)
    setData(shuffled)
    setActiveChapter({ id: 'caf_exam', name: 'CAF', title: 'Midterm Practice Exam' })
    setView('caf_exam')
    setLoading(false)
  }

  async function openCAFFinalExam() {
    setLoading(true)
    const allData = await Promise.all(
      CAF_FINAL_CHAPTERS.map(ch => fetch(`/${ch.id}_quiz.json?v=3`, { cache: 'no-store' }).then(r => r.json()))
    )
    const shuffled = allData.flat().map(shuffleOptions).sort(() => Math.random() - 0.5)
    setData(shuffled)
    setActiveChapter({ id: 'caf_final_exam', name: 'CAF', title: 'Final Exam Practice' })
    setView('caf_exam')
    setLoading(false)
  }

  async function openExam() {
    setLoading(true)
    const allData = await Promise.all(
      EXAM_DOMAINS.map(({ chId }) => fetch(`/${chId}_quiz.json?v=3`, { cache: 'no-store' }).then(r => r.json()))
    )
    const pool = []
    allData.forEach((questions, i) => {
      const { count } = EXAM_DOMAINS[i]
      const shuffled = [...questions].map(shuffleOptions).sort(() => Math.random() - 0.5)
      pool.push(...shuffled.slice(0, Math.min(count, shuffled.length)))
    })
    const shuffled = pool.sort(() => Math.random() - 0.5)
    // Randomly designate 40 questions as unscored field test questions, just like the real NCE
    const fieldTestIndices = new Set()
    while (fieldTestIndices.size < Math.min(40, shuffled.length)) {
      fieldTestIndices.add(Math.floor(Math.random() * shuffled.length))
    }
    setData(shuffled.map((q, i) => ({ ...q, isFieldTest: fieldTestIndices.has(i) })))
    setView('exam')
    setLoading(false)
  }

  const CONTEXT_QUESTION_IDS = new Set([
    'ch05_q_273','ch05_q_274',
    'ch09_q_710','ch09_q_711','ch09_q_713','ch09_q_714','ch09_q_724','ch09_q_728','ch09_q_729','ch09_q_765',
    'ch11_q_943','ch12_q_1050','ch12_q_1092',
  ])

  async function openContextTest() {
    setLoading(true)
    const files = ['ch05', 'ch09', 'ch11', 'ch12']
    const allData = await Promise.all(files.map(id => fetch(`/${id}_quiz.json?v=3`, { cache: 'no-store' }).then(r => r.json())))
    const questions = allData.flat().filter(q => CONTEXT_QUESTION_IDS.has(q.id)).map(shuffleOptions)
    setData(questions)
    setActiveChapter({ id: 'admin_context_test', name: 'Admin', title: 'Context Questions Test' })
    setView('quiz')
    setLoading(false)
  }

  async function openMiniExam() {
    setLoading(true)
    const allData = await Promise.all(
      CHAPTERS.map(ch => fetch(`/${ch.id}_quiz.json?v=3`, { cache: 'no-store' }).then(r => r.json()))
    )
    const allQuestions = allData.flat()
    const totalCount = allQuestions.length

    const seenKey = `nce_mini_exam_seen_${user.id}`
    let seenIds
    try {
      seenIds = new Set(JSON.parse(localStorage.getItem(seenKey) || '[]'))
    } catch {
      seenIds = new Set()
    }

    let unseen = allQuestions.filter(q => !seenIds.has(q.id))
    let wasReset = false
    if (unseen.length < 20) {
      seenIds = new Set()
      localStorage.setItem(seenKey, '[]')
      unseen = allQuestions
      wasReset = true
    }

    const shuffled = [...unseen].sort(() => Math.random() - 0.5)
    const selected = shuffled.slice(0, 20).map(shuffleOptions)

    selected.forEach(q => seenIds.add(q.id))
    localStorage.setItem(seenKey, JSON.stringify([...seenIds]))

    setMiniExamMeta({ seenCount: seenIds.size, totalCount, wasReset })
    setData(selected)
    setView('mini_exam')
    setLoading(false)
  }

  function goHome() { setView('modules'); setData(null); setActiveChapter(null); setMiniExamMeta(null) }

  const isAdmin = ADMIN_USERNAMES.includes(user?.user_metadata?.display_name?.toLowerCase())

  const chapterLabel = activeChapter ? `${activeChapter.name}: ${activeChapter.title}` : ''

  // Still checking auth — render nothing to avoid flash
  if (user === undefined) return null

  // Not logged in — show landing page
  if (!user) {
    return (
      <div className="app">
        <LandingPage />
      </div>
    )
  }

  const displayName = user.user_metadata?.display_name || user.email.split('@')[0]
  const recentChapter = userStats
    ? CHAPTERS.find(c => c.id === userStats.recentChapterId)
    : null
  const recentChapterScore = recentChapter && chapterScores[recentChapter.id]
    ? chapterScores[recentChapter.id].bestPct
    : null
  const totalQuestions = CHAPTERS.reduce((sum, c) => sum + c.questions, 0)
  const totalMastered = Object.values(masteredByChapter).reduce((sum, n) => sum + n, 0)
  const overallMasteryPct = Math.round((totalMastered / totalQuestions) * 100)

  return (
    <div className="app">
      {newlyEarned.length > 0 && <AchievementToast achievement={newlyEarned[0]} onDismiss={dismissToast} />}
      {showWelcome && (
        <WelcomeModal
          onClose={() => setShowWelcome(false)}
          onDontShowAgain={() => { localStorage.setItem(`nce_onboarded_${user.id}`, 'dismissed'); setShowWelcome(false) }}
        />
      )}
      <Header user={user} onSignOut={() => supabase?.auth.signOut()} onHelp={() => setShowWelcome(true)} onLeaderboard={() => setView('leaderboard')} onAdmin={isAdmin ? () => setView('admin') : null} onHome={goHome} />

      {view === 'flashcards' && data && (
        <FlashcardView cards={data} chapterName={chapterLabel} onBack={goHome} userId={user?.id} />
      )}
      {view === 'quiz' && data && (
        <QuizView questions={data} chapterName={chapterLabel} chapterId={activeChapter.id} onBack={goHome} user={user} mastery={mastered} markMastered={markMastered} addMissed={addMissed} removeMissed={removeMissed} missedIds={new Set((missedByChapter[activeChapter.id] || []).map(c => c.id))} masteredByChapter={masteredByChapter} checkAchievements={checkAchievements} recordActivity={recordActivity} />
      )}
      {view === 'exam' && data && (
        <ExamView questions={data} onBack={goHome} user={user} isAdmin={isAdmin} addMissed={addMissed} />
      )}
      {view === 'caf_exam' && data && (
        <ExamView questions={data} onBack={goHome} user={user} isAdmin={isAdmin} addMissed={addMissed} duration={90 * 60} nceMode={false} examTitle="CAF Midterm Practice Exam" />
      )}
      {view === 'mini_exam' && data && miniExamMeta && (
        <MiniExamView
          questions={data}
          onBack={goHome}
          seenCount={miniExamMeta.seenCount}
          totalCount={miniExamMeta.totalCount}
          wasReset={miniExamMeta.wasReset}
          addMissed={addMissed}
        />
      )}
      {view === 'leaderboard' && (
        <Leaderboard onBack={goHome} user={user} />
      )}
      {view === 'admin' && isAdmin && (
        <AdminView onBack={goHome} />
      )}

      {view === 'modules' && (
        <main style={{
          minHeight: '100vh',
          padding: '3rem 1.5rem',
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}>
          <div style={{ maxWidth: '900px', margin: '0 auto' }}>

            {/* Hero row: text left, eagle right */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '2rem', marginBottom: '2.5rem' }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '0.7rem', letterSpacing: '0.14em', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>WELCOME BACK, {displayName.toUpperCase()}</p>
                <h1 style={{ fontSize: '2.4rem', fontWeight: 700, lineHeight: 1.1, marginBottom: '1rem' }}>Your Study Modules</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontStyle: 'italic' }}>"{MODULE_TAGLINES[taglineIndex]}"</p>
                  <button onClick={() => setTaglineIndex(i => (i + 1) % MODULE_TAGLINES.length)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.75rem', padding: '2px 6px', opacity: 0.6 }} title="Another one">↻</button>
                </div>
              </div>
              <img
                src="/eagle-study-buddy.png"
                alt="Eagle study buddy"
                style={{ width: '200px', flexShrink: 0, filter: 'drop-shadow(0 4px 24px rgba(212,168,79,0.25))' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
              {[
                {
                  tag: 'EXAM PREP',
                  title: 'NCE Qualifying Exam',
                  desc: '8 CACREP domains · 200 practice questions · 4-hour timed exam',
                  action: () => setView('home'),
                  accentColor: '#D4A84F',
                  glowColor: 'rgba(212,168,79,0.18)',
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                      <rect x="4" y="6" width="24" height="20" rx="3" stroke="#D4A84F" strokeWidth="1.6" fill="none"/>
                      <path d="M10 13h12M10 17h8M10 21h5" stroke="#D4A84F" strokeWidth="1.4" strokeLinecap="round"/>
                      <path d="M16 2l2.5 3.5H13.5L16 2Z" fill="#D4A84F"/>
                    </svg>
                  ),
                },
                {
                  tag: 'COUN 6103 · MIDTERM OCT 8',
                  title: 'Child, Adolescent & Family',
                  desc: 'Ch. 1–7 · Vernon & Schimmel · 76 questions · 90-min exam',
                  action: () => setView('caf'),
                  accentColor: '#5eadd4',
                  glowColor: 'rgba(94,173,212,0.18)',
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                      <circle cx="16" cy="9" r="4" stroke="#5eadd4" strokeWidth="1.6" fill="none"/>
                      <circle cx="7" cy="13" r="3" stroke="#5eadd4" strokeWidth="1.4" fill="none"/>
                      <circle cx="25" cy="13" r="3" stroke="#5eadd4" strokeWidth="1.4" fill="none"/>
                      <path d="M10 26c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="#5eadd4" strokeWidth="1.6" strokeLinecap="round" fill="none"/>
                      <path d="M4 28c0-2.2 1.3-4 3-4.5M28 28c0-2.2-1.3-4-3-4.5" stroke="#5eadd4" strokeWidth="1.3" strokeLinecap="round" fill="none"/>
                    </svg>
                  ),
                },
                {
                  tag: 'COUN 5053 · MARRIAGE & COUPLES',
                  title: 'Marriage & Couples Therapy',
                  desc: '7 classes · Gottman, EFT, Infidelity, Abuse · 140 questions',
                  action: () => setView('mc'),
                  accentColor: '#d47fa8',
                  glowColor: 'rgba(212,127,168,0.18)',
                  icon: (
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                      <circle cx="10" cy="13" r="4" stroke="#d47fa8" strokeWidth="1.6" fill="none"/>
                      <circle cx="22" cy="13" r="4" stroke="#d47fa8" strokeWidth="1.6" fill="none"/>
                      <path d="M4 28c0-3.3 2.7-6 6-6h12c3.3 0 6 2.7 6 6" stroke="#d47fa8" strokeWidth="1.6" strokeLinecap="round" fill="none"/>
                      <path d="M16 7 C16 7 13 4 10.5 5.5 C8 7 8 10 10 11.5 C12 13 16 15 16 15 C16 15 20 13 22 11.5 C24 10 24 7 21.5 5.5 C19 4 16 7 16 7Z" stroke="#d47fa8" strokeWidth="1.3" fill="none"/>
                    </svg>
                  ),
                },
              ].map(mod => (
                <div
                  key={mod.title}
                  onClick={mod.action}
                  style={{
                    background: 'var(--card-bg, #0f1829)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderTop: `3px solid ${mod.accentColor}`,
                    borderRadius: '16px',
                    padding: '2rem',
                    cursor: 'pointer',
                    transition: 'box-shadow 0.2s, transform 0.15s',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.6rem',
                    boxShadow: `0 0 0 0 ${mod.glowColor}`,
                  }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 8px 32px ${mod.glowColor}`; e.currentTarget.style.transform = 'translateY(-3px)' }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 0 0 transparent'; e.currentTarget.style.transform = 'translateY(0)' }}
                >
                  <div style={{ marginBottom: '0.4rem' }}>{mod.icon}</div>
                  <p style={{ fontSize: '0.65rem', letterSpacing: '0.12em', color: mod.accentColor, fontWeight: 600 }}>{mod.tag}</p>
                  <p style={{ fontWeight: 700, fontSize: '1.15rem', lineHeight: 1.3 }}>{mod.title}</p>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5, flexGrow: 1 }}>{mod.desc}</p>
                  <div style={{ marginTop: '1rem' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: mod.accentColor }}>Open Module →</span>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </main>
      )}

      {view === 'caf' && (
        <main className="home">
          <div style={{ maxWidth: '960px', margin: '0 auto', padding: '2rem 1.5rem' }}>
            <button className="ch-btn ch-btn-ghost" style={{ marginBottom: '1.5rem' }} onClick={goHome}>← All Modules</button>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.5rem' }}>
              <div>
                <p style={{ fontSize: '0.7rem', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>COUN 6103 · MIDTERM OCT 8 · ROOM 205 · 90 MIN</p>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Child, Adolescent &amp; Family Counseling</h2>
              </div>
              <button className="exam-hero-cta" style={{ fontSize: '0.78rem', padding: '10px 20px' }} onClick={openCAFExam} disabled={loading}>
                {loading ? 'LOADING…' : '75-Q Midterm Practice Exam →'}
              </button>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>Vernon &amp; Schimmel — Chapters 1–7</p>
            <div className="chapter-grid">
              {CAF_CHAPTERS.map(ch => {
                const chMastered = masteredByChapter[ch.id] || 0
                const chTotal = ch.questions
                const chPct = Math.round((chMastered / chTotal) * 100)
                const complete = chMastered === chTotal
                const started = chMastered > 0
                return (
                  <div key={ch.id} className={`chapter-card${complete ? ' chapter-card-complete' : ''}`}>
                    <div className="chapter-card-inner">
                      <div className="chapter-card-numeral">{ch.num}</div>
                      <div className="chapter-card-body">
                        <p className="chapter-card-title">{ch.title}</p>
                        <p className="chapter-card-meta">{ch.questions} QUESTIONS</p>
                        {started && (
                          <div className="chapter-card-bar-wrap">
                            <div className="chapter-card-bar" style={{ width: `${chPct}%`, background: complete ? '#22c55e' : undefined }} />
                          </div>
                        )}
                        <div className="chapter-card-footer">
                          <span className="chapter-card-score">
                            {complete ? '✓ Complete' : started ? `${chMastered} / ${chTotal} mastered` : 'Not started'}
                          </span>
                          <div className="chapter-card-actions">
                            <button className="ch-btn ch-btn-primary" onClick={() => openView(ch, 'quiz')}>
                              {started ? 'Continue →' : 'Study →'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* ── Final Exam Section ── */}
            <div style={{ marginTop: '3rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.5rem' }}>
                <div>
                  <p style={{ fontSize: '0.7rem', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>COUN 6103 · FINAL EXAM DEC 3 · 90 MIN</p>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Final Exam — Chapters 8–15</h2>
                </div>
                <button className="exam-hero-cta" style={{ fontSize: '0.78rem', padding: '10px 20px' }} onClick={openCAFFinalExam} disabled={loading}>
                  {loading ? 'LOADING…' : '160-Q Final Practice Exam →'}
                </button>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>Vernon &amp; Schimmel — Chapters 8–15</p>
              <div className="chapter-grid">
                {CAF_FINAL_CHAPTERS.map(ch => {
                  const chMastered = masteredByChapter[ch.id] || 0
                  const chTotal = ch.questions
                  const chPct = Math.round((chMastered / chTotal) * 100)
                  const complete = chMastered === chTotal
                  const started = chMastered > 0
                  return (
                    <div key={ch.id} className={`chapter-card${complete ? ' chapter-card-complete' : ''}`}>
                      <div className="chapter-card-inner">
                        <div className="chapter-card-numeral">{ch.num}</div>
                        <div className="chapter-card-body">
                          <p className="chapter-card-title">{ch.title}</p>
                          <p className="chapter-card-meta">{ch.questions} QUESTIONS</p>
                          {started && (
                            <div className="chapter-card-bar-wrap">
                              <div className="chapter-card-bar" style={{ width: `${chPct}%`, background: complete ? '#22c55e' : undefined }} />
                            </div>
                          )}
                          <div className="chapter-card-footer">
                            <span className="chapter-card-score">
                              {complete ? '✓ Complete' : started ? `${chMastered} / ${chTotal} mastered` : 'Not started'}
                            </span>
                            <div className="chapter-card-actions">
                              <button className="ch-btn ch-btn-primary" onClick={() => openView(ch, 'quiz')}>
                                {started ? 'Continue →' : 'Study →'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

          </div>
        </main>
      )}

      {view === 'mc' && (
        <main className="home">
          <div style={{ maxWidth: '960px', margin: '0 auto', padding: '2rem 1.5rem' }}>
            <button className="ch-btn ch-btn-ghost" style={{ marginBottom: '1.5rem' }} onClick={goHome}>← All Modules</button>

            {/* ── MC Exam Hero ── */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.5rem' }}>
              <div>
                <p style={{ fontSize: '0.7rem', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>COUN 5053 · MARRIAGE & COUPLES THERAPY</p>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Marriage & Couples Therapy</h2>
              </div>
              <button className="exam-hero-cta" style={{ fontSize: '0.78rem', padding: '10px 20px', background: 'linear-gradient(135deg,#d47fa8,#a8558a)' }} onClick={openMCExam} disabled={loading}>
                {loading ? 'LOADING…' : '140-Q Full Practice Exam →'}
              </button>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>Nikki Johnson, PsyD · Classes 1–8 · Gottman, EFT, Infidelity, Abuse, Sexual Disorders & Discernment</p>

            <div className="chapter-grid">
              {MC_CHAPTERS.map(ch => {
                const chMastered = masteredByChapter[ch.id] || 0
                const chTotal = ch.questions
                const pct = Math.round((chMastered / chTotal) * 100)
                return (
                  <div key={ch.id} className="chapter-card">
                    <div className="chapter-card-inner">
                      <div className="chapter-card-numeral" style={{ color: '#d47fa8' }}>{ch.num}</div>
                      <div className="chapter-card-title">{ch.title}</div>
                      <div className="chapter-card-meta">{ch.questions} questions</div>
                      <div className="chapter-card-bar-track">
                        <div className="chapter-card-bar-fill" style={{ width: `${pct}%`, background: '#d47fa8' }} />
                      </div>
                      <div className="chapter-card-bar-label">{pct}% mastered</div>
                      <div className="chapter-card-actions">
                        <button className="ch-btn ch-btn-primary" style={{ background: '#d47fa8', borderColor: '#d47fa8' }}
                          onClick={() => openView(ch, 'quiz')}>
                          {chMastered > 0 ? 'Continue' : 'Study'}
                        </button>
                        <button className="ch-btn ch-btn-ghost"
                          onClick={() => openView(ch, 'flashcards')}>
                          Cards
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </main>
      )}

      {view === 'home' && (
      <main className="home">
        <div style={{ padding: '0.75rem 1.5rem 0' }}>
          <button className="ch-btn ch-btn-ghost" onClick={goHome}>← All Modules</button>
        </div>
        <div className="home-layout">

          {/* ── Sidebar ── */}
          <aside className="home-sidebar">

            {/* Greeting */}
            <div>
              <p className="greeting-eyebrow">WELCOME BACK,</p>
              <p className="greeting-name">{displayName}</p>
            </div>

            {/* Mascot */}
            <div className="sidebar-mascot">
              <img src="/eagle-mascot.png" alt="NCE Study mascot" className="sidebar-mascot-img" />
              <p className="mascot-tagline">"Ready to study?"</p>
            </div>

            {/* Today's Target */}
            {(() => {
              const target = CHAPTERS.find(c => {
                const m = masteredByChapter[c.id] || 0
                return m > 0 && m < c.questions
              }) || CHAPTERS[0]
              const m = masteredByChapter[target.id] || 0
              const pct = Math.round((m / target.questions) * 100)
              return (
                <div className="sidebar-section">
                  <p className="sidebar-label">TODAY'S TARGET</p>
                  <div className="target-card">
                    <p className="target-card-chapter">Ch. {target.num} · 20 Questions</p>
                    <div className="target-bar-wrap">
                      <div className="target-bar" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="target-card-footer">
                      <span className="target-pct">{m} / {target.questions} mastered</span>
                      <button className="ch-btn ch-btn-primary" onClick={() => openView(target, 'quiz')}>Keep going →</button>
                    </div>
                  </div>
                </div>
              )
            })()}

            {/* Progress Stats */}
            <div className="sidebar-section">
              <p className="sidebar-label">YOUR PROGRESS</p>
              <div className="progress-stats-grid">
                <div className="pstat">
                  <span className="pstat-num">{totalMastered > 0 ? `${overallMasteryPct}%` : '—'}</span>
                  <span className="pstat-label">Mastery</span>
                </div>
                <div className="pstat">
                  <span className="pstat-num">{totalMastered > 0 ? totalMastered : '—'}</span>
                  <span className="pstat-label">Questions Mastered</span>
                </div>
                <div className="pstat">
                  <span className="pstat-num">{userStats ? `${userStats.avgScore}%` : '—'}</span>
                  <span className="pstat-label">Average Score</span>
                </div>
                <div className="pstat">
                  <span className="pstat-num">{streak > 0 ? `${streak}🔥` : '—'}</span>
                  <span className="pstat-label">Day Streak</span>
                </div>
              </div>
            </div>

            {/* Stress-o-meter */}
            {(() => {
              const stress = getStressLevel()
              return (
                <div className="sidebar-section">
                  <p className="sidebar-label">STRESS-O-METER</p>
                  <div className="stress-meter">
                    <div className="stress-meter-top">
                      <span className="stress-emoji">{stress.emoji}</span>
                      <span className="stress-label">{stress.label}</span>
                    </div>
                    <div className="stress-bar-wrap">
                      <div className="stress-bar-fill" style={{ width: `${stress.pct}%`, background: stress.color }} />
                    </div>
                  </div>
                </div>
              )
            })()}

            {/* Continue Studying */}
            {userStats && recentChapter && (
              <div className="sidebar-section">
                <p className="sidebar-label">CONTINUE STUDYING</p>
                <div className="continue-card">
                  <p className="continue-card-title">Ch {recentChapter.num}: {recentChapter.title}</p>
                  <div className="continue-bar-wrap">
                    <div className="continue-bar" style={{ width: `${recentChapterScore || 0}%` }} />
                  </div>
                  <div className="continue-card-footer">
                    <span className="continue-pct">{recentChapterScore != null ? `${recentChapterScore}%` : '—'}</span>
                    <button className="ch-btn ch-btn-primary" onClick={() => openView(recentChapter, 'quiz')}>
                      Continue →
                    </button>
                  </div>
                </div>
              </div>
            )}

          </aside>

          {/* ── Main Content ── */}
          <div className="home-main">

            <ExamCountdown variant="dashboard" />

            {/* Exam Hero */}
            <div className="exam-hero">
              <div className="exam-hero-stamp">NCE<br/>PRACTICE<br/>EXAM</div>
              <span className="exam-hero-eyebrow">📋 Full-Length Practice Exam</span>
              <h2 className="exam-hero-title">NCE<br/>QUALIFYING EXAM</h2>
              <div className="exam-hero-specs">
                <div className="exam-spec">
                  <span className="exam-spec-icon">📋</span>
                  <span className="exam-spec-num">200</span>
                  <span className="exam-spec-label">Questions</span>
                </div>
                <div className="exam-spec-divider" />
                <div className="exam-spec">
                  <span className="exam-spec-icon">🕐</span>
                  <span className="exam-spec-num">4</span>
                  <span className="exam-spec-label">Hours</span>
                </div>
              </div>
              <p className="exam-hero-desc">Simulate the real thing. See where you stand.</p>
              <div className="exam-hero-actions">
                <button className="exam-hero-cta" onClick={openExam} disabled={loading}>
                  {loading ? 'LOADING…' : 'BEGIN EXAM →'}
                </button>
                {isAdmin && (
                  <button className="btn btn-ghost btn-sm admin-context-test-btn" onClick={openContextTest} disabled={loading} title="Admin: preview all 13 context questions">
                    🔬 Context Test
                  </button>
                )}
                <div className="mini-exam-inline">
                  <button className="mini-exam-inline-btn" onClick={openMiniExam} disabled={loading}>
                    ⚡ MINI EXAM
                  </button>
                  {(() => {
                    let miniSeenCount = 0
                    try { miniSeenCount = JSON.parse(localStorage.getItem(`nce_mini_exam_seen_${user.id}`) || '[]').length } catch {}
                    return (
                      <span className="mini-exam-inline-progress">{miniSeenCount} / {totalQuestions} seen</span>
                    )
                  })()}
                  <p className="mini-exam-inline-caption">Don't have time for the full exam?</p>
                </div>
              </div>
            </div>

            {/* What Would Rogers Say */}
            <div className="rogers-widget">
              <img src="/rogers.png" alt="Carl Rogers" className="rogers-img" />
              <div className="rogers-content">
                <span className="rogers-eyebrow">🛋️ What Would Rogers Say?</span>
                <p className="rogers-quote">"{ROGERS_QUOTES[rogersIndex]}"</p>
                <p className="rogers-attribution">— Carl Rogers (probably)</p>
                <button className="rogers-btn" onClick={() => setRogersIndex(i => (i + 1) % ROGERS_QUOTES.length)}>
                  Another dose of UPR →
                </button>
              </div>
            </div>

            {/* Chapter Grid */}
            <div>
              <div className="chapter-grid-header">
                <span className="chapter-grid-label">STUDY BY CHAPTER</span>
              </div>
              <div className="chapter-grid">
                {CHAPTERS.map(ch => {
                  const chMastered = masteredByChapter[ch.id] || 0
                  const chTotal = ch.questions
                  const chPct = Math.round((chMastered / chTotal) * 100)
                  const complete = chMastered === chTotal
                  const started = chMastered > 0
                  return (
                    <div key={ch.id} className={`chapter-card${complete ? ' chapter-card-complete' : ''}`}>
                      <div className="chapter-card-inner">
                        <div className="chapter-card-numeral">{ch.num}</div>
                        <div className="chapter-card-body">
                          <p className="chapter-card-title">{ch.title}</p>
                          {ch.supplementary && (
                            <span className="chapter-card-supp-badge" title="Not part of the 8 CACREP NCE exam domains">SUPPLEMENTARY</span>
                          )}
                          <p className="chapter-card-meta">{ch.questions} QUESTIONS · 50 FLASHCARDS</p>
                          {started && (
                            <div className="chapter-card-bar-wrap">
                              <div className="chapter-card-bar" style={{ width: `${chPct}%`, background: complete ? '#22c55e' : undefined }} />
                            </div>
                          )}
                          <div className="chapter-card-footer">
                            <span className="chapter-card-score">
                              {complete ? '✓ Complete' : started ? `${chMastered} / ${chTotal} mastered` : 'Not started'}
                            </span>
                            <div className="chapter-card-actions">
                              <button className="ch-btn ch-btn-ghost" onClick={() => openView(ch, 'flashcards')}>Flashcards</button>
                              <button className="ch-btn ch-btn-primary" onClick={() => openView(ch, 'quiz')}>
                                {started ? 'Continue →' : 'Start Quiz →'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Achievements */}
            <div>
              <div className="chapter-grid-header">
                <span className="chapter-grid-label">ACHIEVEMENTS</span>
                <span className="achievements-earned-count">{earnedAchievements.size} / {ACHIEVEMENTS.length} earned</span>
              </div>
              <div className="achievements-grid">
                {ACHIEVEMENTS.map(a => {
                  const isEarned = earnedAchievements.has(a.id)
                  return (
                    <div key={a.id} className={`achievement-badge${isEarned ? ' earned' : ''}`}>
                      <span className="achievement-badge-icon">{a.icon}</span>
                      <span className="achievement-badge-title">{a.title}</span>
                      <span className="achievement-badge-desc">{a.desc}</span>
                    </div>
                  )
                })}
              </div>
            </div>

          </div>
        </div>
      </main>
      )}
    </div>
  )
}

function Header({ user, onSignOut, onHelp, onLeaderboard, onAdmin, onHome }) {
  return (
    <header className="header">
      <div className="header-brand" onClick={onHome} style={{ cursor: 'pointer' }}>
        <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
          <path d="M10 1L2 4.5V10.5C2 15.1 5.4 19.4 10 21C14.6 19.4 18 15.1 18 10.5V4.5L10 1Z" stroke="#D4A84F" strokeWidth="1.5" fill="none"/>
          <path d="M7 11L9 13L13 9" stroke="#D4A84F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span className="header-mark">CMHC 25 STUDY</span>
      </div>
      <div className="header-right">
        <span className="header-user">{user.user_metadata?.display_name || user.email.split('@')[0]}</span>
        <button className="btn-help" onClick={onHelp} title="Platform guide">?</button>
        <a className="btn btn-ghost btn-sm" href="mailto:thomas.meaney16@northwestu.edu" title="Contact Tommy">Contact</a>
        <button className="btn btn-ghost btn-sm" onClick={onLeaderboard}>Leaderboard</button>
        {onAdmin && <button className="btn btn-ghost btn-sm admin-nav-btn" onClick={onAdmin}>Admin</button>}
        <button className="btn btn-ghost btn-sm" onClick={onSignOut}>Sign Out</button>
      </div>
    </header>
  )
}
