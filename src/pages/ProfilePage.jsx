import { useState } from 'react'
import { IonButton, IonContent, IonPage } from '@ionic/react'
import { useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/session'

function ProfilePage() {
  const { profile, logout } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleLogout() {
    setBusy(true)
    setError('')
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (logoutError) {
      setError(logoutError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <IonPage>
      <PageHeader title="Profile" />
      <IonContent fullscreen>
        <div className="page-container">
          <div className="profile-card">
            <img
              className="profile-picture"
              src={profile.photoURL || '/no-avatar.svg'}
              alt={`${profile.firstName}'s profile`}
            />
            <span className="tag">{profile.role === 'admin' ? 'Administrator' : 'Movie fan'}</span>
            <h1>{profile.firstName} {profile.lastName}</h1>
            <p>{profile.email}</p>
            <small>Age: {profile.age}</small>
            <div className="profile-actions">
              {profile.role === 'admin' && (
                <IonButton routerLink="/admin" fill="outline">
                  Open admin dashboard
                </IonButton>
              )}
              <IonButton onClick={handleLogout} disabled={busy}>
                {busy ? 'Logging out…' : 'Log out'}
              </IonButton>
            </div>
            {error && <p className="form-error">{error}</p>}
          </div>
        </div>
      </IonContent>
    </IonPage>
  )
}

export default ProfilePage
