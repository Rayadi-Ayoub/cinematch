import { useEffect, useState } from 'react'
import {
  IonContent,
  IonPage,
  IonSearchbar,
  IonSpinner,
} from '@ionic/react'
import { filmOutline } from 'ionicons/icons'
import EmptyState from '../components/EmptyState'
import MovieCard from '../components/MovieCard'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/session'
import { addFavorite, removeFavorite, watchFavorites } from '../services/favorites'
import { getDatabaseMovies } from '../services/movies'
import { getPopularMovies, searchMovies } from '../services/tmdb'

function MoviesPage() {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [movies, setMovies] = useState([])
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [pendingId, setPendingId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')
      try {
        const searchTerm = query.trim().toLowerCase()
        const [databaseMovies, tmdbMovies] = await Promise.all([
          getDatabaseMovies(),
          searchTerm ? searchMovies(query) : getPopularMovies(),
        ])
        const localMovies = searchTerm
          ? databaseMovies.filter((movie) =>
              movie.title.toLowerCase().includes(searchTerm),
            )
          : databaseMovies
        const results = [...localMovies, ...tmdbMovies].filter(
          (movie, index, list) =>
            list.findIndex((item) => String(item.id) === String(movie.id)) === index,
        )
        if (active) setMovies(results)
      } catch (movieError) {
        if (active) setError(movieError.message)
      } finally {
        if (active) setLoading(false)
      }
    }, query ? 400 : 0)

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  useEffect(() => {
    return watchFavorites(user.uid, setFavorites, (favoriteError) => {
      setError(favoriteError.message)
    })
  }, [user.uid])

  async function toggleFavorite(movie) {
    setPendingId(movie.id)
    setError('')
    try {
      if (favorites.some((favorite) => favorite.id === movie.id)) {
        await removeFavorite(user.uid, movie.id)
      } else {
        await addFavorite(user.uid, movie)
      }
    } catch (favoriteError) {
      setError(favoriteError.message)
    } finally {
      setPendingId(null)
    }
  }

  return (
    <IonPage>
      <PageHeader title="CineMatch" />
      <IonContent fullscreen>
        <div className="page-container">
          <section className="hero-section compact-hero">
            <p className="eyebrow">DISCOVER. SAVE. CONNECT.</p>
            <h1>
              Find your next <span>favorite film.</span>
            </h1>
          </section>

          <IonSearchbar
            className="movie-search"
            placeholder="Search movies"
            value={query}
            onIonInput={(event) => setQuery(event.detail.value)}
          />

          <div className="section-title">
            <h2>{query.trim() ? 'Search results' : 'Popular movies'}</h2>
            <span className="tag">TMDB</span>
          </div>

          {error && <p className="form-error">{error}</p>}
          {loading ? (
            <div className="loading-section"><IonSpinner color="primary" /></div>
          ) : movies.length === 0 ? (
            <EmptyState
              icon={filmOutline}
              title="No movies found"
              description="Try another title or check your TMDB configuration."
            />
          ) : (
            <div className="movie-grid">
              {movies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  isFavorite={favorites.some((favorite) => favorite.id === movie.id)}
                  onToggleFavorite={toggleFavorite}
                  busy={pendingId === movie.id}
                />
              ))}
            </div>
          )}
          <p className="tmdb-note">
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
        </div>
      </IonContent>
    </IonPage>
  )
}

export default MoviesPage
