
import { useState } from 'react'
import BookCarousel3D from './BookCarousel3D'
import BookReadingView from './BookReadingView'
import { tracks } from './trackData'
import type { Track } from './trackData'
import './TracksSection.css'

export default function TracksSection() {
  const [readingTrack, setReadingTrack] = useState<Track | null>(null)

  const handleOpenTrack = (track: Track) => {
    setReadingTrack(track)
  }

  const handleCloseTrack = () => {
    setReadingTrack(null)
  }

  return (
    <section id="tracks" className="ete-tracks-section">
      <div className="ete-tracks-container">
        <header className="ete-tracks-header">
          <div className="ete-tracks-eyebrow">
            <span />
            THE CHALLENGE ARCHIVE
            <span />
          </div>

          <h2>
            EXPLORE THE <em>TRACKS</em>
          </h2>

          <p className="ete-tracks-intro">
            Five domains. Fifteen challenges. One opportunity to build
            something meaningful.
          </p>

          <p className="ete-tracks-instruction">
            SELECT A VOLUME TO ACCESS ITS PROBLEM STATEMENTS
          </p>
        </header>

        <div className="ete-tracks-bookshelf">
          <BookCarousel3D
            tracks={tracks}
            readingTrack={readingTrack}
            onOpenTrack={handleOpenTrack}
            onCloseTrack={handleCloseTrack}
          />
        </div>
      </div>

      {readingTrack && (
        <BookReadingView
          track={readingTrack}
          onClose={handleCloseTrack}
        />
      )}
    </section>
  )
}
