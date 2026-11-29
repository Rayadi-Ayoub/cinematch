import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'
import { db } from './firebase'

export async function getDatabaseMovies() {
  const snapshot = await getDocs(collection(db, 'movies'))
  return snapshot.docs.map((item) => item.data())
}

export async function getMoviesCount() {
  const snapshot = await getDocs(collection(db, 'movies'))
  return snapshot.size
}

export function addMovieToDatabase(movie) {
  return setDoc(doc(db, 'movies', String(movie.id)), {
    ...movie,
    addedAt: serverTimestamp(),
  })
}
