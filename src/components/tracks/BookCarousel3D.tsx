
import { useCallback, useEffect, useRef, useState } from 'react'
import type React from 'react'
import { X } from 'lucide-react'
import type { Track } from './trackData'
import './BookCarousel3D.css'

interface BookCarousel3DProps {
  tracks: Track[]
  readingTrack: Track | null
  onOpenTrack: (track: Track, index: number) => void
  onCloseTrack: () => void
}

const OPEN_WIDTH = 220
const BOOK_GAP = 54

const smoothstep = (value: number) => {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

export default function BookCarousel3D({
  tracks,
  readingTrack,
  onOpenTrack,
  onCloseTrack,
}: BookCarousel3DProps) {
  const sceneRef = useRef<HTMLDivElement>(null)
  const wrapperRefs = useRef<Array<HTMLDivElement | null>>([])
  const progressRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)

  const [activeIndex, setActiveIndex] = useState(0)

  // All books retain Book 1 dimensions.
  const BOOK_HEIGHT = tracks[0]?.height || 360
  const BOOK_SPINE_WIDTH = tracks[0]?.spineWidth || 40

  const stateRef = useRef({
    current: 0,
    target: 0,
    dragging: false,
    startX: 0,
    scrollStart: 0,
    dragged: false,
    opened: -1,
    openness: tracks.map(() => 0),
    lastActive: -1,
  })

  const clampIndex = useCallback(
    (value: number) => Math.max(0, Math.min(tracks.length - 1, value)),
    [tracks.length],
  )

  // Keep the animated opening state in sync with the parent.
  useEffect(() => {
    const openedIndex = readingTrack
      ? tracks.findIndex((track) => track.id === readingTrack.id)
      : -1

    stateRef.current.opened = openedIndex
  }, [readingTrack, tracks])

  // Always initialise the bookshelf at Book 1.
  // This also resets the carousel if its track data changes.
  useEffect(() => {
    const state = stateRef.current

    state.current = 0
    state.target = 0
    state.dragging = false
    state.startX = 0
    state.scrollStart = 0
    state.dragged = false
    state.opened = -1
    state.openness = tracks.map(() => 0)
    state.lastActive = -1

    setActiveIndex(0)

  if (progressRef.current) {
    progressRef.current.style.width = '0%'
  }
  }, [tracks])

  // Main animation loop.
  useEffect(() => {
    if (tracks.length === 0) return

    const spineWidths = tracks.map(() => BOOK_SPINE_WIDTH)

    const animate = () => {
      const state = stateRef.current

      state.current += (state.target - state.current) * 0.085

      if (Math.abs(state.target - state.current) < 0.0005) {
        state.current = state.target
      }

      const positions: number[] = []
      let left = 0

      for (let i = 0; i < tracks.length; i++) {
        positions[i] = left

        const difference = i - state.current
        const openness = Math.max(0, 1 - Math.abs(difference))
        const eased = smoothstep(openness)

        const width =
          spineWidths[i] + eased * (OPEN_WIDTH - spineWidths[i])

        left += width + BOOK_GAP
      }

      const getCenter = (index: number) => {
        const difference = index - state.current
        const openness = Math.max(0, 1 - Math.abs(difference))
        const eased = smoothstep(openness)

        const width =
          spineWidths[index] + eased * (OPEN_WIDTH - spineWidths[index])

        return positions[index] + width / 2
      }

      const previous = Math.floor(state.current)
      const next = Math.min(tracks.length - 1, previous + 1)
      const fraction = state.current - previous

      const cameraX =
        getCenter(previous) * (1 - fraction) +
        getCenter(next) * fraction

      const currentActive = clampIndex(Math.round(state.current))

      if (currentActive !== state.lastActive) {
        state.lastActive = currentActive
        setActiveIndex(currentActive)
      }

      // Responsive fit calculation.
      // Fit the complete bookshelf, not just the selected cover.
      const scene = sceneRef.current

      let layoutScale = 1

      if (scene) {
        const availableWidth = Math.max(0, scene.clientWidth - 32)
        const availableHeight = Math.max(0, scene.clientHeight - 28)

        // Total horizontal space required for:
        // one open cover + all remaining spines + their gaps.
        const bookshelfWidth =
          OPEN_WIDTH +
          (tracks.length - 1) * (BOOK_SPINE_WIDTH + BOOK_GAP)

        const widthScale =
          bookshelfWidth > 0
            ? availableWidth / bookshelfWidth
            : 1

        const heightScale =
          BOOK_HEIGHT > 0
            ? availableHeight / BOOK_HEIGHT
            : 1

        layoutScale = Math.min(1, widthScale, heightScale)
      }

      wrapperRefs.current.forEach((element, index) => {
        if (!element) return

        const difference = index - state.current
        const openness = Math.max(0, 1 - Math.abs(difference))
        const eased = smoothstep(openness)

        const x =
          positions[index] -
          cameraX +
          (1 - eased) * (spineWidths[index] / 2)

        let z = eased * 45
        let y = 0

        const rotateY = (1 - eased) * 90
        const zIndex = Math.round(100 - Math.abs(difference) * 10)

        const targetOpen = state.opened === index ? 1 : 0

        state.openness[index] +=
          (targetOpen - state.openness[index]) * 0.075

        const openProgress = state.openness[index]

        const riseProgress = smoothstep(
          Math.min(1, openProgress * 2),
        )

        const swingProgress = smoothstep(
          Math.max(0, (openProgress - 0.5) * 2),
        )

        const finalX = x + swingProgress * (OPEN_WIDTH / 2)

        z += riseProgress * 135
        y -= riseProgress * 95

        element.style.zIndex = String(
          state.opened === index ? 200 : zIndex,
        )

        // Scale both the book and its horizontal position.
        // This keeps every volume inside the visible bookshelf.
        element.style.transform = `
          translateX(${finalX * layoutScale}px)
          translateY(${y * layoutScale}px)
          translateZ(${z * layoutScale}px)
          scale(${layoutScale})
        `

        const book = element.querySelector<HTMLElement>('.ete-book')

        if (book) {
          book.style.transform = `rotateZ(0deg) rotateY(${rotateY}deg)`
        }

        const hinge = element.querySelector<HTMLElement>('.ete-book-hinge')

        if (hinge) {
          hinge.style.transform = `
            translateZ(${BOOK_SPINE_WIDTH / 2}px)
            rotateY(${swingProgress * -140}deg)
          `
        }

        const spine = element.querySelector<HTMLElement>('.ete-book-spine')

        if (spine) {
          spine.style.filter = `brightness(${0.62 + eased * 0.38})`
        }
      })

      if (progressRef.current && tracks.length > 1) {
        const progress =
          (state.current / (tracks.length - 1)) * 100

        progressRef.current.style.width = `${progress}%`
      }

      rafRef.current = requestAnimationFrame(animate)
    }

    rafRef.current = requestAnimationFrame(animate)

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [tracks, clampIndex, BOOK_SPINE_WIDTH, BOOK_HEIGHT])

  // Mouse wheel navigation is restricted to the bookshelf.
  useEffect(() => {
    const scene = sceneRef.current
    if (!scene) return

    const handleWheel = (event: WheelEvent) => {
      if (stateRef.current.opened !== -1) return

      event.preventDefault()

      const movement =
        Math.abs(event.deltaY) > Math.abs(event.deltaX)
          ? event.deltaY
          : event.deltaX

      stateRef.current.target = clampIndex(
        stateRef.current.target + Math.sign(movement) * 0.32,
      )
    }

    scene.addEventListener('wheel', handleWheel, {
      passive: false,
    })

    return () => {
      scene.removeEventListener('wheel', handleWheel)
    }
  }, [clampIndex])

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (stateRef.current.opened !== -1) return
    if (event.pointerType === 'mouse' && event.button !== 0) return

    stateRef.current.dragging = true
    stateRef.current.dragged = false
    stateRef.current.startX = event.clientX
    stateRef.current.scrollStart = stateRef.current.target

    const bookWrapper =
  event.target instanceof HTMLElement
    ? event.target.closest<HTMLDivElement>('.ete-book-wrapper')
    : null

;(bookWrapper ?? event.currentTarget).setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    const state = stateRef.current

    if (!state.dragging || state.opened !== -1) return

    const distance = event.clientX - state.startX
    const isMobile = window.innerWidth <= 768

    if (Math.abs(distance) > 5) {
      state.dragged = true
    }

    const sensitivity = isMobile ? 0.0045 : 0.009

    state.target = clampIndex(
      state.scrollStart + distance * -sensitivity,
    )
  }

  const handlePointerUp = (
    event?: React.PointerEvent<HTMLDivElement>,
  ) => {
    const state = stateRef.current

    if (event?.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    state.dragging = false

    if (window.innerWidth <= 768 && state.dragged) {
      state.target = clampIndex(Math.round(state.target))
    }
  }

  const handleBookClick = (index: number) => {
    const state = stateRef.current

    if (state.dragged) {
      state.dragged = false
      return
    }

    if (state.opened !== -1) return

    if (Math.round(state.current) === index) {
      onOpenTrack(tracks[index], index)
    } else {
      state.target = index
    }
  }

  const activeTrack = tracks[activeIndex]

  return (
    <div className="ete-book-carousel">
      <div className="ete-bookshelf-label">
        <span>ETE 007</span>
        <span>CLASSIFIED ARCHIVE / TRACK INDEX</span>
      </div>

      {/* Track selection tabs */}
<div className="ete-track-selector" aria-label="Select a track">
  {tracks.map((track, index) => (
    <button
      key={track.id}
      type="button"
      className={`ete-track-tab ${
        activeIndex === index ? 'is-active' : ''
      }`}
      onClick={() => {
        if (stateRef.current.opened !== -1) return
        stateRef.current.target = index
      }}
      disabled={Boolean(readingTrack)}
      aria-pressed={activeIndex === index}
    >
      <span className="ete-track-tab-number">
        {track.number}
      </span>
      <span>{track.shortTitle}</span>
    </button>
  ))}
</div>

      <div
        ref={sceneRef}
        className={`ete-book-scene ${
          stateRef.current.dragging ? 'is-dragging' : ''
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={() => {
          stateRef.current.dragging = false
        }}
      >
        <div className="ete-book-track">
          {tracks.map((track, index) => {
            const spineWidth = BOOK_SPINE_WIDTH

            return (
              <div
                key={track.id}
                ref={(element) => {
                  wrapperRefs.current[index] = element
                }}
                className="ete-book-wrapper"
                onClick={() => handleBookClick(index)}
                role="button"
                tabIndex={0}
                aria-label={`Select ${track.title}`}
                aria-pressed={activeIndex === index}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()

                    if (activeIndex === index) {
                      onOpenTrack(track, index)
                    } else {
                      stateRef.current.target = index
                    }
                  }
                }}
              >
                <div
                  className="ete-book"
                  style={{
                    height: `${BOOK_HEIGHT}px`,
                  }}
                >
                  <div
                    className="ete-book-hinge"
                    style={{
                      transform: `translateZ(${spineWidth / 2}px)`,
                    }}
                  >
                    <div
                      className="ete-book-face ete-book-front"
                      style={{
                        width: OPEN_WIDTH,
                        background: track.color,
                        color: track.textColor,
                      }}
                    >
                      <img
                        className="ete-book-cover-image"
                        src={track.coverImage}
                        alt={`${track.title} track cover`}
                        draggable={false}
                      />
                    </div>

                    <div className="ete-book-face ete-book-inside" />
                  </div>

                  <div
                    className="ete-book-face ete-book-page"
                    style={{
                      transform: `translateZ(${spineWidth / 2 - 1}px)`,
                    }}
                  >
                    <div className="ete-book-page-content">
                      <span>ETE 007 / TRACK {track.number}</span>
                      <h3>{track.shortTitle}</h3>
                      <div />
                      <p>{track.subtitle}</p>
                    </div>
                  </div>

                  <div
                    className="ete-book-face ete-book-back"
                    style={{
                      width: OPEN_WIDTH,
                      background: track.color,
                      transform: `rotateY(180deg) translateZ(${spineWidth / 2}px)`,
                    }}
                  />

                  <div
                    className="ete-book-face ete-book-spine"
                    style={{
                      width: spineWidth,
                      left: -spineWidth / 2,
                      background: track.color,
                      color: track.textColor,
                    }}
                  >
                    <span>{track.shortTitle}</span>
                    <small>{track.number}</small>
                  </div>

                  <div
                    className="ete-book-face ete-book-pages ete-book-pages-right"
                    style={{
                      width: spineWidth,
                      left: OPEN_WIDTH - spineWidth / 2,
                    }}
                  />

                  <div
                    className="ete-book-face ete-book-pages ete-book-pages-top"
                    style={{
                      height: spineWidth,
                      top: -spineWidth / 2,
                    }}
                  />

                  <div
                    className="ete-book-face ete-book-pages ete-book-pages-bottom"
                    style={{
                      height: spineWidth,
                      bottom: -spineWidth / 2,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Mobile swipe guidance. CSS controls its mobile-only visibility. */}
      <div className="ete-book-swipe-hint" aria-hidden="true">
        <span className="ete-book-swipe-arrow">←</span>
        <span>SWIPE LEFT TO EXPLORE</span>
        <span className="ete-book-swipe-arrow">←</span>
      </div>

      <div className="ete-book-caption">
        <div>
          <span className="ete-book-caption-label">
            CURRENTLY SELECTED
          </span>

          <h3>{activeTrack?.title ?? 'Select a track'}</h3>

          <p>{activeTrack?.description}</p>
        </div>

        <span className="ete-book-caption-number">
          {String(activeIndex + 1).padStart(2, '0')} /{' '}
          {String(tracks.length).padStart(2, '0')}
        </span>
      </div>

      <div className="ete-book-controls">
        <span>DRAG / SCROLL TO EXPLORE</span>

        <div className="ete-book-progress">
          <div
            ref={progressRef}
            className="ete-book-progress-fill"
          />
        </div>

        <span>SELECT A BOOK TO OPEN</span>
      </div>

      {readingTrack && (
        <button
          type="button"
          className="ete-book-close"
          onClick={onCloseTrack}
          aria-label="Close reading view"
        >
          <X size={19} />
          <span>CLOSE FILE</span>
        </button>
      )}
    </div>
  )
}
