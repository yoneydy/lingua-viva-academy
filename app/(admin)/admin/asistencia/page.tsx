import { db } from '@/lib/db'
import { MeetingBadge } from '@/components/MeetingBadge'

export const dynamic = 'force-dynamic'

export default async function AsistenciaPage() {
  const sessions = await db.classSession.findMany({
    orderBy: { scheduledAt: 'desc' },
    take: 30,
    include: {
      course: { select: { title: true, level: true } },
      teacher: { select: { name: true } },
      _count: { select: { attendances: true } },
    },
  })

  const statusColor = (s: string) => ({ scheduled: 'bg-blue-50 text-blue-700', live: 'bg-green-50 text-green-700', completed: 'bg-slate-100 text-slate-600', cancelled: 'bg-red-50 text-red-700' })[s] ?? 'bg-slate-100 text-slate-600'
  const statusLabel = (s: string) => ({ scheduled: 'Programada', live: 'En vivo 🔴', completed: 'Completada', cancelled: 'Cancelada' })[s] ?? s

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Asistencia y clases</h1>
          <p className="text-slate-500 text-sm mt-0.5">Gestión de clases en vivo por Zoom y Google Meet</p>
        </div>
        <button className="bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          + Programar clase
        </button>
      </div>

      {/* Platform info */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.498 15.17l-3.09-2.014v.838c0 .67-.543 1.213-1.213 1.213H6.713A1.213 1.213 0 015.5 13.994V9.83c0-.67.543-1.212 1.213-1.212h6.482c.67 0 1.213.543 1.213 1.212v.84l3.09-2.016c.248-.162.502.03.502.323v5.87c0 .292-.254.485-.502.323z"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-blue-900">Zoom</p>
            <p className="text-xs text-blue-600">{sessions.filter(s => s.meetingPlatform === 'zoom').length} clases configuradas</p>
          </div>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center shrink-0">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
              <path d="M22 7.5l-5 3.5V7a1 1 0 00-1-1H3a1 1 0 00-1 1v10a1 1 0 001 1h13a1 1 0 001-1v-4l5 3.5V7.5z" fill="currentColor"/>
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold text-green-900">Google Meet</p>
            <p className="text-xs text-green-600">{sessions.filter(s => s.meetingPlatform === 'meet').length} clases configuradas</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Clase / Curso', 'Profesor', 'Fecha', 'Duración', 'Plataforma', 'Asistentes', 'Estado'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {sessions.map(s => (
              <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold text-slate-900">{s.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.course.title}</p>
                </td>
                <td className="px-5 py-4 text-xs text-slate-500">{s.teacher.name}</td>
                <td className="px-5 py-4">
                  <p className="text-xs text-slate-700 font-medium">
                    {new Date(s.scheduledAt).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Date(s.scheduledAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </td>
                <td className="px-5 py-4 text-xs text-slate-400">{s.durationMin} min</td>
                <td className="px-5 py-4">
                  {s.meetingUrl
                    ? <MeetingBadge url={s.meetingUrl} platform={s.meetingPlatform} size="sm" />
                    : <span className="text-xs text-slate-300 italic">Sin link</span>
                  }
                </td>
                <td className="px-5 py-4 text-xs text-slate-500 text-center">{s._count.attendances}</td>
                <td className="px-5 py-4">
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
