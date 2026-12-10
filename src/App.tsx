
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import AboutSection from './components/about/AboutSection'
import TimelineSection from './components/timeline/TimelineSection'
import TracksSection from './components/tracks/TracksSection'
import RegistrationPage from './components/registration/RegistrationPage'
import {
  Crosshair,
  Menu,
  X,
  ChevronRight,
  Radar,
} from 'lucide-react'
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

  // Detect whether the mobile or desktop video should be used.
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
        // Autoplay may be restricted by the browser.
      })
    }
  }, [isMobileViewport])

  const scrollToSection = (section: string) => {
    document.getElementById(section.toLowerCase())?.scrollIntoView({
      behavior: 'smooth',
    })

    setMenuOpen(false)
  }

  const skipIntro = () => {
    setIntroVisible(false)
  }

  const openRegistration = () => {
    setShowRegistration(true)
    setMenuOpen(false)

    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const closeRegistration = () => {
    setShowRegistration(false)

    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  if (showRegistration) {
    return <RegistrationPage onBack={closeRegistration} />
  }

  return (
    <main className="ete-site">

      {/* MOBILE HERO POSITIONING */}
      <style>{`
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
          }

          .hero .hero-copy {
            position: absolute;
            top: clamp(165px, 18vh, 220px);
            left: clamp(22px, 5vw, 40px);
            width: min(88%, 560px);
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            text-align: left;
            pointer-events: none;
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
            font-size: clamp(9px, 2.4vw, 12px);
            letter-spacing: 0.2em;
          }

          .hero .hero-title {
            font-size: clamp(52px, 13vw, 78px);
            line-height: 0.95;
            margin-top: 14px;
            margin-bottom: 12px;
          }

          .hero .hero-operation {
            font-size: clamp(19px, 5vw, 29px);
            line-height: 1.2;
            margin-top: 8px;
          }

          .hero .hero-tagline {
            font-size: clamp(9px, 2.4vw, 12px);
            line-height: 1.7;
            letter-spacing: 0.12em;
            max-width: 360px;
            margin-top: 13px;
          }

          .hero .hero-buttons {
            position: absolute;
            left: clamp(22px, 5vw, 40px);
            bottom: clamp(125px, 22vh, 205px);
            width: min(88%, 520px);
            display: flex;
            flex-direction: row;
            flex-wrap: wrap;
            align-items: stretch;
            justify-content: flex-start;
            gap: 12px;
            margin: 0;
            pointer-events: auto;
          }

          .hero .hero-buttons button {
            flex: 1 1 175px;
            min-width: 0;
            justify-content: center;
            font-size: clamp(10px, 2.5vw, 13px);
            padding: 15px 12px;
          }

          .hero .hero-buttons button svg {
            flex-shrink: 0;
          }

          .hero .scroll-indicator {
            z-index: 6;
          }

          .hero .skip-intro {
            z-index: 7;
          }
        }

        @media (max-width: 380px) {
          .hero .hero-copy {
            top: 155px;
            width: 90%;
          }

          .hero .hero-title {
            font-size: 49px;
          }

          .hero .hero-operation {
            font-size: 18px;
          }

          .hero .hero-tagline {
            font-size: 9px;
          }

          .hero .hero-buttons {
            bottom: 120px;
          }

          .hero .hero-buttons button {
            flex-basis: 100%;
            padding: 13px 10px;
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
          <a className="brand" href="#home" aria-label="ETE 007 Home">
            <div className="brand-logo">
              ETE<span>007</span>
            </div>

            <div className="brand-divider" />

            <div className="brand-description">
              <strong>Ease The Error</strong>
              <span>7th Edition</span>
            </div>
          </a>

          <nav className="desktop-nav">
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
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </header>

        {/* MOBILE NAVIGATION */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              className="mobile-nav"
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

          {/* UPPER-LEFT TEXT GROUP */}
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
                  alt="007 pistol logo"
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

          {/* LOWER-LEFT ACTION BUTTONS */}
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
