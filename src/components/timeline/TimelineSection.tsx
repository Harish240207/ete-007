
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

const FRAME_RATE = 50
const FRAME_INTERVAL = 1000 / FRAME_RATE

const PRELOAD_CONCURRENCY = 3

// Keep the cache bounded to avoid retaining too many
// decoded images, particularly on mobile devices.
const MAX_CACHED_FRAMES = 70

type CachedFrame = {
  image: HTMLImageElement
  promise: Promise<boolean>
  loaded: boolean
}

const frameCache = new Map<string, CachedFrame>()

// --------------------------------------------------
// FRAME PATHS
// --------------------------------------------------


function getFramePath(frame: number, isMobile: boolean) {
  const filename = `ezgif-frame-${String(frame).padStart(3, '0')}.webp`

  return isMobile
    ? `/images/Timeline/mobile/${filename}`
    : `/images/Timeline/${filename}`
}



// --------------------------------------------------
// CACHE MANAGEMENT
// --------------------------------------------------

const pinnedFrames = new Set<string>()

function touchCache(path: string, cached: CachedFrame) {
  frameCache.delete(path)
  frameCache.set(path, cached)
}

function trimFrameCache() {
  while (frameCache.size > MAX_CACHED_FRAMES) {
    let removed = false

    for (const [path, cached] of frameCache) {
      // Never remove frames required by active playback.
      if (cached.loaded && !pinnedFrames.has(path)) {
        frameCache.delete(path)
        removed = true
        break
      }
    }

    if (!removed) break
  }
}

function pinFrameRange(
  startFrame: number,
  endFrame: number,
  isMobile: boolean
) {
  pinnedFrames.clear()

  const direction = endFrame >= startFrame ? 1 : -1

  for (
    let frame = startFrame;
    direction > 0 ? frame <= endFrame : frame >= endFrame;
    frame += direction
  ) {
    pinnedFrames.add(getFramePath(frame, isMobile))
  }
}

function unpinFrames() {
  pinnedFrames.clear()
  trimFrameCache()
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
    touchCache(path, cached)
    return cached.promise
  }

  const image = new Image()
  image.decoding = 'async'

  let resolveLoad!: (success: boolean) => void
  let settled = false

  const loadPromise = new Promise<boolean>((resolve) => {
    resolveLoad = resolve
  })

  const finish = async (success: boolean) => {
    if (settled) return

    settled = true

    if (success && typeof image.decode === 'function') {
      try {
        await image.decode()
      } catch {
        // Continue if the browser has already decoded the image.
      }
    }

    resolveLoad(success)
  }

  const promise = loadPromise.then((success) => {
    const entry = frameCache.get(path)

    if (!success) {
      frameCache.delete(path)
      return false
    }

    if (entry) {
      entry.loaded = true
      touchCache(path, entry)
    }

    trimFrameCache()
    return true
  })

  frameCache.set(path, {
    image,
    promise,
    loaded: false,
  })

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

  return promise
}


function preloadFrameRangeInBackground(
  startFrame: number,
  endFrame: number,
  isMobile: boolean
) {
  const direction = endFrame >= startFrame ? 1 : -1
  const totalFrames = Math.abs(endFrame - startFrame)

  if (totalFrames === 0) return

  let nextFrame = startFrame + direction

  const worker = async () => {
    while (true) {
      const frame = nextFrame

      if (
        direction > 0
          ? frame > endFrame
          : frame < endFrame
      ) {
        return
      }

      nextFrame += direction

      // Reuse existing requests and decode only once.
      await preloadFrame(frame, isMobile)
    }
  }

  const workerCount = Math.min(
    PRELOAD_CONCURRENCY,
    totalFrames
  )

  void Promise.all(
    Array.from({ length: workerCount }, () => worker())
  )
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

      // Invalidate any animation using the old frame set.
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
  // PRELOAD THE FIRST PHASE
  // --------------------------------------------------

  // --------------------------------------------------
// PRELOAD THE FIRST PHASE AND UPCOMING TRANSITION
// --------------------------------------------------

useEffect(() => {
  // Prepare the first milestone.
  void preloadFrame(phases[0].frame, isMobile)

  // Preload the complete first transition before the
  // user reaches Phase 01 and clicks the next arrow.
  if (phases.length > 1) {
    preloadFrameRangeInBackground(
      phases[0].frame,
      phases[1].frame,
      isMobile
    )
  }
}, [isMobile])

  // --------------------------------------------------
  // PRELOAD THE UPCOMING TRANSITION
  // --------------------------------------------------

  useEffect(() => {
    // Do not start another preload while an animation
    // is already running.
    if (isPlaying) return

    if (activePhase < 0) return

    if (activePhase >= phases.length - 1) return

    const currentMilestone = phases[activePhase].frame
    const nextMilestone = phases[activePhase + 1].frame

    // Prepare the entire upcoming transition while the
    // current phase is visible.
    preloadFrameRangeInBackground(
      currentMilestone,
      nextMilestone,
      isMobile
    )
  }, [activePhase, isMobile, isPlaying])

  // --------------------------------------------------
  // PROGRESSIVE FRAME TRANSITION
  // --------------------------------------------------

  
const transitionTo = async (
  nextPhase: number,
  startFrame: number,
  endFrame: number
) => {
  if (isBusyRef.current) return

  isBusyRef.current = true

  const transitionId = ++transitionIdRef.current
  const direction = endFrame >= startFrame ? 1 : -1

  setIsPlaying(true)
  setActivePhase(nextPhase)

  if (startFrame === endFrame) {
    currentFrameRef.current = endFrame
    setCurrentFrame(endFrame)
    setIsPlaying(false)
    isBusyRef.current = false
    return
  }

  // Protect every frame required for this transition.
  pinFrameRange(startFrame, endFrame, isMobile)

  try {
    // Prepare all frames before starting playback.
    const frameNumbers: number[] = []

    for (
      let frame = startFrame;
      direction > 0 ? frame <= endFrame : frame >= endFrame;
      frame += direction
    ) {
      frameNumbers.push(frame)
    }

    const loadedFrames = await Promise.all(
      frameNumbers.map((frame) => preloadFrame(frame, isMobile))
    )

    if (transitionId !== transitionIdRef.current) return

    if (loadedFrames.some((loaded) => !loaded)) {
      console.warn('Some timeline frames could not be loaded.')
    }

    const playableFrames = frameNumbers.filter(
      (_, index) => loadedFrames[index]
    )

    if (playableFrames.length === 0) return

    let frameIndex = 0
    
    let previousTimestamp = 0
    let animationId = 0

    const displayFrame = (frame: number) => {
      const path = getFramePath(frame, isMobile)
      const cached = frameCache.get(path)

      if (!cached?.loaded || !imageRef.current) return

      touchCache(path, cached)
      imageRef.current.src = cached.image.src

      
      currentFrameRef.current = frame
    }

    // Display the first available frame immediately.
    displayFrame(playableFrames[0])
    frameIndex = 1

    await new Promise<void>((resolve) => {
      const animate = (timestamp: number) => {
        if (transitionId !== transitionIdRef.current) {
          cancelAnimationFrame(animationId)
          resolve()
          return
        }

        if (previousTimestamp === 0) {
          previousTimestamp = timestamp
        }

        const elapsed = timestamp - previousTimestamp

        if (elapsed >= FRAME_INTERVAL) {
          const framesToAdvance = Math.max(
            1,
            Math.floor(elapsed / FRAME_INTERVAL)
          )

          frameIndex = Math.min(
            frameIndex + framesToAdvance,
            playableFrames.length - 1
          )

          displayFrame(playableFrames[frameIndex])

          previousTimestamp = timestamp
        }

        if (frameIndex >= playableFrames.length - 1) {
          resolve()
          return
        }

        animationId = requestAnimationFrame(animate)
      }

      animationId = requestAnimationFrame(animate)
    })

    if (transitionId !== transitionIdRef.current) return

    // Ensure the exact destination frame is displayed.
    displayFrame(endFrame)

    currentFrameRef.current = endFrame
    setCurrentFrame(endFrame)
  } finally {
    unpinFrames()

    if (transitionId === transitionIdRef.current) {
      setIsPlaying(false)
      isBusyRef.current = false
    }
  }
}


  // --------------------------------------------------
  // NEXT PHASE
  // --------------------------------------------------

  const goToNext = async () => {
    if (isBusyRef.current) return

    // Move from the intro to Phase 01.
    if (isIntro) {
      isBusyRef.current = true

      const firstFrame = phases[0].frame
      const transitionId = ++transitionIdRef.current

      const loaded = await preloadFrame(firstFrame, isMobile)

      if (transitionId !== transitionIdRef.current) {
        return
      }

      if (!loaded) {
        console.error(
          'Timeline opening frame could not be loaded.'
        )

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

    // Return directly to the intro from Phase 01.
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
