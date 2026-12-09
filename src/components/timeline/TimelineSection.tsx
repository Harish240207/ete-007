
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './TimelineSection.css'

const phases = [
  {
    number: '01',
    frame: 1,
    label: 'PHASE 01',
    title: 'REGISTRATIONS OPEN',
    description: 'Registrations and Round 1 submissions open.',
  },
  {
    number: '02',
    frame: 47,
    label: 'PHASE 02',
    title: 'ROUND 1 CONCLUDES',
    description: 'Conclusion of Round 1 submissions.',
  },
  {
    number: '03',
    frame: 77,
    label: 'PHASE 03',
    title: 'FINALISTS ANNOUNCED',
    description: 'Shortlisted finalists are announced.',
  },
  {
    number: '04',
    frame: 110,
    label: 'PHASE 04',
    title: 'THE HACKATHON BEGINS',
    description: 'Commencement of the 24-hour hackathon.',
  },
  {
    number: '05',
    frame: 140,
    label: 'PHASE 05',
    title: 'MISSION COMPLETE',
    description: 'The hackathon concludes, followed by the awards ceremony.',
  },
]

const INTRO_IMAGE = '/images/Timeline/start_frame.png'
const FRAME_INTERVAL = 45

function getFramePath(frame: number) {
  return `/images/Timeline/ezgif-frame-${String(frame).padStart(3, '0')}.png`
}

// Keep decoded images in memory for smoother playback.
const frameCache = new Map<
  number,
  { image: HTMLImageElement; promise: Promise<void> }
>()

function preloadFrame(frame: number): Promise<void> {
  const cached = frameCache.get(frame)

  if (cached) return cached.promise

  const image = new Image()

  const promise = new Promise<void>((resolve) => {
    const finish = async () => {
      try {
        if (image.decode) {
          await image.decode()
        }
      } catch {
        // Ignore decode errors and allow playback to continue.
      }

      resolve()
    }

    image.onload = () => void finish()
    image.onerror = () => resolve()
    image.src = getFramePath(frame)

    if (image.complete && image.naturalWidth > 0) {
      void finish()
    }
  })

  frameCache.set(frame, { image, promise })

  return promise
}

// Preload every frame between two phases before playback.
async function preloadRange(start: number, end: number) {
  const lower = Math.min(start, end)
  const upper = Math.max(start, end)

  const loadingTasks: Promise<void>[] = []

  for (let frame = lower; frame <= upper; frame++) {
    loadingTasks.push(preloadFrame(frame))
  }

  await Promise.all(loadingTasks)
}

export default function TimelineSection() {
  const [currentFrame, setCurrentFrame] = useState(1)
  const [activePhase, setActivePhase] = useState(-1)
  const [targetFrame, setTargetFrame] = useState(1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPreparing, setIsPreparing] = useState(false)
  const [direction, setDirection] = useState(1)

  const isIntro = activePhase === -1
  const currentPhase = phases[Math.max(0, activePhase)]
  const isBusy = isPlaying || isPreparing

  // Advance through the preloaded frames.
  useEffect(() => {
    if (!isPlaying) return

    const timer = window.setTimeout(() => {
      setCurrentFrame((current) => {
        const next = current + direction

        if (
          (direction > 0 && next >= targetFrame) ||
          (direction < 0 && next <= targetFrame)
        ) {
          setIsPlaying(false)
          return targetFrame
        }

        return next
      })
    }, FRAME_INTERVAL)

    return () => window.clearTimeout(timer)
  }, [currentFrame, targetFrame, direction, isPlaying])

  const playTransition = async (
    startFrame: number,
    endFrame: number,
    nextPhase: number,
    playbackDirection: number
  ) => {
    if (isBusy) return

    setIsPreparing(true)

    await preloadRange(startFrame, endFrame)

    setActivePhase(nextPhase)
    setDirection(playbackDirection)
    setTargetFrame(endFrame)
    setIsPreparing(false)
    setIsPlaying(true)
  }

  const goToNext = async () => {
    if (isBusy) return

    // Opening image → Phase 01.
    if (isIntro) {
      await preloadFrame(1)
      setActivePhase(0)
      setCurrentFrame(1)
      setTargetFrame(1)
      return
    }

    if (activePhase >= phases.length - 1) return

    const nextPhase = activePhase + 1
    const nextFrame = phases[nextPhase].frame

    await playTransition(
      currentFrame,
      nextFrame,
      nextPhase,
      1
    )
  }

  const goToPrevious = async () => {
    if (isBusy) return

    // Phase 01 → Opening image.
    if (activePhase === 0) {
      setIsPlaying(false)
      setActivePhase(-1)
      setCurrentFrame(1)
      setTargetFrame(1)
      return
    }

    if (isIntro) return

    const previousPhase = activePhase - 1
    const previousFrame = phases[previousPhase].frame

    await playTransition(
      currentFrame,
      previousFrame,
      previousPhase,
      -1
    )
  }

  return (
    <section className="timeline-section" id="timeline">
      <div className="timeline-slide">
        <img
          src={isIntro ? INTRO_IMAGE : getFramePath(currentFrame)}
          alt={
            isIntro
              ? 'ETE 7.0 classified timeline opening'
              : `Timeline ${currentPhase.label}`
          }
          className="timeline-background-image"
          draggable={false}
        />

        <div className="timeline-dark-overlay" />
      </div>

      <div className="timeline-top-bar">
        <span className="timeline-brand">EASE THE ERROR</span>
        <span className="timeline-classification">
          CLASSIFIED // TIMELINE
        </span>
      </div>

      <div className="timeline-bottom-content">
        <div className="timeline-slide-information">
          <span className="timeline-slide-label">
            {isIntro ? 'CLASSIFIED DOSSIER' : currentPhase.label}
          </span>

          <h2>
            {isIntro ? 'THE MISSION' : currentPhase.title}
          </h2>

          <p>
            {isIntro
              ? 'Five phases. One mission. Follow the trail.'
              : currentPhase.description}
          </p>
        </div>

        <div className="timeline-slide-counter">
          <span>
            {isIntro ? 'INTRO' : currentPhase.number}
          </span>
          <span className="timeline-counter-divider">/</span>
          <span>05</span>
        </div>
      </div>

      {!isIntro && (
        <button
          type="button"
          className="timeline-arrow timeline-arrow-left"
          onClick={goToPrevious}
          disabled={isBusy}
          aria-label="Previous timeline phase"
        >
          <ChevronLeft size={27} strokeWidth={1.5} />
        </button>
      )}

      {activePhase < phases.length - 1 && (
        <button
          type="button"
          className="timeline-arrow timeline-arrow-right"
          onClick={goToNext}
          disabled={isBusy}
          aria-label="Next timeline phase"
        >
          <ChevronRight size={27} strokeWidth={1.5} />
        </button>
      )}

      <div className="timeline-bottom-line">
        <span
          className="timeline-bottom-progress"
          style={{
            width: isIntro
              ? '0%'
              : `${(activePhase / (phases.length - 1)) * 100}%`,
          }}
        />
      </div>
    </section>
  )
}
