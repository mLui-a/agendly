import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      setMessage(error
        ? 'Não foi possível enviar o e-mail. Confira o endereço e tente novamente.'
        : 'Se este e-mail estiver cadastrado, você receberá um link para redefinir sua senha.')
    } catch {
      setMessage('Não foi possível enviar o e-mail agora. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F3EEE5] p-6">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-[#342638]">Recuperar senha</h1>
        <p className="mt-2 text-sm text-gray-500">Informe seu e-mail para receber um link de redefinição.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm text-[#342638]">
            E-mail
            <input required autoComplete="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-[#D7A64A]" />
          </label>
          <button disabled={loading} className="w-full rounded-lg bg-[#342638] p-3 font-medium text-white disabled:opacity-50">
            {loading ? 'Enviando...' : 'Enviar link'}
          </button>
        </form>
        {message && <p role="status" className="mt-4 text-sm text-[#342638]">{message}</p>}
        <Link to="/login" className="mt-6 inline-block text-sm font-medium text-[#342638] underline">Voltar ao login</Link>
      </section>
    </main>
  )
}
