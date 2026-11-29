import { useEffect, useRef, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../services/firebase'
import { loginUser, logoutUser, registerUser } from '../services/auth'
import { watchUserProfile } from '../services/users'
import { AuthContext } from './session'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const registering = useRef(false)

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      if (registering.current) return
      setUser(currentUser)
      setLoading(true)

      if (!currentUser) {
        setProfile(null)
        setLoading(false)
      }
    })
  }, [])

  useEffect(() => {
    if (!user) return

    return watchUserProfile(
      user.uid,
      (currentProfile) => {
        if (!currentProfile || currentProfile.active === false) {
          setUser(null)
          setProfile(null)
          setLoading(false)
          logoutUser()
          return
        }
        setProfile(currentProfile)
        setLoading(false)
      },
      () => {
        setUser(null)
        setProfile(null)
        setLoading(false)
        logoutUser()
      },
    )
  }, [user])

  async function login(email, password) {
    const result = await loginUser(email, password)
    setUser(result.user)
    setProfile(result.profile)
  }

  async function register(details) {
    registering.current = true
    try {
      const result = await registerUser(details)
      setUser(result.user)
      setProfile(result.profile)
    } finally {
      registering.current = false
      setLoading(false)
    }
  }

  async function logout() {
    await logoutUser()
    setUser(null)
    setProfile(null)
  }

  const value = { user, profile, loading, login, register, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
