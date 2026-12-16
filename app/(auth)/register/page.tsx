'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { GraduationCap, Loader2, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [loading, setLoading] = useState(false)

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password.length < 6) { toast.error('La contraseña debe tener al menos 6 caracteres'); return }
    setLoading(true)
    const res = await fetch('/api/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
    })
    if (!res.ok) {
      setLoading(false)
      toast.error((await res.json()).error ?? 'Error al registrarse')
      return
    }
    await signIn('credentials', { email: form.email, password: form.password, redirect: false })
    toast.success('¡Bienvenido a Língua Viva!')
    router.push('/portal')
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
          <h1 className="text-2xl font-bold text-slate-900 mt-6">Crea tu cuenta</h1>
          <p className="text-slate-500 text-sm mt-1">Empieza a aprender portugués hoy</p>
        </div>
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-100 border border-slate-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nombre completo</label>
              <input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Tu nombre"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <input type="email" required value={form.email} onChange={e => set('email', e.target.value)} placeholder="tu@email.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Teléfono (opcional)</label>
              <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 809 000 0000"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Contraseña</label>
              <input type="password" required value={form.password} onChange={e => set('password', e.target.value)} placeholder="Mínimo 6 caracteres"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 transition-all" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2 mt-2">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Creando cuenta...</> : 'Crear cuenta gratis'}
            </button>
          </form>
        </div>
        <p className="text-center text-sm text-slate-500 mt-6">
          ¿Ya tienes cuenta?{' '}
          <Link href="/login" className="font-semibold text-green-700 hover:text-green-900">Inicia sesión</Link>
        </p>
      </div>
    </div>
  )
}
