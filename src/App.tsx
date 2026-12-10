
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Crosshair,
  Menu,
  X,
  ChevronRight,
  Radar,
} from 'lucide-react'

import AboutSection from './components/about/AboutSection'
import TimelineSection from './components/timeline/TimelineSection'
import TracksSection from './components/tracks/TracksSection'
import RegistrationPage from './components/registration/RegistrationPage'

import './App.css'

const navigation = [
  'ABOUT',
  'TIMELINE',
  'TRACKS',
  'SPONSORS',
  'GALLERY',
  'FAQ',
  'CONTACT',
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [introVisible, setIntroVisible] = useState(true)
  const [showRegistration, setShowRegistration] = useState(false)

  // Detect whether the mobile or desktop background video is required.
  const [isMobileViewport, setIsMobileViewport] = useState(
    () => window.matchMedia('(max-width: 768px)').matches
  )

  const videoRef = useRef<HTMLVideoElement>(null)

  // Listen for viewport changes.
  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)')

    const handleViewportChange = (event: MediaQueryListEvent) => {
      setIsMobileViewport(event.matches)
    }

    mediaQuery.addEventListener('change', handleViewportChange)

    return () => {
      mediaQuery.removeEventListener('change', handleViewportChange)
    }
  }, [])

  // Load and play the appropriate background video.
  useEffect(() => {
    const video = videoRef.current

    if (!video) return

    video.load()

    const playPromise = video.play()

    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Background video playback may be restricted by the browser.
      })
    }
  }, [isMobileViewport])

  // Navigate to a website section.
  const scrollToSection = (section: string) => {
    document.getElementById(section.toLowerCase())?.scrollIntoView({
      behavior: 'smooth',
    })

    setMenuOpen(false)
  }

  // Hide the introductory skip button.
  const skipIntro = () => {
    setIntroVisible(false)
  }

  // Open the registration interface.
  const openRegistration = () => {
    setShowRegistration(true)
    setMenuOpen(false)

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    })
  }

  // Return from registration to the main website.
  const closeRegistration = () => {
    setShowRegistration(false)

    window.scrollTo({
      top: 0,
      behavior: 'instant',
    })
  }

  if (showRegistration) {
    return <RegistrationPage onBack={closeRegistration} />
  }

  return (
    <main className="ete-site">

      {/* HERO POSITIONING AND RESPONSIVE BUTTON SIZING */}
      <style>{`
        /* =========================================
           DESKTOP HERO TEXT — LEFT SIDE MIDDLE
        ========================================= */

        @media (min-width: 769px) {
          .hero .hero-copy {
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
          }
        }

        /* =========================================
           MOBILE HERO POSITIONING
        ========================================= */

        @media (max-width: 768px) {

          .hero .hero-content.hero-content-repositioned {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            max-width: none;
            margin: 0;
            padding: 0;
            display: block;
            transform: none;
            z-index: 5;
            pointer-events: none;
            box-sizing: border-box;
          }

          /* HERO TEXT — PRESERVE EXISTING POSITION */

          .hero .hero-copy {
            position: absolute;
            top: clamp(125px, 14vh, 175px);
            left: clamp(22px, 5vw, 40px);
            width: min(86%, 520px);
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            text-align: left;
            pointer-events: none;
            box-sizing: border-box;
          }

          .hero .hero-eyebrow,
          .hero .hero-title,
          .hero .hero-operation,
          .hero .hero-tagline {
            text-align: left;
            margin-left: 0;
            margin-right: 0;
          }

          .hero .hero-eyebrow {
            font-size: clamp(8px, 2.1vw, 11px);
            letter-spacing: 0.18em;
          }

          .hero .hero-title {
            font-size: clamp(44px, 11vw, 68px);
            line-height: 0.95;
            margin-top: 11px;
            margin-bottom: 9px;
          }

          .hero .hero-operation {
            font-size: clamp(17px, 4.3vw, 25px);
            line-height: 1.2;
            margin-top: 6px;
          }

          .hero .hero-tagline {
            font-size: clamp(8px, 2.1vw, 10.5px);
            line-height: 1.6;
            letter-spacing: 0.1em;
            max-width: 340px;
            margin-top: 10px;
          }

          /* =========================================
             MOBILE BUTTONS — SMALLER AND COMPACT
             Position and alignment are preserved.
          ========================================= */

          .hero .hero-buttons {
            position: absolute;
            left: 0;
            right: 0;
            bottom: clamp(110px, 15vh, 150px);

            width: min(68vw, 280px);
            max-width: calc(100vw - 36px);
            min-width: 0;

            display: flex;
            flex-direction: column;
            flex-wrap: nowrap;
            align-items: stretch;
            justify-content: center;
            gap: 6px;

            margin: 0 auto;
            padding: 0;

            box-sizing: border-box;
            pointer-events: auto;
          }

          .hero .hero-buttons button {
            position: relative;
            flex: 0 1 auto;

            width: 100%;
            min-width: 0;
            max-width: 100%;
            min-height: 34px;

            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;

            padding: 6px 9px;

            font-size: clamp(7px, 1.9vw, 8.5px);
            line-height: 1.2;
            letter-spacing: 0.08em;

            white-space: nowrap;
            box-sizing: border-box;
            overflow: hidden;
          }

          .hero .hero-buttons button svg {
            flex-shrink: 0;
            width: 11px;
            height: 11px;
          }

          .hero .scroll-indicator {
            z-index: 6;
          }

          .hero .skip-intro {
            z-index: 7;
          }
        }

        /* =========================================
           EXTRA SMALL PHONES
        ========================================= */

        @media (max-width: 380px) {

          .hero .hero-copy {
            top: 125px;
            left: 20px;
            width: calc(100% - 40px);
          }

          .hero .hero-title {
            font-size: 43px;
          }

          .hero .hero-operation {
            font-size: 17px;
          }

          .hero .hero-tagline {
            font-size: 8px;
            max-width: 280px;
          }

          /* Smaller buttons for narrow screens */

          .hero .hero-buttons {
            width: min(72vw, 260px);
            max-width: calc(100vw - 32px);
            bottom: 105px;
            gap: 5px;
          }

          .hero .hero-buttons button {
            min-height: 32px;
            padding: 5px 8px;
            font-size: 7.5px;
          }

          .hero .hero-buttons button svg {
            width: 10px;
            height: 10px;
          }
        }
      `}</style>

      {/* CINEMATIC HERO */}
      <section className="hero" id="home">

        {/* RESPONSIVE BACKGROUND VIDEO */}
        <video
          ref={videoRef}
          key={isMobileViewport ? 'mobile-video' : 'desktop-video'}
          className="hero-background"
          src={
            isMobileViewport
              ? '/videos/landing-background-mobile.mp4'
              : '/videos/landing-background.mp4'
          }
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />

        <div className="hero-overlay" />
        <div className="hero-grain" />

        {/* NAVIGATION */}
        <header className="navbar">

          <a
            className="brand"
            href="#home"
            aria-label="ETE 007 Home"
          >
            <div className="brand-logo">
              ETE<span>007</span>
            </div>

            <div className="brand-divider" />

            <div className="brand-description">
              <strong>Ease The Error</strong>
              <span>7th Edition</span>
            </div>
          </a>

          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <button
                key={item}
                onClick={() => scrollToSection(item)}
                className="nav-link"
              >
                {item}
              </button>
            ))}
          </nav>

          <button
            className="register-button"
            onClick={openRegistration}
          >
            <span>REGISTER NOW</span>
            <Crosshair size={17} />
          </button>

          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen((previous) => !previous)}
            aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </header>

        {/* MOBILE NAVIGATION */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="mobile-navigation"
              className="mobile-nav"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
            >
              {navigation.map((item, index) => (
                <motion.button
                  key={item}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                  onClick={() => scrollToSection(item)}
                >
                  {item}
                  <ChevronRight size={15} />
                </motion.button>
              ))}

              <button
                className="mobile-register"
                onClick={openRegistration}
              >
                REGISTER NOW
              </button>
            </motion.nav>
          )}
        </AnimatePresence>

        {/* RADAR */}
        <div className="radar-indicator">
          <Radar size={35} strokeWidth={0.8} />
          <span className="radar-dot" />
        </div>

        {/* HERO CONTENT */}
        <div className="hero-content hero-content-repositioned">

          {/* HERO TEXT */}
          <div className="hero-copy">

            <motion.div
              className="hero-eyebrow"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span>EASE THE ERROR</span>
              <i />
              <span>7TH EDITION</span>
            </motion.div>

            <motion.h1
              className="hero-title"
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              <span className="ete-letters">ETE</span>

              <span className="ete-number">
                <img
                  src="/images/007-logo.png"
                  alt="007 logo"
                  className="007-logo"
                />
              </span>
            </motion.h1>

            <motion.h2
              className="hero-operation"
              initial={{ opacity: 0, x: -25 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.45 }}
            >
              OPERATION: INNOVATION
            </motion.h2>

            <motion.p
              className="hero-tagline"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.7 }}
            >
              YOUR MISSION. YOUR INTELLIGENCE. YOUR INNOVATION.
            </motion.p>

          </div>

          {/* HERO ACTION BUTTONS */}
          <motion.div
            className="hero-buttons"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9 }}
          >
            <button
              className="mission-button"
              onClick={openRegistration}
            >
              <Crosshair size={18} />
              ACCEPT THE MISSION
            </button>

            <button
              className="explore-button"
              onClick={() => scrollToSection('ABOUT')}
            >
              EXPLORE THE OPERATION
              <ChevronRight size={17} />
            </button>
          </motion.div>

        </div>

        {/* RIGHT SIDE INDICATORS */}
        <div className="side-indicators">
          <span />
          <span className="active" />
          <span />
          <span />
        </div>

        {/* SKIP INTRO */}
        <AnimatePresence>
          {introVisible && (
            <motion.button
              className="skip-intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 2 }}
              onClick={skipIntro}
            >
              SKIP INTRO <ChevronRight size={13} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* SCROLL INDICATOR */}
        <div className="scroll-indicator">
          <span>SCROLL TO EXPLORE</span>
          <i />
        </div>

      </section>

      {/* ABOUT — INTELLIGENCE HEADQUARTERS */}
      <AboutSection />

      {/* REMAINING WEBSITE SECTIONS */}
      {navigation.slice(1).map((item, index) => {
        if (item === 'TIMELINE') {
          return <TimelineSection key={item} />
        }

        if (item === 'TRACKS') {
          return <TracksSection key={item} />
        }

        return (
          <section
            className="placeholder-section"
            id={item.toLowerCase()}
            key={item}
          >
            <span>
              {String(index + 2).padStart(2, '0')} / CLASSIFIED SECTION
            </span>

            <h2>{item}</h2>

            <p>Intelligence information is being prepared.</p>
          </section>
        )
      })}

    </main>
  )
}

export default App
