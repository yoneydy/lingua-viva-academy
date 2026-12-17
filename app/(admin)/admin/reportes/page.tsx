import { db } from '@/lib/db'
import { TrendingUp, Users, BookOpen, DollarSign, Download, BarChart3 } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function ReportesPage() {
  const [
    totalStudents,
    totalEnrollments,
    activeEnrollments,
    completedEnrollments,
    totalPayments,
    paidPayments,
    courses,
    recentPayments,
    studentsByMonth,
  ] = await Promise.all([
    db.user.count({ where: { role: 'student' } }),
    db.enrollment.count(),
    db.enrollment.count({ where: { status: 'active' } }),
    db.enrollment.count({ where: { status: 'completed' } }),
    db.payment.count(),
    db.payment.aggregate({ where: { status: 'paid' }, _sum: { amount: true }, _count: true }),
    db.course.findMany({
      where: { published: true },
      include: { _count: { select: { enrollments: true } } },
      orderBy: { createdAt: 'asc' },
    }),
    db.payment.findMany({
      where: { status: 'paid' },
      orderBy: { paidAt: 'desc' },
      take: 10,
      include: { user: { select: { name: true } }, enrollment: { include: { course: { select: { title: true } } } } },
    }),
    db.enrollment.findMany({ orderBy: { createdAt: 'asc' } }),
  ])

  const totalRevenue = paidPayments._sum.amount ?? 0
  const avgRevenue = paidPayments._count > 0 ? totalRevenue / paidPayments._count : 0

  // Group enrollments by month for the chart data
  const monthMap: Record<string, number> = {}
  studentsByMonth.forEach(e => {
    const key = new Date(e.createdAt).toLocaleDateString('es', { month: 'short', year: '2-digit' })
    monthMap[key] = (monthMap[key] ?? 0) + 1
  })
  const monthEntries = Object.entries(monthMap).slice(-6)
  const maxEnroll = Math.max(1, ...monthEntries.map(([, v]) => v))

  const levelColor = (l: string) => ({
    a1: 'bg-green-500', a2: 'bg-green-600', b1: 'bg-blue-500', b2: 'bg-blue-600',
    c1: 'bg-purple-500', c2: 'bg-purple-600', business: 'bg-amber-500',
  })[l] ?? 'bg-slate-400'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reportes</h1>
          <p className="text-slate-500 text-sm mt-0.5">Métricas y estadísticas de la academia</p>
        </div>
        <button className="bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2">
          <Download size={15} /> Exportar
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Total estudiantes', value: totalStudents, sub: `${activeEnrollments} activos`, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
          { icon: BookOpen, label: 'Inscripciones', value: totalEnrollments, sub: `${completedEnrollments} completadas`, color: 'text-green-600', bg: 'bg-green-50 border-green-100' },
          { icon: DollarSign, label: 'Ingresos totales', value: `US$${totalRevenue.toFixed(2)}`, sub: `${paidPayments._count} pagos`, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-100' },
          { icon: TrendingUp, label: 'Ticket promedio', value: `US$${avgRevenue.toFixed(2)}`, sub: 'por inscripción', color: 'text-purple-600', bg: 'bg-purple-50 border-purple-100' },
        ].map(k => (
          <div key={k.label} className={`rounded-2xl border p-5 ${k.bg}`}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${k.bg}`}>
              <k.icon size={18} className={k.color} />
            </div>
            <p className={`text-2xl font-bold ${k.color}`}>{k.value}</p>
            <p className="text-xs font-semibold text-slate-600 mt-0.5">{k.label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Enrollments by month */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 size={16} className="text-green-700" />
            <h2 className="text-sm font-semibold text-slate-700">Inscripciones por mes</h2>
          </div>
          {monthEntries.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">Sin datos</p>
          ) : (
            <div className="flex items-end gap-3 h-32">
              {monthEntries.map(([month, count]) => (
                <div key={month} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-600">{count}</span>
                  <div
                    className="w-full bg-green-600 rounded-t-md transition-all"
                    style={{ height: `${(count / maxEnroll) * 96}px` }}
                  />
                  <span className="text-[10px] text-slate-400">{month}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Courses by enrollment */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-5">
            <BookOpen size={16} className="text-green-700" />
            <h2 className="text-sm font-semibold text-slate-700">Inscripciones por curso</h2>
          </div>
          <div className="space-y-3">
            {courses.map(c => {
              const pct = totalEnrollments > 0 ? Math.round((c._count.enrollments / Math.max(1, ...courses.map(x => x._count.enrollments))) * 100) : 0
              return (
                <div key={c.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-600 font-medium truncate max-w-[200px]">{c.title}</span>
                    <span className="text-xs font-bold text-slate-500">{c._count.enrollments}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${levelColor(c.level)}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
            {courses.length === 0 && <p className="text-xs text-slate-400 text-center py-4">Sin cursos publicados</p>}
          </div>
        </div>
      </div>

      {/* Recent payments table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">Historial de pagos reciente</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Estudiante', 'Curso', 'Monto', 'Fecha', 'Estado'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {recentPayments.map(p => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-3 text-sm font-semibold text-slate-900">{p.user.name}</td>
                <td className="px-5 py-3 text-xs text-slate-500">{p.enrollment.course.title}</td>
                <td className="px-5 py-3 text-sm font-bold text-green-700">US${p.amount.toFixed(2)}</td>
                <td className="px-5 py-3 text-xs text-slate-400">
                  {p.paidAt ? new Date(p.paidAt).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                </td>
                <td className="px-5 py-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${p.status === 'paid' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                    {p.status === 'paid' ? 'Pagado' : p.status}
                  </span>
                </td>
              </tr>
            ))}
            {recentPayments.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-400">Sin pagos registrados</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
