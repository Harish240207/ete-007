
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './TimelineSection.css'

// --------------------------------------------------
// TIMELINE PHASES
// --------------------------------------------------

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

// --------------------------------------------------
// CONFIGURATION
// --------------------------------------------------

const DESKTOP_INTRO_IMAGE = '/images/Timeline/start_frame.png'
const MOBILE_INTRO_FRAME = 299

// 30 FPS provides a more stable target on common 60Hz screens.
const FRAME_RATE = 30
const FRAME_INTERVAL = 1000 / FRAME_RATE

// Limit background image requests to avoid overwhelming
// the browser, especially on mobile devices.
const PRELOAD_CONCURRENCY = 6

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
// LOAD AND DECODE A FRAME
// --------------------------------------------------

function preloadFrame(
  frame: number,
  isMobile: boolean
): Promise<boolean> {
  const path = getFramePath(frame, isMobile)

  const cached = frameCache.get(path)

  if (cached) {
    return cached.promise
  }

  const image = new Image()
  image.decoding = 'async'

  const loadPromise = new Promise<boolean>((resolve) => {
    let settled = false

    const finish = async (success: boolean) => {
      if (settled) return

      settled = true

      if (success && image.decode) {
        try {
          await image.decode()
        } catch {
          // The image may already be decoded by the browser.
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

  const promise = loadPromise.then((success) => {
    // Allow a failed image to be retried later.
    if (!success) {
      frameCache.delete(path)
    }

    return success
  })

  frameCache.set(path, { image, promise })

  return promise
}

// --------------------------------------------------
// PROGRESSIVE BACKGROUND PRELOADING
//
// Unlike the previous implementation, this function
// does NOT block the animation until every frame loads.
//
// It prepares frames in the background with limited
// concurrency while the animation starts progressively.
// --------------------------------------------------

function preloadFrameRangeInBackground(
  startFrame: number,
  endFrame: number,
  isMobile: boolean,
  isCurrentTransition: () => boolean
) {
  const direction = endFrame >= startFrame ? 1 : -1

  let nextFrame = startFrame + direction

  const worker = async () => {
    while (isCurrentTransition()) {
      const frame = nextFrame

      if (
        direction > 0
          ? frame > endFrame
          : frame < endFrame
      ) {
        return
      }

      nextFrame += direction

      await preloadFrame(frame, isMobile)
    }
  }

  const workerCount = Math.min(
    PRELOAD_CONCURRENCY,
    Math.abs(endFrame - startFrame)
  )

  if (workerCount === 0) return

  void Promise.all(
    Array.from({ length: workerCount }, () => worker())
  )
}

// --------------------------------------------------
// FRAME INTERVAL
// --------------------------------------------------

function waitForFrameInterval() {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, FRAME_INTERVAL)
  })
}

// --------------------------------------------------
// MAIN TIMELINE COMPONENT
// --------------------------------------------------

export default function TimelineSection() {
  const [isMobile, setIsMobile] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(1)
  const [activePhase, setActivePhase] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)

  const imageRef = useRef<HTMLImageElement>(null)

  const currentFrameRef = useRef(1)
  const activePhaseRef = useRef(-1)

  const transitionIdRef = useRef(0)
  const isBusyRef = useRef(false)

  // Keep refs synchronized with the latest React state.
  currentFrameRef.current = currentFrame
  activePhaseRef.current = activePhase

  const phases = isMobile ? mobilePhases : desktopPhases

  const isIntro = activePhase === -1

  const currentPhase = isIntro
    ? null
    : phases[activePhase]

  const isBusy = isPlaying

  // --------------------------------------------------
  // SCREEN SIZE DETECTION
  // --------------------------------------------------

  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)')

    const updateScreenSize = () => {
      const mobile = media.matches
      const phase = activePhaseRef.current

      const phaseList = mobile
        ? mobilePhases
        : desktopPhases

      const frame =
        phase === -1
          ? mobile
            ? MOBILE_INTRO_FRAME
            : 1
          : phaseList[phase].frame

      // Cancel any transition that was running before
      // the screen size changed.
      transitionIdRef.current += 1
      isBusyRef.current = false

      currentFrameRef.current = frame

      setIsMobile(mobile)
      setCurrentFrame(frame)
      setIsPlaying(false)
    }

    updateScreenSize()

    media.addEventListener('change', updateScreenSize)

    return () => {
      media.removeEventListener('change', updateScreenSize)

      transitionIdRef.current += 1
      isBusyRef.current = false
    }
  }, [])

  // --------------------------------------------------
  // PROGRESSIVE FRAME TRANSITION
  //
  // 1. Start background preloading.
  // 2. Update the phase information immediately.
  // 3. Display each frame as soon as it is ready.
  // 4. Do not trigger React renders for every frame.
  // --------------------------------------------------

  const transitionTo = async (
    nextPhase: number,
    startFrame: number,
    endFrame: number
  ) => {
    if (isBusyRef.current) return

    isBusyRef.current = true

    const transitionId = ++transitionIdRef.current

    const nextDirection = endFrame >= startFrame ? 1 : -1

    setIsPlaying(true)
    setActivePhase(nextPhase)

    if (startFrame === endFrame) {
      currentFrameRef.current = endFrame
      setCurrentFrame(endFrame)
      setIsPlaying(false)
      isBusyRef.current = false
      return
    }

    // Begin preloading all transition frames in the
    // background. Playback does not wait for completion.
    preloadFrameRangeInBackground(
      startFrame,
      endFrame,
      isMobile,
      () => transitionId === transitionIdRef.current
    )

    let lastDisplayedFrame = startFrame

    // Display frames progressively as they become ready.
    for (
      let frame = startFrame + nextDirection;
      nextDirection > 0
        ? frame <= endFrame
        : frame >= endFrame;
      frame += nextDirection
    ) {
      const loaded = await preloadFrame(frame, isMobile)

      // Stop if the user resized the screen or the
      // transition was cancelled.
      if (transitionId !== transitionIdRef.current) {
        return
      }

      if (loaded && imageRef.current) {
        const path = getFramePath(frame, isMobile)

        // Direct image update avoids a React re-render
        // for every individual animation frame.
        imageRef.current.src = path

        lastDisplayedFrame = frame
        currentFrameRef.current = frame
      } else if (!loaded) {
        console.warn(`Timeline frame could not be loaded: ${frame}`)
      }

      await waitForFrameInterval()

      if (transitionId !== transitionIdRef.current) {
        return
      }
    }

    // Commit the final displayed frame to React state.
    currentFrameRef.current = lastDisplayedFrame

    setCurrentFrame(lastDisplayedFrame)
    setIsPlaying(false)

    isBusyRef.current = false
  }

  // --------------------------------------------------
  // NEXT PHASE
  // --------------------------------------------------

  const goToNext = async () => {
    if (isBusyRef.current) return

    if (isIntro) {
      isBusyRef.current = true

      const firstFrame = phases[0].frame
      const transitionId = ++transitionIdRef.current

      const loaded = await preloadFrame(firstFrame, isMobile)

      if (transitionId !== transitionIdRef.current) {
        return
      }

      if (!loaded) {
        console.error('Timeline opening frame could not be loaded.')
        isBusyRef.current = false
        return
      }

      currentFrameRef.current = firstFrame

      setCurrentFrame(firstFrame)
      setActivePhase(0)

      isBusyRef.current = false

      return
    }

    if (activePhase >= phases.length - 1) return

    const nextPhase = activePhase + 1

    await transitionTo(
      nextPhase,
      currentFrameRef.current,
      phases[nextPhase].frame
    )
  }

  // --------------------------------------------------
  // PREVIOUS PHASE
  // --------------------------------------------------

  const goToPrevious = async () => {
    if (isBusyRef.current || isIntro) return

    if (activePhase === 0) {
      const openingFrame = isMobile
        ? MOBILE_INTRO_FRAME
        : 1

      transitionIdRef.current += 1

      currentFrameRef.current = openingFrame

      setCurrentFrame(openingFrame)
      setActivePhase(-1)

      return
    }

    const previousPhase = activePhase - 1

    await transitionTo(
      previousPhase,
      currentFrameRef.current,
      phases[previousPhase].frame
    )
  }

  // --------------------------------------------------
  // DISPLAYED IMAGE
  // --------------------------------------------------

  const displayedImage = isIntro
    ? isMobile
      ? getFramePath(MOBILE_INTRO_FRAME, true)
      : DESKTOP_INTRO_IMAGE
    : getFramePath(currentFrame, isMobile)

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <section className="timeline-section" id="timeline">

      <div className="timeline-slide">
        <img
          ref={imageRef}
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
