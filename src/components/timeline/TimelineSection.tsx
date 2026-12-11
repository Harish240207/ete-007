
import { useEffect, useRef, useState } from 'react'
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
    frame: 62,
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

const DESKTOP_FRAME_INTERVAL = 20

// Mobile animation speed: 180 frames per second.
// On a 60Hz display, approximately 3 frames advance per refresh.
const MOBILE_FRAME_RATE = 180

const DESKTOP_PRELOAD_AHEAD = 10
const MOBILE_PRELOAD_AHEAD = 40

type CachedFrame = {
  image: HTMLImageElement
  promise: Promise<boolean>
}

const frameCache = new Map<string, CachedFrame>()

// --------------------------------------------------
// FRAME PATHS
// --------------------------------------------------

function getFramePath(frame: number, isMobile: boolean) {
  const filename = `ezgif-frame-${String(frame).padStart(3, '0')}.png`

  return isMobile
    ? `/images/Timeline/mobile/${filename}`
    : `/images/Timeline/${filename}`
}

// --------------------------------------------------
// PRELOAD AND DECODE FRAMES
// --------------------------------------------------

function preloadFrame(
  frame: number,
  isMobile: boolean
): Promise<boolean> {
  const path = getFramePath(frame, isMobile)
  const cached = frameCache.get(path)

  if (cached) return cached.promise

  const image = new Image()
  image.decoding = 'async'

  const promise = new Promise<boolean>((resolve) => {
    let settled = false

    const finish = async (success: boolean) => {
      if (settled) return
      settled = true

      if (success) {
        try {
          if (image.decode) {
            await image.decode()
          }
        } catch {
          // Continue if the browser has already decoded the image.
        }
      }

      resolve(success)
    }

    image.onload = () => {
      void finish(true)
    }

    image.onerror = () => {
      void finish(false)
    }

    image.src = path

    if (image.complete) {
      void finish(image.naturalWidth > 0)
    }
  })

  frameCache.set(path, { image, promise })

  return promise
}

// --------------------------------------------------
// PRELOAD COMPLETE TRANSITION
// --------------------------------------------------

async function preloadFrameRange(
  startFrame: number,
  endFrame: number,
  isMobile: boolean
): Promise<boolean> {
  const direction = endFrame >= startFrame ? 1 : -1

  const frames: number[] = []

  for (
    let frame = startFrame + direction;
    direction > 0 ? frame <= endFrame : frame >= endFrame;
    frame += direction
  ) {
    frames.push(frame)
  }

  const results = await Promise.all(
    frames.map(frame => preloadFrame(frame, isMobile))
  )

  return results.every(Boolean)
}

// --------------------------------------------------
// PRELOAD UPCOMING FRAMES
// --------------------------------------------------

function preloadUpcomingFrames(
  currentFrame: number,
  targetFrame: number,
  direction: number,
  isMobile: boolean
) {
  const preloadAhead = isMobile
    ? MOBILE_PRELOAD_AHEAD
    : DESKTOP_PRELOAD_AHEAD

  for (let i = 1; i <= preloadAhead; i++) {
    const frame = currentFrame + direction * i

    const withinTarget =
      direction > 0
        ? frame <= targetFrame
        : frame >= targetFrame

    if (!withinTarget) break

    void preloadFrame(frame, isMobile)
  }
}

// --------------------------------------------------
// MAIN TIMELINE COMPONENT
// --------------------------------------------------

export default function TimelineSection() {
  const [isMobile, setIsMobile] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(1)
  const [activePhase, setActivePhase] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPreparing, setIsPreparing] = useState(false)
  const [targetFrame, setTargetFrame] = useState(1)
  const [direction, setDirection] = useState(1)

  const activePhaseRef = useRef(activePhase)
  const transitionIdRef = useRef(0)

  activePhaseRef.current = activePhase

  const phases = isMobile ? mobilePhases : desktopPhases

  const isIntro = activePhase === -1
  const currentPhase = isIntro ? null : phases[activePhase]

  const isBusy = isPlaying || isPreparing

  // --------------------------------------------------
  // SCREEN SIZE DETECTION
  // --------------------------------------------------

  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)')

    const updateScreenSize = () => {
      const mobile = media.matches
      const phase = activePhaseRef.current

      const phaseList = mobile ? mobilePhases : desktopPhases

      const frame =
        phase === -1
          ? mobile ? 299 : 1
          : phaseList[phase].frame

      transitionIdRef.current += 1

      setIsMobile(mobile)
      setCurrentFrame(frame)
      setTargetFrame(frame)
      setIsPlaying(false)
      setIsPreparing(false)
    }

    updateScreenSize()

    media.addEventListener('change', updateScreenSize)

    return () => {
      media.removeEventListener('change', updateScreenSize)
      transitionIdRef.current += 1
    }
  }, [])

  // --------------------------------------------------
  // PRELOAD UPCOMING FRAMES
  // --------------------------------------------------

  useEffect(() => {
    if (!isPlaying) return

    preloadUpcomingFrames(
      currentFrame,
      targetFrame,
      direction,
      isMobile
    )
  }, [
    currentFrame,
    targetFrame,
    direction,
    isPlaying,
    isMobile,
  ])

  // --------------------------------------------------
  // MOBILE ANIMATION
  // IMPORTANT: currentFrame IS NOT A DEPENDENCY HERE.
  // This prevents the animation from restarting on
  // every frame update.
  // --------------------------------------------------

  useEffect(() => {
    if (!isPlaying || !isMobile) return

    let cancelled = false
    let animationId = 0
    let startTimestamp: number | null = null
    let lastDisplayedFrame = currentFrame

    const startFrame = currentFrame
    const totalFrames = Math.abs(targetFrame - startFrame)

    const animate = (timestamp: number) => {
      if (cancelled) return

      if (startTimestamp === null) {
        startTimestamp = timestamp
      }

      const elapsed = timestamp - startTimestamp

      // Advance multiple frames per screen refresh.
      const framesElapsed = Math.floor(
        (elapsed * MOBILE_FRAME_RATE) / 1000
      )

      const framesToAdvance = Math.min(
        framesElapsed,
        totalFrames
      )

      const nextFrame =
        startFrame + direction * framesToAdvance

      if (nextFrame !== lastDisplayedFrame) {
        lastDisplayedFrame = nextFrame
        setCurrentFrame(nextFrame)
      }

      if (framesToAdvance >= totalFrames) {
        setCurrentFrame(targetFrame)
        setIsPlaying(false)
        return
      }

      animationId = window.requestAnimationFrame(animate)
    }

    animationId = window.requestAnimationFrame(animate)

    return () => {
      cancelled = true
      window.cancelAnimationFrame(animationId)
    }
  }, [
    isPlaying,
    isMobile,
  ])

  // --------------------------------------------------
  // DESKTOP ANIMATION
  // ORIGINAL DESKTOP LOGIC PRESERVED
  // --------------------------------------------------

  useEffect(() => {
    if (!isPlaying || isMobile) return

    let cancelled = false

    const nextFrame = currentFrame + direction

    const reachedTarget =
      direction > 0
        ? nextFrame >= targetFrame
        : nextFrame <= targetFrame

    const frameToLoad = reachedTarget
      ? targetFrame
      : nextFrame

    const timer = window.setTimeout(async () => {
      const loaded = await preloadFrame(frameToLoad, false)

      if (cancelled) return

      if (!loaded) {
        setIsPlaying(false)
        return
      }

      setCurrentFrame(frameToLoad)

      if (reachedTarget) {
        setIsPlaying(false)
      }
    }, DESKTOP_FRAME_INTERVAL)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [
    currentFrame,
    targetFrame,
    direction,
    isPlaying,
    isMobile,
  ])

  // --------------------------------------------------
  // NAVIGATION BETWEEN PHASES
  // --------------------------------------------------

  const transitionTo = async (
    nextPhase: number,
    startFrame: number,
    endFrame: number
  ) => {
    if (isBusy) return

    const transitionId = ++transitionIdRef.current

    setIsPreparing(true)
    setIsPlaying(false)

    const nextDirection = endFrame >= startFrame ? 1 : -1

    const firstFrame =
      startFrame === endFrame
        ? endFrame
        : startFrame + nextDirection

    // Mobile: preload complete transition.
    // Desktop: load only the first frame.
    const loaded = isMobile
      ? await preloadFrameRange(startFrame, endFrame, true)
      : await preloadFrame(firstFrame, false)

    if (transitionId !== transitionIdRef.current) return

    setActivePhase(nextPhase)
    setTargetFrame(endFrame)
    setDirection(nextDirection)
    setIsPreparing(false)

    if (!loaded) {
      setCurrentFrame(endFrame)
      setIsPlaying(false)
      return
    }

    if (startFrame === endFrame) {
      setCurrentFrame(endFrame)
      setIsPlaying(false)
      return
    }

    // Mobile: begin from the existing milestone.
    if (isMobile) {
      setCurrentFrame(startFrame)
      setIsPlaying(true)
      return
    }

    // Desktop: original starting position.
    setCurrentFrame(firstFrame)
    setIsPlaying(firstFrame !== endFrame)
  }

  // --------------------------------------------------
  // NEXT PHASE
  // --------------------------------------------------

  const goToNext = async () => {
    if (isBusy) return

    if (isIntro) {
      const firstFrame = phases[0].frame

      const transitionId = ++transitionIdRef.current

      setIsPreparing(true)

      await preloadFrame(firstFrame, isMobile)

      if (transitionId !== transitionIdRef.current) return

      setCurrentFrame(firstFrame)
      setTargetFrame(firstFrame)
      setActivePhase(0)
      setIsPlaying(false)
      setIsPreparing(false)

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

  // --------------------------------------------------
  // PREVIOUS PHASE
  // --------------------------------------------------

  const goToPrevious = async () => {
    if (isBusy || isIntro) return

    if (activePhase === 0) {
      const openingFrame = isMobile ? 299 : 1

      transitionIdRef.current += 1

      setIsPlaying(false)
      setIsPreparing(false)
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

  // --------------------------------------------------
  // DISPLAYED IMAGE
  // --------------------------------------------------

  const displayedImage = isIntro
    ? isMobile
      ? getFramePath(299, true)
      : DESKTOP_INTRO_IMAGE
    : getFramePath(currentFrame, isMobile)

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <section className="timeline-section" id="timeline">

      <div className="timeline-slide">
        <img
          src={displayedImage}
          alt={
            isIntro
              ? 'ETE 7.0 classified timeline opening'
              : `Timeline ${currentPhase?.label}`
          }
          className="timeline-background-image"
          draggable={false}
          decoding="async"
        />

        <div className="timeline-dark-overlay" />
      </div>

      <div className="timeline-top-bar">
        <span className="timeline-brand">
          EASE THE ERROR
        </span>

        <span className="timeline-classification">
          CLASSIFIED // TIMELINE
        </span>
      </div>

      <div className="timeline-bottom-content">

        <div className="timeline-slide-information">

          <span className="timeline-slide-label">
            {isIntro
              ? 'CLASSIFIED DOSSIER'
              : currentPhase?.label}
          </span>

          <h2>
            {isIntro
              ? 'THE MISSION'
              : currentPhase?.title}
          </h2>

          <p>
            {isIntro
              ? 'Five phases. One mission. Follow the trail.'
              : currentPhase?.description}
          </p>

        </div>

        <div className="timeline-slide-counter">
          <span>
            {isIntro ? 'INTRO' : currentPhase?.number}
          </span>

          <span className="timeline-counter-divider">
            /
          </span>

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
