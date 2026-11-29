import {
  createUserWithEmailAndPassword,
  deleteUser,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { auth, db, storage } from './firebase'
import { getUserProfile } from './users'

const errorMessages = {
  'auth/email-already-in-use': 'An account already exists with this email.',
  'auth/invalid-credential': 'Invalid email or password.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/network-request-failed': 'Check your internet connection and try again.',
  'auth/too-many-requests': 'Too many attempts. Please try again later.',
  'auth/weak-password': 'The password must contain at least 6 characters.',
}

export function getAuthErrorMessage(error) {
  return errorMessages[error.code] || error.message || 'Something went wrong.'
}

export async function loginUser(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password)
  const profile = await getUserProfile(credential.user.uid)

  if (!profile || profile.active === false) {
    await signOut(auth)
    throw new Error('This account is deactivated or its profile is unavailable.')
  }

  return { user: credential.user, profile }
}

export async function registerUser({
  firstName,
  lastName,
  age,
  email,
  password,
  photoBlob,
}) {
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  const userId = credential.user.uid
  const pictureRef = ref(storage, `profilePictures/${userId}/profile.jpg`)
  let pictureUploaded = false

  try {
    await uploadBytes(pictureRef, photoBlob, {
      contentType: photoBlob.type || 'image/jpeg',
    })
    pictureUploaded = true
    const photoURL = await getDownloadURL(pictureRef)

    await updateProfile(credential.user, {
      displayName: `${firstName.trim()} ${lastName.trim()}`,
      photoURL,
    })

    const profile = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      age: Number(age),
      email: email.trim().toLowerCase(),
      photoURL,
      role: 'user',
      active: true,
      createdAt: serverTimestamp(),
    }
    await setDoc(doc(db, 'users', userId), profile)

    return { user: credential.user, profile: { id: userId, ...profile } }
  } catch (error) {
    let cleanupFailed = false
    if (pictureUploaded) {
      await deleteObject(pictureRef).catch(() => {
        cleanupFailed = true
      })
    }
    await deleteUser(credential.user).catch(() => {
      cleanupFailed = true
    })

    if (cleanupFailed) {
      throw new Error(
        'Registration failed and cleanup was incomplete. Please contact the administrator.',
      )
    }
    throw error
  }
}

export function logoutUser() {
  return signOut(auth)
}
