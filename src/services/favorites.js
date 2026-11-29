import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import { getMovieDetails } from './tmdb';

export function watchFavorites(userId, callback, onError) {
  return onSnapshot(
    collection(db, 'users', userId, 'favorites'),
    (snapshot) => {
      callback(snapshot.docs.map((item) => ({ ...item.data() })));
    },
    onError,
  );
}
export async function getFavorites(userId) {
  const snapshot = await getDocs(collection(db, 'users', userId, 'favorites'));

  return snapshot.docs.map((item) => ({
    ...item.data(),
    userId,
  }));
}

export async function addFavorite(userId, movie) {
  const completeMovie =
    movie.genres?.length && movie.actors?.length
      ? movie
      : await getMovieDetails(movie.id);

  const favorite = {
    userId,
    id: completeMovie.id,
    title: completeMovie.title,
    overview: completeMovie.overview,
    posterPath: completeMovie.posterPath,
    backdropPath: completeMovie.backdropPath,
    releaseDate: completeMovie.releaseDate,
    voteAverage: completeMovie.voteAverage,
    genres: completeMovie.genres || [],
    actors: completeMovie.actors || [],
    createdAt: serverTimestamp(),
  };

  await setDoc(
    doc(db, 'users', userId, 'favorites', String(completeMovie.id)),
    favorite,
  );
}

export function removeFavorite(userId, movieId) {
  return deleteDoc(doc(db, 'users', userId, 'favorites', String(movieId)));
}
