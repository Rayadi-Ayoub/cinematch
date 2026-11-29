import { useState } from 'react';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonPage,
  IonSpinner,
  useIonViewWillEnter,
} from '@ionic/react';
import { peopleOutline, refreshOutline } from 'ionicons/icons';
import EmptyState from '../components/EmptyState';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/session';
import { getAllFavorites, getAllUsers } from '../services/users';
import { calculateCompatibility } from '../utils/matching';
import { getFavorites } from '../services/favorites';

function MatchesPage() {
  const { user: currentUser } = useAuth();
  const [matches, setMatches] = useState([]);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadMatches() {
    setLoading(true);
    setError('');

    try {
      const users = await getAllUsers();
      const activeUsers = users.filter((user) => user.active !== false);

      const usersWithFavorites = await Promise.all(
        activeUsers.map(async (user) => ({
          user,
          favorites: await getFavorites(user.id),
        })),
      );

      const currentEntry = usersWithFavorites.find(
        (entry) => entry.user.id === currentUser.uid,
      );

      const currentFavorites = currentEntry?.favorites || [];
      setFavoriteCount(currentFavorites.length);

      const compatibleUsers = usersWithFavorites
        .filter((entry) => entry.user.id !== currentUser.uid)
        .map((entry) => ({
          user: entry.user,
          ...calculateCompatibility(currentFavorites, entry.favorites),
        }))
        .filter((match) => match.score > 75)
        .sort((first, second) => second.score - first.score);

      setMatches(compatibleUsers);
    } catch (matchError) {
      setError(matchError.message);
    } finally {
      setLoading(false);
    }
  }

  useIonViewWillEnter(() => {
    loadMatches();
  });

  return (
    <IonPage>
      <PageHeader title="Movie matches" />
      <IonContent fullscreen>
        <div className="page-container">
          <div className="section-title">
            <h2>People like you</h2>
            <IonButton
              fill="clear"
              size="small"
              aria-label="Refresh matches"
              onClick={loadMatches}
              disabled={loading}
            >
              <IonIcon icon={refreshOutline} />
            </IonButton>
          </div>
          <p className="page-description">
            Common movies 40% · Genres 25% · Actors 20% · Release years 15%
          </p>
          {error && <p className="form-error">{error}</p>}
          {loading ? (
            <div className="loading-section">
              <IonSpinner color="primary" />
            </div>
          ) : favoriteCount === 0 ? (
            <EmptyState
              icon={peopleOutline}
              title="Add favorites to find matches"
              description="Your movie preferences are used to calculate compatibility with other users."
            />
          ) : matches.length === 0 ? (
            <EmptyState
              icon={peopleOutline}
              title="No matches above 75%"
              description="Add more favorites or check back when other movie fans join."
            />
          ) : (
            <div className="match-list">
              {matches.map((match) => (
                <article className="match-card" key={match.user.id}>
                  <img src={match.user.photoURL || '/no-avatar.svg'} alt="" />
                  <div className="match-content">
                    <div className="match-heading">
                      <h2>
                        {match.user.firstName} {match.user.lastName}
                      </h2>
                      <strong>{match.score}%</strong>
                    </div>
                    <p>
                      {match.commonMovies.length} common{' '}
                      {match.commonMovies.length === 1 ? 'movie' : 'movies'}
                    </p>
                    {match.commonGenres.length > 0 && (
                      <small>
                        Genres: {match.commonGenres.slice(0, 4).join(', ')}
                      </small>
                    )}
                    {match.commonActors.length > 0 && (
                      <small>
                        Actors: {match.commonActors.slice(0, 3).join(', ')}
                      </small>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
}

export default MatchesPage;
