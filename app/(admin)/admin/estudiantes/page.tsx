import { db } from '@/lib/db'
import { formatDate } from '@/lib/utils'
import { Users, Search, Mail, Phone } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function StudentsPage() {
  const students = await db.user.findMany({
    where: { role: 'student' },
    orderBy: { createdAt: 'desc' },
    include: {
      enrollments: {
        include: { course: { select: { title: true, level: true } }, payments: { where: { status: 'paid' } } },
      },
    },
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Estudiantes</h1>
          <p className="text-slate-500 text-sm mt-0.5">{students.length} estudiantes registrados</p>
        </div>
        <button className="bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          + Nuevo estudiante
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
          <Search size={15} className="text-slate-400" />
          <span className="text-sm text-slate-400">Buscar estudiante...</span>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Estudiante', 'Contacto', 'Cursos', 'Estado', 'Registro'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {students.map(s => (
              <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-sm font-bold shrink-0">
                      {s.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-400">{s.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500"><Mail size={11} />{s.email}</div>
                    {s.phone && <div className="flex items-center gap-1.5 text-xs text-slate-400"><Phone size={11} />{s.phone}</div>}
                  </div>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1">
                    {s.enrollments.length === 0
                      ? <span className="text-xs text-slate-400">Sin inscripciones</span>
                      : s.enrollments.map(e => (
                          <span key={e.id} className="text-[10px] font-bold bg-green-50 text-green-700 px-2 py-0.5 rounded-full border border-green-100">
                            {e.course.level.toUpperCase()}
                          </span>
                        ))
                    }
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${s.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {s.status === 'active' ? 'Activo' : 'Suspendido'}
                  </span>
                </td>
                <td className="px-5 py-4 text-xs text-slate-400">{formatDate(s.createdAt)}</td>
              </tr>
            ))}
            {students.length === 0 && (
              <tr><td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-400">Sin estudiantes registrados</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
