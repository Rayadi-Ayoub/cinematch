import { IonContent, IonPage, IonSpinner } from '@ionic/react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/session'

function ProtectedRoute({ admin = false, children }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <IonPage>
        <IonContent className="loading-page" fullscreen>
          <IonSpinner color="primary" />
        </IonContent>
      </IonPage>
    )
  }

  if (!user || !profile || profile.active === false) {
    return <Navigate to="/login" replace />
  }

  if (admin && profile.role !== 'admin') {
    return <Navigate to="/tabs/profile" replace />
  }

  return children
}

export default ProtectedRoute
