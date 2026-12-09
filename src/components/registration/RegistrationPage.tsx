
import { useState, type FormEvent } from 'react'
import { ArrowLeft, Crosshair, Shield, FileText } from 'lucide-react'
import './RegistrationPage.css'

interface RegistrationPageProps {
  onBack: () => void
}

interface MemberFieldsProps {
  index: number
  isLeader?: boolean
}

const departments = [
  'AD',
  'AE',
  'BT',
  'CE',
  'CH',
  'CS',
  'EC',
  'EE',
  'IT',
  'ME',
  'MN',
  'MR',
]

const academicYears = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
]

function MemberFields({ index, isLeader = false }: MemberFieldsProps) {
  const memberNumber = String(index + 1).padStart(2, '0')
  const prefix = `member-${index}`

  return (
    <section className="registration-member">
      <div className="member-heading">
        <div>
          <span className="document-label">
            PERSONNEL FILE / {memberNumber}
          </span>
          <h3>{isLeader ? 'TEAM LEADER' : `TEAM MEMBER ${memberNumber}`}</h3>
        </div>

        {isLeader && (
          <span className="leader-stamp">TEAM LEADER</span>
        )}
      </div>

      <div className="registration-fields">
        <div className="registration-field field-full">
          <label htmlFor={`${prefix}-name`}>FULL NAME *</label>
          <input
            id={`${prefix}-name`}
            name={`members[${index}][fullName]`}
            type="text"
            placeholder="Enter full name"
            autoComplete="name"
            required
          />
        </div>

        <div className="registration-field">
          <label htmlFor={`${prefix}-email`}>COLLEGE EMAIL ID *</label>
          <input
            id={`${prefix}-email`}
            name={`members[${index}][email]`}
            type="email"
            placeholder="name@college.edu"
            autoComplete="email"
            required
          />
        </div>

        <div className="registration-field">
          <label htmlFor={`${prefix}-phone`}>MOBILE NUMBER *</label>
          <input
            id={`${prefix}-phone`}
            name={`members[${index}][phone]`}
            type="tel"
            placeholder="10-digit mobile number"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            autoComplete="tel"
            title="Enter a valid 10-digit mobile number"
            required
          />
        </div>

        <div className="registration-field">
          <label htmlFor={`${prefix}-year`}>ACADEMIC YEAR *</label>
          <select
            id={`${prefix}-year`}
            name={`members[${index}][academicYear]`}
            defaultValue=""
            required
          >
            <option value="" disabled>
              Select academic year
            </option>
            {academicYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div className="registration-field">
          <label htmlFor={`${prefix}-department`}>DEPARTMENT *</label>
          <select
            id={`${prefix}-department`}
            name={`members[${index}][department]`}
            defaultValue=""
            required
          >
            <option value="" disabled>
              Select department
            </option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  )
}

function RegistrationPage({ onBack }: RegistrationPageProps) {
  const [teamSize, setTeamSize] = useState<5 | 6>(5)
const [submissionMessage, setSubmissionMessage] = useState('')
const [isSubmitting, setIsSubmitting] = useState(false)
const [registeredTeamId, setRegisteredTeamId] = useState('')

  
const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault()

  if (isSubmitting) return

  setIsSubmitting(true)
  setSubmissionMessage('')
  setRegisteredTeamId('')

  try {
    const form = event.currentTarget
    const formData = new FormData(form)

    const members = Array.from(
      { length: teamSize },
      (_, index) => ({
        fullName: String(
          formData.get(`members[${index}][fullName]`) || ''
        ),
        email: String(
          formData.get(`members[${index}][email]`) || ''
        ),
        phone: String(
          formData.get(`members[${index}][phone]`) || ''
        ),
        academicYear: String(
          formData.get(`members[${index}][academicYear]`) || ''
        ),
        department: String(
          formData.get(`members[${index}][department]`) || ''
        ),
      })
    )

    const payload = {
      teamName: String(formData.get('teamName') || ''),
      members,
    }

    const endpoint = import.meta.env.VITE_GOOGLE_SCRIPT_URL

    if (!endpoint) {
      throw new Error('Registration service is not configured.')
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
    })

    const result = await response.json()

    if (!result.success) {
      throw new Error(result.message || 'Registration failed.')
    }

    setRegisteredTeamId(result.teamId)
    setSubmissionMessage(
      'MISSION ACCEPTED — Your team registration was successful.'
    )

    form.reset()
    setTeamSize(5)

  } catch (error) {
    console.error('Registration submission error:', error)

    setSubmissionMessage(
      error instanceof Error
        ? error.message
        : 'Unable to complete registration. Please try again.'
    )

  } finally {
    setIsSubmitting(false)
  }
}


  return (
    <main className="registration-page">
      <div className="registration-background" />

      <div className="registration-container">
        {/* TOP NAVIGATION */}
        <header className="registration-topbar">
          <button
            type="button"
            className="registration-back"
            onClick={onBack}
          >
            <ArrowLeft size={17} />
            RETURN TO HEADQUARTERS
          </button>

          <div className="registration-brand">
            ETE <span>007</span>
          </div>

          <span className="registration-classification">
            RESTRICTED ACCESS
          </span>
        </header>

        {/* DOCUMENT HEADER */}
        <div className="registration-document">
          <div className="document-topline">
            <span>FODSE / SVCE</span>
            <span>OPERATION: INNOVATION</span>
            <span>ETE — 007</span>
          </div>

          <div className="registration-title-area">
            <span className="document-label">
              CLASSIFIED PERSONNEL ENROLMENT
            </span>

            <h1>MISSION REGISTRATION</h1>

            <p>
              Your mission begins with your team. Submit the
              details of every operative assigned to this operation.
            </p>

            <div className="confidential-stamp">
              CONFIDENTIAL
            </div>
          </div>

          <div className="document-divider" />

          {/* REGISTRATION FORM */}
          <form onSubmit={handleSubmit}>
            {/* TEAM INFORMATION */}
            <section className="registration-section">
              <div className="registration-section-heading">
                <div className="section-heading-icon">
                  <FileText size={19} />
                </div>

                <div>
                  <span className="document-label">
                    DOSSIER / SECTION 01
                  </span>
                  <h2>TEAM INFORMATION</h2>
                </div>
              </div>

              <div className="registration-fields">
                <div className="registration-field field-full">
                  <label htmlFor="team-name">TEAM NAME *</label>
                  <input
                    id="team-name"
                    name="teamName"
                    type="text"
                    placeholder="Enter your team name"
                    required
                  />
                </div>

                <div className="registration-field field-full">
                  <label htmlFor="team-size">
                    TEAM SIZE (INCLUDING TEAM LEADER) *
                  </label>

                  <select
                    id="team-size"
                    value={teamSize}
                    onChange={(event) => {
                      setTeamSize(Number(event.target.value) as 5 | 6)
                      setSubmissionMessage('')
                    }}
                    required
                  >
                    <option value={5}>5 Members</option>
                    <option value={6}>6 Members</option>
                  </select>

                  <span className="field-note">
                    Select the total number of participants in your team.
                  </span>
                </div>
              </div>
            </section>

            <div className="document-divider" />

            {/* TEAM LEADER */}
            <section className="registration-section">
              <div className="registration-section-heading">
                <div className="section-heading-icon">
                  <Shield size={19} />
                </div>

                <div>
                  <span className="document-label">
                    DOSSIER / SECTION 02
                  </span>
                  <h2>TEAM LEADER DETAILS</h2>
                </div>
              </div>

              <MemberFields index={0} isLeader />
            </section>

            <div className="document-divider" />

            {/* OTHER TEAM MEMBERS */}
            <section className="registration-section">
              <div className="registration-section-heading">
                <div className="section-heading-icon">
                  <Crosshair size={19} />
                </div>

                <div>
                  <span className="document-label">
                    DOSSIER / SECTION 03
                  </span>
                  <h2>TEAM MEMBER DETAILS</h2>
                </div>
              </div>

              {Array.from({ length: teamSize - 1 }, (_, index) => (
                <div className="member-entry" key={index}>
                  <MemberFields index={index + 1} />
                </div>
              ))}
            </section>

            <div className="document-divider" />

            {/* DECLARATION */}
            <section className="registration-declaration">
              <span className="document-label">
                FINAL VERIFICATION
              </span>

              <label className="declaration-checkbox">
                <input
                  type="checkbox"
                  name="declaration"
                  required
                />

                <span>
                  I confirm that the information provided above is
                  accurate and that all listed team members are aware
                  of this registration.
                </span>
              </label>
            </section>

            {/* SUBMIT */}
            <div className="registration-submit-area">
              <span className="submit-classification">
                END OF PERSONNEL DOSSIER
              </span>

              <button
  type="submit"
  className="registration-submit"
  disabled={isSubmitting}
>
  {isSubmitting ? 'TRANSMITTING DOSSIER...' : 'SUBMIT MISSION DOSSIER'}
  <Crosshair size={18} />
</button>

              {submissionMessage && (
  <div className="registration-message" role="status">
    <p>{submissionMessage}</p>

    {registeredTeamId && (
      <p>
        YOUR TEAM ID: <strong>{registeredTeamId}</strong>
      </p>
    )}
  </div>
)}
            </div>
          </form>

          {/* DOCUMENT FOOTER */}
          <footer className="registration-footer">
            <span>FODSE • SRI VENKATESWARA COLLEGE OF ENGINEERING</span>
            <span>ETE 007 / CLASSIFIED DOCUMENT</span>
          </footer>
        </div>
      </div>
    </main>
  )
}

export default RegistrationPage
