import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import { User, Mail, BookOpen, Award, Calendar, Shield } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function PortalPerfilPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      enrollments: {
        include: { course: { select: { title: true, level: true } } },
        orderBy: { createdAt: 'desc' },
      },
      certificates: { orderBy: { issuedAt: 'desc' } },
      progress: { select: { id: true } },
    },
  })

  if (!user) redirect('/login')

  const initials = user.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() ?? '??'
  const memberSince = new Date(user.createdAt).toLocaleDateString('es', { month: 'long', year: 'numeric' })

  const levelLabel = (l: string) => ({
    a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', c1: 'C1', c2: 'C2', business: 'Business',
  })[l] ?? l.toUpperCase()

  const levelColor = (l: string) => ({
    a1: 'bg-green-100 text-green-700', a2: 'bg-green-200 text-green-800',
    b1: 'bg-blue-100 text-blue-700', b2: 'bg-blue-200 text-blue-800',
    c1: 'bg-purple-100 text-purple-700', c2: 'bg-purple-200 text-purple-800',
    business: 'bg-amber-100 text-amber-700',
  })[l] ?? 'bg-slate-100 text-slate-600'

  const statusColor = (s: string) => ({ active: 'bg-green-100 text-green-700', completed: 'bg-blue-100 text-blue-700', paused: 'bg-amber-100 text-amber-700' })[s] ?? 'bg-slate-100 text-slate-600'
  const statusLabel = (s: string) => ({ active: 'Activo', completed: 'Completado', paused: 'Pausado' })[s] ?? s

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Mi perfil</h1>

      {/* Profile card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-start gap-5">
          <div className="w-16 h-16 rounded-2xl bg-green-700 flex items-center justify-center text-white text-xl font-bold shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
            <div className="flex items-center gap-1.5 text-slate-400 text-sm mt-1">
              <Mail size={13} />
              <span>{user.email}</span>
            </div>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Calendar size={12} />
                <span>Miembro desde {memberSince}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <Shield size={12} />
                <span className="capitalize">{user.role}</span>
              </div>
            </div>
          </div>
          <button className="text-xs font-semibold text-green-700 hover:text-green-900 border border-green-200 hover:border-green-300 px-3 py-2 rounded-lg transition-colors shrink-0">
            Editar perfil
          </button>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
          {[
            { icon: BookOpen, label: 'Cursos inscritos', value: user.enrollments.length },
            { icon: Award, label: 'Certificados', value: user.certificates.length },
            { icon: User, label: 'Lecciones vistas', value: user.progress.length },
          ].map(s => (
            <div key={s.label} className="text-center">
              <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center mx-auto mb-2">
                <s.icon size={16} className="text-green-700" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* My courses */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">Mis cursos</h2>
        </div>
        {user.enrollments.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-slate-400">No estás inscrito en ningún curso todavía.</div>
        ) : (
          <div className="divide-y divide-slate-50">
            {user.enrollments.map(e => (
              <div key={e.id} className="px-5 py-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center shrink-0">
                  <BookOpen size={16} className="text-green-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{e.course.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${levelColor(e.course.level)}`}>
                      {levelLabel(e.course.level)}
                    </span>
                    <span className="text-xs text-slate-400 capitalize">{e.status}</span>
                  </div>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor(e.status)}`}>
                  {statusLabel(e.status)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Change password section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">Seguridad</h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-500 mb-1 block">Contraseña actual</label>
            <input type="password" placeholder="••••••••" disabled
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-400 bg-slate-50 cursor-not-allowed" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Nueva contraseña</label>
              <input type="password" placeholder="••••••••" disabled
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-400 bg-slate-50 cursor-not-allowed" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500 mb-1 block">Confirmar contraseña</label>
              <input type="password" placeholder="••••••••" disabled
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-400 bg-slate-50 cursor-not-allowed" />
            </div>
          </div>
          <p className="text-xs text-slate-400">La edición de perfil y cambio de contraseña estará disponible próximamente.</p>
        </div>
      </div>
    </div>
  )
}
