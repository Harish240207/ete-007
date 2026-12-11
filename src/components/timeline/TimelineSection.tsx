
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './TimelineSection.css'

const desktopPhases = [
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
    description:
      'The hackathon concludes, followed by the awards ceremony.',
  },
]

const mobilePhases = [
  {
    number: '01',
    frame: 60,
    label: 'PHASE 01',
    title: 'REGISTRATIONS OPEN',
    description: 'Registrations and Round 1 submissions open.',
  },
  {
    number: '02',
    frame: 110,
    label: 'PHASE 02',
    title: 'ROUND 1 CONCLUDES',
    description: 'Conclusion of Round 1 submissions.',
  },
  {
    number: '03',
    frame: 160,
    label: 'PHASE 03',
    title: 'FINALISTS ANNOUNCED',
    description: 'Shortlisted finalists are announced.',
  },
  {
    number: '04',
    frame: 204,
    label: 'PHASE 04',
    title: 'THE HACKATHON BEGINS',
    description: 'Commencement of the 24-hour hackathon.',
  },
  {
    number: '05',
    frame: 249,
    label: 'PHASE 05',
    title: 'MISSION COMPLETE',
    description:
      'The hackathon concludes, followed by the awards ceremony.',
  },
]

const DESKTOP_INTRO_IMAGE = '/images/Timeline/start_frame.png'

const DESKTOP_FRAME_INTERVAL = 45
const MOBILE_FRAME_INTERVAL = 35

const frameCache = new Map<
  string,
  { image: HTMLImageElement; promise: Promise<void> }
>()

function getFramePath(frame: number, isMobile: boolean) {
  const filename = `ezgif-frame-${String(frame).padStart(3, '0')}.png`

  return isMobile
    ? `/images/timeline/mobile/${filename}`
    : `/images/Timeline/${filename}`
}

function preloadFrame(frame: number, isMobile: boolean): Promise<void> {
  const path = getFramePath(frame, isMobile)
  const cached = frameCache.get(path)

  if (cached) return cached.promise

  const image = new Image()

  const promise = new Promise<void>((resolve) => {
    const finish = async () => {
      try {
        if (image.decode) await image.decode()
      } catch {
        // Continue if decoding fails.
      }

      resolve()
    }

    image.onload = () => void finish()
    image.onerror = () => resolve()
    image.src = path

    if (image.complete && image.naturalWidth > 0) {
      void finish()
    }
  })

  frameCache.set(path, { image, promise })

  return promise
}

async function preloadRange(
  start: number,
  end: number,
  isMobile: boolean
) {
  const lower = Math.min(start, end)
  const upper = Math.max(start, end)

  await Promise.all(
    Array.from(
      { length: upper - lower + 1 },
      (_, index) => preloadFrame(lower + index, isMobile)
    )
  )
}

export default function TimelineSection() {
  const [isMobile, setIsMobile] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(1)
  const [activePhase, setActivePhase] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPreparing, setIsPreparing] = useState(false)
  const [targetFrame, setTargetFrame] = useState(1)
  const [direction, setDirection] = useState(1)

  const phases = isMobile ? mobilePhases : desktopPhases
  const isIntro = activePhase === -1
  const currentPhase = phases[Math.max(0, activePhase)]
  const isBusy = isPlaying || isPreparing

  // Detect screen size and update the displayed frame.
  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)')

    const update = () => {
      const mobile = media.matches
      setIsMobile(mobile)

      setCurrentFrame(
        activePhase === -1
          ? mobile ? 299 : 1
          : (mobile ? mobilePhases : desktopPhases)[activePhase].frame
      )

      setTargetFrame(
        activePhase === -1
          ? mobile ? 299 : 1
          : (mobile ? mobilePhases : desktopPhases)[activePhase].frame
      )

      setIsPlaying(false)
      setIsPreparing(false)
    }

    update()
    media.addEventListener('change', update)

    return () => media.removeEventListener('change', update)
  }, [activePhase])

  // Animate one frame at a time until the target is reached.
  useEffect(() => {
    if (!isPlaying) return

    const timer = window.setTimeout(() => {
      setCurrentFrame((frame) => {
        const next = frame + direction

        if (
          (direction > 0 && next >= targetFrame) ||
          (direction < 0 && next <= targetFrame)
        ) {
          setIsPlaying(false)
          return targetFrame
        }

        return next
      })
    }, isMobile ? MOBILE_FRAME_INTERVAL : DESKTOP_FRAME_INTERVAL)

    return () => window.clearTimeout(timer)
  }, [currentFrame, targetFrame, direction, isPlaying, isMobile])

  // Navigate between milestones.
  const transitionTo = async (
    nextPhase: number,
    startFrame: number,
    endFrame: number
  ) => {
    if (isBusy) return

    setIsPreparing(true)

    await preloadRange(startFrame, endFrame, isMobile)

    setCurrentFrame(startFrame)
    setTargetFrame(endFrame)
    setDirection(endFrame >= startFrame ? 1 : -1)
    setActivePhase(nextPhase)

    setIsPreparing(false)
    setIsPlaying(startFrame !== endFrame)
  }

  const goToNext = async () => {
    if (isBusy) return

    // Opening → Phase 01: instant change, no frame animation.
    if (isIntro) {
      const firstFrame = phases[0].frame

      await preloadFrame(firstFrame, isMobile)

      setCurrentFrame(firstFrame)
      setTargetFrame(firstFrame)
      setActivePhase(0)
      setIsPlaying(false)

      return
    }

    if (activePhase >= phases.length - 1) return

    const nextPhase = activePhase + 1

    await transitionTo(
      nextPhase,
      currentFrame,
      phases[nextPhase].frame
    )
  }

  const goToPrevious = async () => {
    if (isBusy || isIntro) return

    // Phase 01 → Opening: instant change, no animation.
    if (activePhase === 0) {
      const openingFrame = isMobile ? 299 : 1

      setIsPlaying(false)
      setCurrentFrame(openingFrame)
      setTargetFrame(openingFrame)
      setActivePhase(-1)

      return
    }

    const previousPhase = activePhase - 1

    await transitionTo(
      previousPhase,
      currentFrame,
      phases[previousPhase].frame
    )
  }

  const displayedImage = isIntro
    ? isMobile
      ? getFramePath(299, true)
      : DESKTOP_INTRO_IMAGE
    : getFramePath(currentFrame, isMobile)

  return (
    <section className="timeline-section" id="timeline">
      <div className="timeline-slide">
        <img
          src={displayedImage}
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
          <span>{isIntro ? 'INTRO' : currentPhase.number}</span>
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
