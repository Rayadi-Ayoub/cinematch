import { useEffect, useState } from 'react'
import {
  IonButton,
  IonContent,
  IonInput,
  IonPage,
  IonSpinner,
} from '@ionic/react'
import { peopleOutline } from 'ionicons/icons'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/session'
import { addMovieToDatabase, getMoviesCount } from '../services/movies'
import { getMovieDetails } from '../services/tmdb'
import { updateUserStatus, watchUsers } from '../services/users'

function AdminPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [movieCount, setMovieCount] = useState(0)
  const [movieId, setMovieId] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [statusBusy, setStatusBusy] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    getMoviesCount()
      .then(setMovieCount)
      .catch((countError) => setError(countError.message))

    return watchUsers(
      (registeredUsers) => {
        setUsers(registeredUsers)
        setLoading(false)
      },
      (userError) => {
        setError(userError.message)
        setLoading(false)
      },
    )
  }, [])

  async function handleAddMovie(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    try {
      const movie = await getMovieDetails(movieId.trim())
      await addMovieToDatabase(movie)
      setMovieCount(await getMoviesCount())
      setMessage(`“${movie.title}” was added to the movie database.`)
      setMovieId('')
    } catch (movieError) {
      setError(movieError.message)
    } finally {
      setBusy(false)
    }
  }

  async function toggleUserStatus(user) {
    setStatusBusy(user.id)
    setError('')
    setMessage('')
    try {
      const active = user.active === false
      await updateUserStatus(user.id, active)
      setMessage(`${user.firstName}'s account is now ${active ? 'active' : 'deactivated'}.`)
    } catch (userError) {
      setError(userError.message)
    } finally {
      setStatusBusy(null)
    }
  }

  return (
    <IonPage>
      <PageHeader title="Admin dashboard" backHref="/tabs/profile" />
      <IonContent fullscreen>
        <div className="page-container">
          <div className="section-title">
            <h2>Overview</h2>
            <span className="tag">Administrator</span>
          </div>
          <div className="stats-grid">
            <div className="stat-card">
              <strong>{users.length}</strong>
              <span>Registered users</span>
            </div>
            <div className="stat-card">
              <strong>{movieCount}</strong>
              <span>Movies in database</span>
            </div>
          </div>

          <section className="admin-panel">
            <h2>Add a TMDB movie</h2>
            <p>Enter a numeric movie ID from themoviedb.org.</p>
            <form className="admin-movie-form" onSubmit={handleAddMovie}>
              <IonInput
                className="auth-input"
                type="number"
                label="TMDB movie ID"
                labelPlacement="floating"
                value={movieId}
                onIonInput={(event) => setMovieId(event.detail.value)}
                required
              />
              <IonButton type="submit" disabled={busy || !movieId}>
                {busy ? <IonSpinner name="crescent" /> : 'Add movie'}
              </IonButton>
            </form>
          </section>

          {error && <p className="form-error">{error}</p>}
          {message && <p className="form-success">{message}</p>}

          <div className="section-title users-heading">
            <h2>Registered users</h2>
            <span className="counter-badge">{users.length}</span>
          </div>
          {loading ? (
            <div className="loading-section"><IonSpinner color="primary" /></div>
          ) : users.length === 0 ? (
            <EmptyState
              icon={peopleOutline}
              title="No registered users"
              description="New user profiles will appear here after registration."
            />
          ) : (
            <div className="user-list">
              {[...users]
                .sort((first, second) => first.firstName?.localeCompare(second.firstName))
                .map((user) => {
                  const active = user.active !== false
                  return (
                    <article className="user-row" key={user.id}>
                      <img src={user.photoURL || '/no-avatar.svg'} alt="" />
                      <div className="user-info">
                        <div className="user-name-line">
                          <h3>{user.firstName} {user.lastName}</h3>
                          <span className={active ? 'status-active' : 'status-inactive'}>
                            {active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <p>{user.email}</p>
                        <small>Age: {user.age} · Role: {user.role}</small>
                        <IonButton
                          size="small"
                          fill="outline"
                          color={active ? 'danger' : 'primary'}
                          disabled={user.id === currentUser.uid || statusBusy === user.id}
                          onClick={() => toggleUserStatus(user)}
                        >
                          {statusBusy === user.id
                            ? 'Updating…'
                            : active
                              ? 'Deactivate'
                              : 'Reactivate'}
                        </IonButton>
                      </div>
                    </article>
                  )
                })}
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  )
}

export default AdminPage
