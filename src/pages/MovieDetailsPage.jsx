import { useEffect, useState } from 'react'
import {
  IonButton,
  IonContent,
  IonIcon,
  IonPage,
  IonSpinner,
} from '@ionic/react'
import { heart, heartOutline, star } from 'ionicons/icons'
import { useParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/session'
import { addFavorite, removeFavorite, watchFavorites } from '../services/favorites'
import { getMovieDetails, getPosterUrl } from '../services/tmdb'

function MovieDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [movie, setMovie] = useState(null)
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getMovieDetails(id)
      .then((details) => {
        if (active) setMovie(details)
      })
      .catch((movieError) => {
        if (active) setError(movieError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    return watchFavorites(user.uid, setFavorites, (favoriteError) => {
      setError(favoriteError.message)
    })
  }, [user.uid])

  const isFavorite = favorites.some((favorite) => favorite.id === Number(id))

  async function toggleFavorite() {
    setBusy(true)
    setError('')
    try {
      if (isFavorite) await removeFavorite(user.uid, movie.id)
      else await addFavorite(user.uid, movie)
    } catch (favoriteError) {
      setError(favoriteError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <IonPage>
      <PageHeader title="Movie details" backHref="/tabs/movies" />
      <IonContent fullscreen>
        <div className="page-container">
          {loading ? (
            <div className="loading-section"><IonSpinner color="primary" /></div>
          ) : !movie ? (
            <EmptyState
              icon={heartOutline}
              title="Movie unavailable"
              description={error || 'The movie could not be loaded.'}
            />
          ) : (
            <>
              <img
                className="movie-backdrop"
                src={getPosterUrl(movie.backdropPath || movie.posterPath, 'w780')}
                alt={`${movie.title} artwork`}
                onError={(event) => {
                  event.currentTarget.src = '/no-poster.svg'
                }}
              />
              <section className="movie-details">
                <p className="eyebrow">{movie.releaseDate?.slice(0, 4) || 'UNKNOWN YEAR'}</p>
                <h1>{movie.title}</h1>
                <p className="movie-rating">
                  <IonIcon icon={star} /> {Number(movie.voteAverage).toFixed(1)} / 10
                </p>
                <div className="chip-list">
                  {movie.genres.map((genre) => (
                    <span className="tag" key={genre}>{genre}</span>
                  ))}
                </div>
                <p className="movie-overview">{movie.overview}</p>
                <h2>Main cast</h2>
                <p className="movie-cast">
                  {movie.actors.length ? movie.actors.join(', ') : 'Cast unavailable.'}
                </p>
                {error && <p className="form-error">{error}</p>}
                <IonButton expand="block" onClick={toggleFavorite} disabled={busy}>
                  <IonIcon slot="start" icon={isFavorite ? heart : heartOutline} />
                  {isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                </IonButton>
              </section>
            </>
          )}
        </div>
      </IonContent>
    </IonPage>
  )
}

export default MovieDetailsPage
