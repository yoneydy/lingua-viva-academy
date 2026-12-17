import { db } from '@/lib/db'
import { Award, Download, Search } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminCertificadosPage() {
  const certs = await db.certificate.findMany({
    orderBy: { issuedAt: 'desc' },
    include: { user: { select: { name: true, email: true } } },
  })

  const enrollments = await db.enrollment.findMany({
    where: { status: 'completed' },
    include: {
      user: { select: { name: true } },
      course: { select: { title: true, level: true } },
    },
  })

  const levelColor = (l: string) => ({
    a1: 'bg-green-100 text-green-700', a2: 'bg-green-200 text-green-800',
    b1: 'bg-blue-100 text-blue-700', b2: 'bg-blue-200 text-blue-800',
    c1: 'bg-purple-100 text-purple-700', c2: 'bg-purple-200 text-purple-800',
    business: 'bg-amber-100 text-amber-700',
  })[l] ?? 'bg-slate-100 text-slate-600'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Certificados</h1>
          <p className="text-slate-500 text-sm mt-0.5">Gestión y emisión de certificados de finalización</p>
        </div>
        <button className="bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2">
          <Award size={15} /> Emitir certificado
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Emitidos', value: certs.length, color: 'text-green-700', bg: 'bg-green-50 border-green-100' },
          { label: 'Cursos completados', value: enrollments.length, color: 'text-blue-700', bg: 'bg-blue-50 border-blue-100' },
          { label: 'Pendientes de emitir', value: Math.max(0, enrollments.length - certs.length), color: 'text-amber-700', bg: 'bg-amber-50 border-amber-100' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl border p-5 ${s.bg}`}>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-sm text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Issued certificates */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">Certificados emitidos</h2>
          <div className="flex items-center gap-1.5 text-slate-400 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
            <Search size={13} />
            <span className="text-xs">Buscar…</span>
          </div>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Estudiante', 'Curso', 'Nivel', 'Fecha de emisión', 'Hash verificación', ''].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {certs.map(c => (
              <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold text-slate-900">{c.user.name}</p>
                  <p className="text-xs text-slate-400">{c.user.email}</p>
                </td>
                <td className="px-5 py-4 text-sm text-slate-700">{c.courseTitle}</td>
                <td className="px-5 py-4">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${levelColor(c.level)}`}>
                    {c.level.toUpperCase()}
                  </span>
                </td>
                <td className="px-5 py-4 text-xs text-slate-500">
                  {new Date(c.issuedAt).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}
                </td>
                <td className="px-5 py-4">
                  <code className="text-[10px] text-slate-400 bg-slate-50 px-2 py-0.5 rounded font-mono">{c.hash.slice(0, 16)}…</code>
                </td>
                <td className="px-5 py-4">
                  <button className="flex items-center gap-1 text-xs text-green-700 hover:text-green-900 font-semibold transition-colors">
                    <Download size={12} /> PDF
                  </button>
                </td>
              </tr>
            ))}
            {certs.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-16 text-center">
                  <Award size={32} className="mx-auto text-slate-200 mb-3" />
                  <p className="text-sm text-slate-400">No hay certificados emitidos todavía</p>
                  <p className="text-xs text-slate-300 mt-1">Los certificados se generan al completar un curso</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Completed enrollments pending certificate */}
      {enrollments.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700">Cursos completados — pendiente de certificado</h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                {['Estudiante', 'Curso', 'Nivel', ''].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {enrollments.map(e => (
                <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-4 text-sm font-semibold text-slate-900">{e.user.name}</td>
                  <td className="px-5 py-4 text-sm text-slate-700">{e.course.title}</td>
                  <td className="px-5 py-4">
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${levelColor(e.course.level)}`}>
                      {e.course.level.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button className="flex items-center gap-1 text-xs text-green-700 hover:text-green-900 font-semibold transition-colors">
                      <Award size={12} /> Emitir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
