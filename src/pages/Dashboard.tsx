import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { supabase } from '../lib/supabase'

export default function Dashboard() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  async function handleSignOut() {
    setError('')
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) {
      setError('Não foi possível sair agora. Tente novamente.')
      return
    }
    navigate('/login', { replace: true })
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F3EEE5] p-6 text-[#342638]">
      <h1 className="text-3xl font-semibold">Seu espaço AGENDLY</h1>
      <p>Você entrou como {session?.user.email}.</p>
      {error && <p role="alert">{error}</p>}
      <button onClick={handleSignOut} className="rounded-lg bg-[#342638] px-5 py-3 text-white">Sair</button>
    </main>
  )
}
