import { db } from '@/lib/db'
import { Calendar } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AsistenciaPage() {
  const sessions = await db.classSession.findMany({
    orderBy: { scheduledAt: 'desc' },
    take: 20,
    include: {
      course: { select: { title: true, level: true } },
      teacher: { select: { name: true } },
      _count: { select: { attendances: true } },
    },
  })

  const statusColor = (s: string) => ({ scheduled: 'bg-blue-50 text-blue-700', live: 'bg-green-50 text-green-700', completed: 'bg-slate-100 text-slate-600', cancelled: 'bg-red-50 text-red-700' })[s] ?? 'bg-slate-100 text-slate-600'
  const statusLabel = (s: string) => ({ scheduled: 'Programada', live: 'En vivo', completed: 'Completada', cancelled: 'Cancelada' })[s] ?? s

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Asistencia</h1>
          <p className="text-slate-500 text-sm mt-0.5">Gestión de clases en vivo y asistencia</p>
        </div>
        <button className="bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          + Programar clase
        </button>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Clase', 'Curso', 'Profesor', 'Fecha', 'Duración', 'Asistentes', 'Estado'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {sessions.map(s => (
              <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-3.5 text-sm font-medium text-slate-900 max-w-xs truncate">{s.title}</td>
                <td className="px-5 py-3.5 text-xs text-slate-500 max-w-xs truncate">{s.course.title}</td>
                <td className="px-5 py-3.5 text-xs text-slate-500">{s.teacher.name}</td>
                <td className="px-5 py-3.5 text-xs text-slate-400">
                  {new Date(s.scheduledAt).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })}
                  <br />
                  <span className="text-slate-300">{new Date(s.scheduledAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</span>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-400">{s.durationMin} min</td>
                <td className="px-5 py-3.5 text-xs text-slate-500">{s._count.attendances}</td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor(s.status)}`}>{statusLabel(s.status)}</span>
                </td>
              </tr>
            ))}
            {sessions.length === 0 && (
              <tr><td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-400">Sin clases programadas</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
