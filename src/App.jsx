import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from '@ionic/react'
import { IonReactRouter } from '@ionic/react-router'
import {
  filmOutline,
  heartOutline,
  peopleOutline,
  personOutline,
} from 'ionicons/icons'
import { Navigate, Route } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AdminPage from './pages/AdminPage'
import FavoritesPage from './pages/FavoritesPage'
import LoginPage from './pages/LoginPage'
import MatchesPage from './pages/MatchesPage'
import MovieDetailsPage from './pages/MovieDetailsPage'
import MoviesPage from './pages/MoviesPage'
import ProfilePage from './pages/ProfilePage'
import RegisterPage from './pages/RegisterPage'

setupIonicReact()

function AppTabs() {
  return (
    <IonTabs>
      <IonRouterOutlet>
        <Route path="/tabs/movies" element={<MoviesPage />} />
        <Route path="/tabs/favorites" element={<FavoritesPage />} />
        <Route path="/tabs/matches" element={<MatchesPage />} />
        <Route path="/tabs/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/tabs/movies" replace />} />
      </IonRouterOutlet>

      <IonTabBar slot="bottom">
        <IonTabButton tab="movies" href="/tabs/movies">
          <IonIcon icon={filmOutline} />
          <IonLabel>Movies</IonLabel>
        </IonTabButton>
        <IonTabButton tab="favorites" href="/tabs/favorites">
          <IonIcon icon={heartOutline} />
          <IonLabel>Favorites</IonLabel>
        </IonTabButton>
        <IonTabButton tab="matches" href="/tabs/matches">
          <IonIcon icon={peopleOutline} />
          <IonLabel>Matches</IonLabel>
        </IonTabButton>
        <IonTabButton tab="profile" href="/tabs/profile">
          <IonIcon icon={personOutline} />
          <IonLabel>Profile</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  )
}

function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute admin>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/movie/:id"
            element={
              <ProtectedRoute>
                <MovieDetailsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tabs/*"
            element={
              <ProtectedRoute>
                <AppTabs />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/tabs/movies" replace />} />
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  )
}

export default App
