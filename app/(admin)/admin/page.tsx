import { db } from '@/lib/db'
import { formatCurrency } from '@/lib/utils'
import { Users, BookOpen, DollarSign, TrendingUp, Award, Calendar, Clock } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const [students, enrollments, payments, courses] = await Promise.all([
    db.user.count({ where: { role: 'student', status: 'active' } }),
    db.enrollment.count({ where: { status: 'active' } }),
    db.payment.aggregate({ where: { status: 'paid' }, _sum: { amount: true } }),
    db.course.count({ where: { published: true } }),
  ])

  const recentEnrollments = await db.enrollment.findMany({
    take: 8,
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { name: true, email: true } }, course: { select: { title: true, level: true } } },
  })

  const recentPayments = await db.payment.findMany({
    take: 6,
    where: { status: 'paid' },
    orderBy: { paidAt: 'desc' },
    include: { user: { select: { name: true } }, enrollment: { include: { course: { select: { title: true } } } } },
  })

  const totalRevenue = payments._sum.amount ?? 0

  const stats = [
    { label: 'Estudiantes activos', value: students, icon: Users, color: 'bg-blue-500', light: 'bg-blue-50 text-blue-700' },
    { label: 'Inscripciones activas', value: enrollments, icon: BookOpen, color: 'bg-green-500', light: 'bg-green-50 text-green-700' },
    { label: 'Ingresos totales', value: formatCurrency(totalRevenue), icon: DollarSign, color: 'bg-amber-500', light: 'bg-amber-50 text-amber-700' },
    { label: 'Cursos publicados', value: courses, icon: TrendingUp, color: 'bg-purple-500', light: 'bg-purple-50 text-purple-700' },
  ]

  const levelColors: Record<string, string> = {
    A1: 'bg-green-100 text-green-700', A2: 'bg-teal-100 text-teal-700',
    B1: 'bg-blue-100 text-blue-700', B2: 'bg-indigo-100 text-indigo-700',
    C1: 'bg-purple-100 text-purple-700', C2: 'bg-rose-100 text-rose-700',
    business: 'bg-amber-100 text-amber-700',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-0.5">Bienvenido al panel de administración de Língua Viva Academy</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center`}>
                <s.icon size={18} className="text-white" />
              </div>
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Recent enrollments */}
        <div className="bg-white rounded-2xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2"><BookOpen size={15} className="text-green-600" /> Inscripciones recientes</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {recentEnrollments.map(e => (
              <div key={e.id} className="px-5 py-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold shrink-0">
                  {e.user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{e.user.name}</p>
                  <p className="text-xs text-slate-400 truncate">{e.course.title}</p>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${levelColors[e.course.level] ?? 'bg-slate-100 text-slate-600'}`}>
                  {e.course.level.toUpperCase()}
                </span>
              </div>
            ))}
            {recentEnrollments.length === 0 && (
              <div className="px-5 py-10 text-center text-sm text-slate-400">Sin inscripciones aún</div>
            )}
          </div>
        </div>

        {/* Recent payments */}
        <div className="bg-white rounded-2xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2"><DollarSign size={15} className="text-amber-600" /> Pagos recientes</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {recentPayments.map(p => (
              <div key={p.id} className="px-5 py-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 text-xs font-bold shrink-0">
                  {p.user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{p.user.name}</p>
                  <p className="text-xs text-slate-400 truncate">{p.enrollment.course.title}</p>
                </div>
                <span className="text-sm font-bold text-green-700 shrink-0">{formatCurrency(p.amount)}</span>
              </div>
            ))}
            {recentPayments.length === 0 && (
              <div className="px-5 py-10 text-center text-sm text-slate-400">Sin pagos registrados</div>
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Acciones rápidas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Nuevo estudiante', href: '/admin/estudiantes', icon: Users, color: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
            { label: 'Programar clase', href: '/admin/asistencia', icon: Calendar, color: 'bg-green-50 text-green-700 hover:bg-green-100' },
            { label: 'Registrar pago', href: '/admin/pagos', icon: DollarSign, color: 'bg-amber-50 text-amber-700 hover:bg-amber-100' },
            { label: 'Emitir certificado', href: '/admin/certificados', icon: Award, color: 'bg-purple-50 text-purple-700 hover:bg-purple-100' },
          ].map(a => (
            <a key={a.label} href={a.href}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl ${a.color} transition-colors text-center`}>
              <a.icon size={20} />
              <span className="text-xs font-semibold leading-tight">{a.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
