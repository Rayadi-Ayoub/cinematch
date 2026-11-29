import { useEffect, useState } from 'react'
import { IonContent, IonPage, IonSpinner } from '@ionic/react'
import { heartOutline } from 'ionicons/icons'
import EmptyState from '../components/EmptyState'
import MovieCard from '../components/MovieCard'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/session'
import { removeFavorite, watchFavorites } from '../services/favorites'

function FavoritesPage() {
  const { user } = useAuth()
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [pendingId, setPendingId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    return watchFavorites(
      user.uid,
      (movies) => {
        setFavorites(movies)
        setLoading(false)
      },
      (favoriteError) => {
        setError(favoriteError.message)
        setLoading(false)
      },
    )
  }, [user.uid])

  async function removeMovie(movie) {
    setPendingId(movie.id)
    setError('')
    try {
      await removeFavorite(user.uid, movie.id)
    } catch (favoriteError) {
      setError(favoriteError.message)
    } finally {
      setPendingId(null)
    }
  }

  return (
    <IonPage>
      <PageHeader title="Favorites" />
      <IonContent fullscreen>
        <div className="page-container">
          <div className="section-title">
            <h2>My collection</h2>
            <span className="counter-badge">
              {favorites.length} {favorites.length === 1 ? 'movie' : 'movies'}
            </span>
          </div>
          {error && <p className="form-error">{error}</p>}
          {loading ? (
            <div className="loading-section"><IonSpinner color="primary" /></div>
          ) : favorites.length === 0 ? (
            <EmptyState
              icon={heartOutline}
              title="No favorites yet"
              description="Use the heart button on any movie to add it to your collection."
            />
          ) : (
            <div className="movie-grid">
              {favorites.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  isFavorite
                  onToggleFavorite={removeMovie}
                  busy={pendingId === movie.id}
                />
              ))}
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  )
}

export default FavoritesPage
