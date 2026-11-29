import { useEffect, useState } from 'react'
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonPage,
  IonSpinner,
  useIonRouter,
} from '@ionic/react'
import { filmOutline } from 'ionicons/icons'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/session'
import { getAuthErrorMessage } from '../services/auth'

function LoginPage() {
  const { user, profile, loading, login } = useAuth()
  const { navigateRoot } = useIonRouter()
  const { pathname } = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // Ionic can keep this page mounted while another route is visible.
    if (pathname === '/login' && !loading && user && profile?.active) {
      navigateRoot('/tabs/movies')
    }
  }, [pathname, loading, user, profile, navigateRoot])

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email.trim(), password)
    } catch (loginError) {
      setError(getAuthErrorMessage(loginError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <IonPage>
      <IonContent fullscreen>
        <div className="auth-content">
          <div className="auth-container">
            <div className="auth-brand">
              <IonIcon icon={filmOutline} />
              <span>CINEMATCH</span>
            </div>
            <div className="auth-header">
              <h1>Welcome back</h1>
              <p>Sign in to continue your movie journey.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <IonInput
                className="auth-input"
                type="email"
                label="Email address"
                labelPlacement="floating"
                autocomplete="email"
                value={email}
                onIonInput={(event) => setEmail(event.detail.value)}
                required
              />
              <IonInput
                className="auth-input"
                type="password"
                label="Password"
                labelPlacement="floating"
                autocomplete="current-password"
                value={password}
                onIonInput={(event) => setPassword(event.detail.value)}
                required
              />
              {error && <p className="form-error">{error}</p>}
              <IonButton
                className="auth-submit"
                expand="block"
                type="submit"
                disabled={busy || !email || !password}
              >
                {busy ? <IonSpinner name="crescent" /> : 'Log in'}
              </IonButton>
            </form>

            <p className="auth-switch">
              New to CineMatch? <Link to="/register">Create an account</Link>
            </p>
          </div>
        </div>
      </IonContent>
    </IonPage>
  )
}

export default LoginPage
