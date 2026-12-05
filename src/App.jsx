import { useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Auth from './Auth'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) return <p>Loading...</p>
  if (!session) return <Auth />

  const name = session.user.user_metadata?.name || session.user.email

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', padding: 16 }}>
      <h2>Hi, {name} 👋</h2>
      <p>You're logged in. Expenses coming next.</p>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
    </div>
  )
}