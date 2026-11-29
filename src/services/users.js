import {
  collection,
  collectionGroup,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firebase'

export async function getUserProfile(userId) {
  const snapshot = await getDoc(doc(db, 'users', userId))
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}

export function watchUserProfile(userId, callback, onError) {
  return onSnapshot(
    doc(db, 'users', userId),
    (snapshot) => {
      callback(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null)
    },
    onError,
  )
}

export function watchUsers(callback, onError) {
  return onSnapshot(
    collection(db, 'users'),
    (snapshot) => {
      callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })))
    },
    onError,
  )
}

export async function getAllUsers() {
  const snapshot = await getDocs(collection(db, 'users'))
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}

export async function getAllFavorites() {
  const snapshot = await getDocs(collectionGroup(db, 'favorites'))
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
    userId: item.ref.parent.parent.id,
  }))
}

export function updateUserStatus(userId, active) {
  return updateDoc(doc(db, 'users', userId), { active })
}
