import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import { supabase } from '../lib/supabase'

export default function Auth() {
  const navigate = useNavigate()
  const location = useLocation()
  const { session } = useAuth()
  const [isSignUp, setIsSignUp] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (session) navigate('/dashboard', { replace: true })
  }, [session, navigate])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        })
        if (error) throw error

        setMessage(
          data.session
            ? 'Cadastro realizado com sucesso!'
            : 'Cadastro realizado! Confira seu e-mail para confirmar a conta.'
        )
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error

        const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname
        navigate(destination || '/dashboard', { replace: true })
      }
    } catch {
      setMessage(isSignUp
        ? 'Não foi possível criar a conta. Confira os dados e tente novamente.'
        : 'E-mail ou senha inválidos. Confira os dados e tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F3EEE5] p-6">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <p className="text-sm font-medium tracking-[0.3em] text-[#D7A64A]">AGENDLY</p>
          <h1 className="mt-4 text-3xl text-[#342638]">
            {isSignUp ? 'Crie sua conta' : 'Bem-vindo de volta'}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {isSignUp ? 'Comece a organizar seu negócio.' : 'Entre para acessar seu espaço de trabalho.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <label className="block text-sm text-[#342638]">
              Nome completo
              <input required autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-[#D7A64A]" placeholder="Seu nome" />
            </label>
          )}
          <label className="block text-sm text-[#342638]">
            E-mail
            <input required autoComplete="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-[#D7A64A]" placeholder="seu@email.com" />
          </label>
          <label className="block text-sm text-[#342638]">
            Senha
            <input required minLength={6} autoComplete={isSignUp ? 'new-password' : 'current-password'} type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-[#D7A64A]" placeholder="Mínimo de 6 caracteres" />
          </label>
          <button disabled={loading} type="submit" className="w-full rounded-lg bg-[#342638] p-3 font-medium text-white transition hover:bg-[#49374F] disabled:opacity-50">
            {loading ? 'Aguarde...' : isSignUp ? 'Criar conta' : 'Entrar'}
          </button>
        </form>

        {!isSignUp && (
          <div className="mt-4 text-right text-sm">
            <Link to="/forgot-password" className="font-medium text-[#342638] underline">Esqueci minha senha</Link>
          </div>
        )}
        {message && <p role="status" className="mt-4 text-center text-sm text-[#342638]">{message}</p>}

        <p className="mt-6 text-center text-sm text-gray-500">
          {isSignUp ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}{' '}
          <button type="button" onClick={() => { setIsSignUp(!isSignUp); setMessage('') }} className="font-semibold text-[#342638] underline">
            {isSignUp ? 'Fazer login' : 'Cadastre-se'}
          </button>
        </p>
      </section>
    </main>
  )
}
