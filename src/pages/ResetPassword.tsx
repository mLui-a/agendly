import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    if (password !== confirmation) {
      setMessage('As senhas não conferem.')
      return
    }
    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      navigate('/dashboard', { replace: true })
    } catch {
      setMessage('Não foi possível atualizar a senha. Solicite um novo link e tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F3EEE5] p-6">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#342638]">Criar nova senha</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm text-[#342638]">
            Nova senha
            <input required minLength={6} autoComplete="new-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-[#D7A64A]" />
          </label>
          <label className="block text-sm text-[#342638]">
            Confirmar nova senha
            <input required minLength={6} autoComplete="new-password" type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-[#D7A64A]" />
          </label>
          <button disabled={loading} className="w-full rounded-lg bg-[#342638] p-3 font-medium text-white disabled:opacity-50">
            {loading ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>
        {message && <p role="alert" className="mt-4 text-sm text-[#342638]">{message}</p>}
      </section>
    </main>
  )
}
