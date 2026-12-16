import { db } from '@/lib/db'
import { formatDate } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export default async function InscripcionesPage() {
  const enrollments = await db.enrollment.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true, level: true } },
    },
  })

  const statusColor = (s: string) => ({ active: 'bg-green-50 text-green-700', completed: 'bg-blue-50 text-blue-700', suspended: 'bg-red-50 text-red-700', pending: 'bg-amber-50 text-amber-700' })[s] ?? 'bg-slate-100 text-slate-600'
  const statusLabel = (s: string) => ({ active: 'Activo', completed: 'Completado', suspended: 'Suspendido', pending: 'Pendiente' })[s] ?? s

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inscripciones</h1>
          <p className="text-slate-500 text-sm mt-0.5">{enrollments.length} inscripciones registradas</p>
        </div>
        <button className="bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          + Nueva inscripción
        </button>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Estudiante', 'Curso', 'Nivel', 'Estado', 'Fecha inicio'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {enrollments.map(e => (
              <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-3.5">
                  <p className="text-sm font-medium text-slate-900">{e.user.name}</p>
                  <p className="text-xs text-slate-400">{e.user.email}</p>
                </td>
                <td className="px-5 py-3.5 text-sm text-slate-600 max-w-xs truncate">{e.course.title}</td>
                <td className="px-5 py-3.5">
                  <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{e.course.level.toUpperCase()}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor(e.status)}`}>{statusLabel(e.status)}</span>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-400">{formatDate(e.createdAt)}</td>
              </tr>
            ))}
            {enrollments.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-400">Sin inscripciones</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
