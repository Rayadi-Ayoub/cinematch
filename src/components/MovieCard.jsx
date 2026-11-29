import {
  IonButton,
  IonCard,
  IonCardContent,
  IonIcon,
} from '@ionic/react'
import { heart, heartOutline, star } from 'ionicons/icons'
import { getPosterUrl } from '../services/tmdb'

function MovieCard({ movie, isFavorite, onToggleFavorite, busy = false }) {
  return (
    <IonCard className="movie-card">
      <div className="movie-poster">
        <img
          src={getPosterUrl(movie.posterPath)}
          alt={`${movie.title} poster`}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = '/no-poster.svg'
          }}
        />
        <IonButton
          className="favorite-toggle"
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          onClick={() => onToggleFavorite(movie)}
          disabled={busy}
        >
          <IonIcon icon={isFavorite ? heart : heartOutline} />
        </IonButton>
      </div>
      <IonCardContent>
        <div className="movie-meta">
          <span>{movie.releaseDate?.slice(0, 4) || 'Unknown'}</span>
          <span>
            <IonIcon icon={star} /> {Number(movie.voteAverage).toFixed(1)}
          </span>
        </div>
        <h2>{movie.title}</h2>
        <IonButton routerLink={`/movie/${movie.id}`} fill="clear" size="small">
          View details
        </IonButton>
      </IonCardContent>
    </IonCard>
  )
}

export default MovieCard
