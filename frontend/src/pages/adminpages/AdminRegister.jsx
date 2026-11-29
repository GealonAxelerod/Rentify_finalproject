import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { useAdmin } from '../../contexts/AdminContext'
import RentifyLogo from '../../components/RentifyLogo'
import './Admin.css'

export default function AdminRegister() {
  const { isAdmin, adminRegister } = useAdmin()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Already signed in as admin? Go straight to the admin area.
  if (isAdmin) return <Navigate to="/admin" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!termsAccepted) {
      setError('Please accept the admin terms to create your account.')
      return
    }
    setIsSubmitting(true)
    try {
      await adminRegister({ name, email, password })
      // On success, isAdmin becomes true and the redirect above runs.
    } catch (registerError) {
      setError(registerError.message || 'Unable to create the admin account. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-main admin-login-page">
      <Link className="admin-login-brand" to="/">
        <span className="admin-brand-mark"><RentifyLogo size={36} /></span>
        <span>Rentify</span>
        <span className="admin-badge">ADMIN</span>
      </Link>

      <div className="auth-content">
        <header className="auth-heading">
          <span className="auth-eyebrow">ADMIN AREA</span>
          <h2>Create admin account</h2>
          <p>Register to manage users, listings, and bookings.</p>
        </header>

        <section className="auth-card">
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="admin-register-name">Full name</label>
              <div className="auth-input-wrap">
                <UserRound aria-hidden="true" />
                <input
                  className="auth-input"
                  id="admin-register-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Rivera"
                  value={name}
                  onChange={(event) => { setName(event.target.value); setError('') }}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="admin-register-email">Admin email</label>
              <div className="auth-input-wrap">
                <Mail aria-hidden="true" />
                <input
                  className="auth-input"
                  id="admin-register-email"
                  type="email"
                  autoComplete="username"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => { setEmail(event.target.value); setError('') }}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="admin-register-password">Password</label>
              <div className="auth-input-wrap">
                <LockKeyhole aria-hidden="true" />
                <input
                  className="auth-input"
                  id="admin-register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  minLength={6}
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); setError('') }}
                  required
                />
                <button
                  className="auth-password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((visible) => !visible)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label className="auth-checkbox" htmlFor="admin-register-terms">
                <input
                  id="admin-register-terms"
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(event) => { setTermsAccepted(event.target.checked); setError('') }}
                />
                <span>I understand this demo admin account runs only in my browser and is not real security.</span>
              </label>
            </div>

            {error && <div className="auth-error" role="alert">{error}</div>}

            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              <ShieldCheck size={17} aria-hidden="true" />
              {isSubmitting ? 'Creating account…' : 'Create admin account'}
            </button>
          </form>
        </section>

        <div className="admin-demo-note" role="note">
          <strong>Demo only.</strong> Registration runs in your browser and is not
          real security. New accounts can sign in on this device via the admin
          sign in page.
        </div>

        <div className="auth-footer">
          <Link to="/admin/login">← Already have an admin account? Sign in</Link>
        </div>
      </div>
    </div>
  )
}
