'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { GraduationCap, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const res = await signIn('credentials', { ...form, redirect: false })
    setLoading(false)
    if (res?.ok) {
      toast.success('¡Bienvenido!')
      router.push('/portal')
    } else {
      toast.error('Email o contraseña incorrectos')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-amber-50 flex items-center justify-center p-4">
      <Link href="/" className="fixed top-5 left-5 flex items-center gap-1.5 text-sm text-slate-500 hover:text-green-700 transition-colors bg-white/80 backdrop-blur px-3 py-2 rounded-xl border border-slate-200 shadow-sm">
        <ArrowLeft size={14} /> Inicio
      </Link>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex flex-col items-center gap-1">
            <div className="w-12 h-12 rounded-2xl bg-green-700 flex items-center justify-center shadow-lg shadow-green-200">
              <GraduationCap size={24} className="text-white" />
            </div>
            <span className="font-extrabold text-green-900 text-lg leading-none mt-1">Língua Viva</span>
            <span className="text-[9px] text-amber-600 font-bold uppercase tracking-widest">Academy</span>
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mt-6">Inicia sesión</h1>
          <p className="text-slate-500 text-sm mt-1">Accede a tu cuenta de estudiante</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-100 border border-slate-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <input type="email" required value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="tu@email.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Contraseña</label>
              <div className="relative">
                <input type={show ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Entrando...</> : 'Iniciar sesión'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="text-xs text-slate-400 mb-3 font-semibold text-center uppercase tracking-wider">Cuentas demo</div>
            <div className="space-y-2 text-xs text-slate-500">
              <button onClick={() => setForm({ email: 'estudiante@demo.com', password: 'student123' })}
                className="w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-green-50 hover:text-green-700 transition-colors">
                👨‍🎓 Estudiante: estudiante@demo.com / student123
              </button>
              <button onClick={() => setForm({ email: 'admin@linguaviva.com', password: 'admin123' })}
                className="w-full text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-amber-50 hover:text-amber-700 transition-colors">
                ⚙️ Admin: admin@linguaviva.com / admin123
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          ¿No tienes cuenta?{' '}
          <Link href="/register" className="font-semibold text-green-700 hover:text-green-900">Inscríbete aquí</Link>
        </p>
      </div>
    </div>
  )
}
