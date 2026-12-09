
import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, X } from 'lucide-react'
import type { Track } from './trackData'
import './BookReadingView.css'

interface BookReadingViewProps {
  track: Track
  onClose: () => void
}

export default function BookReadingView({
  track,
  onClose,
}: BookReadingViewProps) {
  const [activeProblem, setActiveProblem] = useState(0)

  const problem = track.problems[activeProblem]

  const goToPrevious = () => {
    setActiveProblem((current) =>
      current === 0 ? track.problems.length - 1 : current - 1,
    )
  }

  const goToNext = () => {
    setActiveProblem((current) =>
      current === track.problems.length - 1 ? 0 : current + 1,
    )
  }

  if (!problem) return null

  return (
    <div
      className="ete-reading-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ete-reading-title"
    >
      <div className="ete-reading-toolbar">
        <button
          className="ete-reading-back"
          type="button"
          onClick={onClose}
        >
          <ArrowLeft size={16} />
          <span>BACK TO TRACKS</span>
        </button>

        <div className="ete-reading-edition">
          ETE 007 <span>/</span> TRACK DOSSIER
        </div>

        <button
          className="ete-reading-close"
          type="button"
          onClick={onClose}
          aria-label="Close reading view"
        >
          <X size={19} />
        </button>
      </div>

      <div className="ete-reading-content">
        <header className="ete-reading-header">
          <div className="ete-reading-kicker">
            <span className="ete-reading-kicker-line" />
            TRACK {track.number} / {track.subtitle}
          </div>

          <h2 id="ete-reading-title">{track.title}</h2>
          <p>{track.description}</p>
        </header>

        <div className="ete-reading-paper">
          <div className="ete-reading-paper-top">
            <div className="ete-reading-paper-label">
              <BookOpen size={15} />
              <span>PROBLEM STATEMENT</span>
            </div>

            <span className="ete-reading-problem-id">{problem.id}</span>
          </div>

          <div className="ete-reading-problem">
            <div className="ete-reading-problem-count">
              CHALLENGE {String(activeProblem + 1).padStart(2, '0')}
              <span> / {String(track.problems.length).padStart(2, '0')}</span>
            </div>

            <h3>{problem.title}</h3>

            <div className="ete-reading-section">
              <span className="ete-reading-section-label">
                THE CHALLENGE
              </span>
              <p>{problem.description}</p>
            </div>

            <div className="ete-reading-objective">
              <span className="ete-reading-section-label">
                YOUR OBJECTIVE
              </span>
              <p>{problem.objective}</p>
            </div>

            <div className="ete-reading-meta">
              <span className="ete-reading-section-label">
                SUGGESTED DIFFICULTY
              </span>
              <span
                className={`ete-reading-difficulty ete-difficulty-${problem.difficulty.toLowerCase()}`}
              >
                {problem.difficulty}
              </span>
            </div>
          </div>

          <div className="ete-reading-paper-footer">
            <span>FODSE · ETE 007</span>
            <span>CLASSIFIED / FOR PARTICIPANTS</span>
          </div>
        </div>

        <div className="ete-reading-navigation">
          <button
            type="button"
            className="ete-reading-nav-button"
            onClick={goToPrevious}
            disabled={track.problems.length <= 1}
          >
            <ArrowLeft size={16} />
            <span>PREVIOUS</span>
          </button>

          <div className="ete-reading-dots" aria-label="Problem statement">
            {track.problems.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={`ete-reading-dot ${index === activeProblem ? 'active' : ''}`}
                onClick={() => setActiveProblem(index)}
                aria-label={`View challenge ${index + 1}`}
                aria-current={index === activeProblem ? 'step' : undefined}
              />
            ))}
          </div>

          <button
            type="button"
            className="ete-reading-nav-button"
            onClick={goToNext}
            disabled={track.problems.length <= 1}
          >
            <span>NEXT</span>
            <ArrowRight size={16} />
          </button>
        </div>

        <p className="ete-reading-disclaimer">
          Illustrative demo problem statements. Official ETE 007 problem
          statements will be announced by the organisers.
        </p>
      </div>
    </div>
  )
}
