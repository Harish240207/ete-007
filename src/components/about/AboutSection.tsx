
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  ArrowUpRight,
  Award,
  BarChart3,
  CalendarDays,
  Crosshair,
  Globe2,
  GraduationCap,
  Radio,
  ShieldCheck,
  Users,
  Waypoints,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import EarthGlobe from './EarthGlobe'
import './AboutSection.css'

type Edition = {
  id: string
  title: string
  mode: string
  summary: string
  detail: string
  stat?: string
}

const editions: Edition[] = [
  {
    id: '01',
    title: 'ETE 1.0',
    mode: 'ONLINE',
    summary: 'The first edition established the series through online participation.',
    detail:
      'Conducted online, with national and international participation that helped establish FODSE as a technical community and build the reach of the ETE hackathon series.',
  },
  {
    id: '02',
    title: 'ETE 2.0',
    mode: 'ONLINE',
    summary: 'Continued online participation and expanded the series.',
    detail:
      'Conducted online, continuing national and international participation and strengthening the reach of the ETE hackathon series.',
  },
  {
    id: '03',
    title: 'ETE 3.0',
    mode: 'OFFLINE',
    summary: 'The series moved to the SVCE campus.',
    detail:
      'Conducted offline at SVCE, with an emphasis on hands-on innovation, teamwork and real-time problem-solving.',
  },
  {
    id: '04',
    title: 'ETE 4.0',
    mode: 'OFFLINE',
    summary: 'More hands-on innovation and campus engagement.',
    detail:
      'Conducted offline at the SVCE campus, continuing the focus on teamwork, practical innovation and real-time problem-solving.',
  },
  {
    id: '05',
    title: 'ETE 5.0',
    mode: 'HYBRID',
    summary: '100K+ impressions · 210+ participants.',
    detail:
      'The hybrid edition recorded more than 100,000 impressions on Unstop and 210+ participants, with industry support from SurveySparrow and Fateh Education.',
    stat: '100K+ IMPRESSIONS',
  },
  {
    id: '06',
    title: 'ETE 6.0',
    mode: '24 HOURS',
    summary: '31 teams · 150+ participants.',
    detail:
      'A 24-hour hackathon with 31 teams and 150+ participants, bringing together developers, designers and innovators to build full-solution hacks across diverse problem domains.',
    stat: '31 TEAMS / 150+ PARTICIPANTS',
  },
  {
    id: '07',
    title: 'ETE 7.0',
    mode: 'UPCOMING',
    summary: 'The next leap: stronger collaboration and real-world problems.',
    detail:
      'The upcoming edition aims for stronger industry collaboration, higher participation and real-world problem statements.',
    stat: 'OPERATION: INNOVATION',
  },
]

/*
 * Decorative edition bar values.
 * These are visual styling values, not participation statistics.
 */
const editionBars = [
  { label: '1.0', first: 30, second: 24 },
  { label: '2.0', first: 42, second: 34 },
  { label: '3.0', first: 55, second: 44 },
  { label: '4.0', first: 30, second: 23 },
  { label: '5.0', first: 39, second: 32 },
  { label: '6.0', first: 47, second: 37 },
  { label: '7.0', first: 25, second: 17 },
]

function Metric({
  value,
  label,
  icon: Icon,
}: {
  value: string
  label: string
  icon: LucideIcon
}) {
  return (
    <div className="about-metric">
      <Icon size={15} strokeWidth={1.5} aria-hidden="true" />
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

export default function AboutSection() {
  const [selectedEdition, setSelectedEdition] = useState('07')

  const selected =
    editions.find((edition) => edition.id === selectedEdition) ?? editions[6]

  return (
    <section className="about-command" id="about">
      <div className="about-command-inner">

        {/* SECTION HEADER */}
        <header className="about-topbar">
          <div className="about-heading-lockup">
            <span className="about-kicker">
              01 / INTELLIGENCE HEADQUARTERS
            </span>
            <h2>CLUB PROFILE</h2>
          </div>

          <div className="about-topbar-centre">
            <span>ETE 007</span>
            <i aria-hidden="true" />
            <span>FODSE : SVCE</span>
            <i aria-hidden="true" />
            <span>OPERATION: INNOVATION</span>
          </div>

          <div className="about-live-status">
            <span aria-hidden="true" />
            ORGANISATION PROFILE
          </div>
        </header>

        <div className="about-dashboard">

          {/* A / 01 — ORGANISATION DOSSIER */}
          <aside className="about-panel about-profile-panel">

            <div className="panel-heading">
              <span className="panel-index">A / 01</span>
              <h3>ORGANISATION DOSSIER</h3>
            </div>

            {/* NEW RESPONSIVE PROFILE WRAPPER */}
            <div className="profile-overview">

              {/* FODSE IDENTITY */}
              <div className="profile-identity-block">

                <div className="fodse-identity">
                  <div
                    className="fodse-emblem"
                    aria-label="FODSE organisation emblem"
                  >
                    <span className="emblem-corner corner-tl" />
                    <span className="emblem-corner corner-tr" />

                    <img
                      src="/images/fodse-logo.png"
                      alt="FODSE logo"
                      className="fodse-logo-image"
                      draggable={false}
                    />

                    <strong>FODSE</strong>

                    <span className="emblem-caption">
                      SVCE · EST. 2020
                    </span>

                    <span className="emblem-corner corner-bl" />
                    <span className="emblem-corner corner-br" />
                  </div>

                  <div className="fodse-facts">
                    <p>
                      <b aria-hidden="true">»</b>
                      FORUM OF DATA SCIENCE ENTHUSIASTS
                    </p>

                    <p>
                      <b aria-hidden="true">»</b>
                      ESTABLISHED: DEC 06, 2020
                    </p>

                    <p>
                      <b aria-hidden="true">»</b>
                      MEMBERS: <strong>40+</strong>
                    </p>

                    <p>
                      <b aria-hidden="true">»</b>
                      FOCUS: DS, ANALYTICS, ML, AI, STATISTICS
                    </p>
                  </div>
                </div>

              </div>

              {/* IMPACT METRICS + EDITION HIGHLIGHTS */}
              <div className="profile-impact-block">

                <div className="panel-subheading">
                  <BarChart3 size={14} aria-hidden="true" />
                  IMPACT METRICS
                </div>

                <div className="profile-stat-grid">
                  <div>
                    <strong>50+</strong>
                    <span>EVENTS</span>
                  </div>

                  <div>
                    <strong>40+</strong>
                    <span>MEMBERS</span>
                  </div>

                  <div>
                    <strong>5</strong>
                    <span>CORE AREAS</span>
                  </div>
                </div>

                <div className="panel-subheading participation-heading">
                  <Activity size={14} aria-hidden="true" />
                  EDITION HIGHLIGHTS
                </div>

                <div className="highlight-list">

                  <div className="highlight-row">
                    <strong>210+</strong>
                    <span>PARTICIPANTS · ETE 5.0</span>
                  </div>

                  <div className="highlight-row">
                    <strong>150+</strong>
                    <span>PARTICIPANTS · ETE 6.0</span>
                  </div>

                  <div className="highlight-row">
                    <strong>100K+</strong>
                    <span>UNSTOP IMPRESSIONS · ETE 5.0</span>
                  </div>

                </div>

              </div>
            </div>

            {/* OUR MISSION — FULL WIDTH BELOW PROFILE */}
            <div className="mission-note">
              <div className="panel-subheading">
                <Crosshair size={14} aria-hidden="true" />
                OUR MISSION
              </div>

              <div className="mission-note-content">
                <div className="mission-rings" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>

                <p>
                  Convert data into actionable insights. Build skills for a
                  data-driven world, supported by faculty and industry
                  professionals.
                </p>
              </div>
            </div>

          </aside>

          {/* B / 02 — GLOBAL INTELLIGENCE MAP */}
          <div className="about-panel about-globe-panel">

            <div className="globe-panel-top">
              <div>
                <span className="panel-index">B / 02</span>
                <h3>GLOBAL INTELLIGENCE MAP</h3>
              </div>

              <div className="globe-coordinates">
                <Radio size={13} aria-hidden="true" />
                GLOBAL OVERVIEW
              </div>
            </div>

            <EarthGlobe />

            <div className="globe-bottom-info">
              <div>
                <span className="tiny-label">PRIMARY LOCATION</span>
                <strong>INDIA / ASIA PACIFIC</strong>
              </div>

              <div className="globe-bottom-divider" />

              <div>
                <span className="tiny-label">ORGANISATION</span>
                <strong>
                  <i className="status-dot" aria-hidden="true" />
                  FODSE / SVCE
                </strong>
              </div>
            </div>

            <div className="edition-chart">
              <div className="chart-heading">
                <span>ETE SERIES / EDITION INDEX</span>
                <span>01 — 07</span>
              </div>

              <div
                className="edition-bars"
                role="group"
                aria-label="Select an ETE edition"
              >
                {editionBars.map((bar) => {
                  const editionId = String(Number(bar.label)).padStart(2, '0')
                  const isSelected = selectedEdition === editionId

                  return (
                    <button
                      type="button"
                      className={`edition-bar-group ${
                        isSelected ? 'is-selected' : ''
                      }`}
                      key={bar.label}
                      onClick={() => setSelectedEdition(editionId)}
                      aria-label={`View ETE ${bar.label}`}
                      aria-pressed={isSelected}
                    >
                      <span className="bar-pair" aria-hidden="true">
                        <i style={{ height: `${bar.first}px` }} />
                        <i style={{ height: `${bar.second}px` }} />
                      </span>

                      <small>ETE {bar.label}</small>
                    </button>
                  )
                })}
              </div>

              <div className="chart-legend">
                <span>
                  <i aria-hidden="true" />
                  SERIES
                </span>

                <span>
                  <i aria-hidden="true" />
                  EDITION
                </span>
              </div>
            </div>

          </div>

          {/* C / 03 — HACKATHON SERIES */}
          <aside className="about-panel about-archive-panel">

            <div className="panel-heading archive-heading">
              <span className="panel-index">C / 03</span>
              <h3>
                HACKATHON SERIES <em>(ETE)</em>
              </h3>
            </div>

            <p className="archive-intro">
              SEVEN EDITIONS. ONE CONTINUOUS MISSION.
            </p>

            <div className="edition-list">
              {editions.map((edition) => {
                const isSelected = selectedEdition === edition.id

                return (
                  <button
                    type="button"
                    key={edition.id}
                    className={`edition-card ${
                      isSelected ? 'active' : ''
                    }`}
                    onClick={() => setSelectedEdition(edition.id)}
                    aria-expanded={isSelected}
                    aria-controls="edition-detail-panel"
                  >
                    <span className="edition-card-top">
                      <strong>EDITION: {edition.title}</strong>
                      <small>{edition.mode}</small>
                    </span>

                    <span className="edition-summary">
                      {edition.summary}
                    </span>

                    <span className="edition-card-action">
                      {isSelected ? 'SELECTED' : 'VIEW DETAILS'}
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </span>
                  </button>
                )
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                className="edition-detail"
                id="edition-detail-panel"
                key={selected.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2 }}
                aria-live="polite"
              >
                <div className="detail-title">
                  <span>MISSION FILE / {selected.id}</span>
                  <ShieldCheck size={14} aria-hidden="true" />
                </div>

                <strong>
                  {selected.title} — {selected.mode}
                </strong>

                <p>{selected.detail}</p>

                {selected.stat && <small>{selected.stat}</small>}
              </motion.div>
            </AnimatePresence>

          </aside>
        </div>

        {/* OPERATIONAL RECORDS */}
        <footer className="about-metrics-strip">

          <div className="metrics-strip-title">
            <Award size={17} aria-hidden="true" />
            <span>
              OPERATIONAL
              <br />
              RECORD
            </span>
          </div>

          <Metric
            value="40+"
            label="ACTIVE MEMBERS"
            icon={Users}
          />

          <Metric
            value="50+"
            label="EVENTS CONDUCTED"
            icon={CalendarDays}
          />

          <Metric
            value="100K+"
            label="ETE 5.0 IMPRESSIONS"
            icon={BarChart3}
          />

          <Metric
            value="31"
            label="ETE 6.0 TEAMS"
            icon={Waypoints}
          />

          <Metric
            value="150+"
            label="ETE 6.0 PARTICIPANTS"
            icon={GraduationCap}
          />

          <div className="metrics-strip-end">
            <Globe2 size={18} aria-hidden="true" />
            <span>FODSE / SVCE</span>
          </div>

        </footer>

        <div className="about-bottomline">
          <span>FODSE — FORUM OF DATA SCIENCE ENTHUSIASTS</span>
          <span>CLASSIFIED // ETE 007</span>
        </div>

      </div>
    </section>
  )
}
