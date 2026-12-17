import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { redirect } from 'next/navigation'
import { Award, Download, ExternalLink, Lock } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function PortalCertificadosPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  const [certs, enrollments] = await Promise.all([
    db.certificate.findMany({
      where: { userId: session.user.id },
      orderBy: { issuedAt: 'desc' },
    }),
    db.enrollment.findMany({
      where: { userId: session.user.id },
      include: { course: { select: { title: true, level: true, imageUrl: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  const levelColor = (l: string) => ({
    a1: 'bg-green-100 text-green-700', a2: 'bg-green-200 text-green-800',
    b1: 'bg-blue-100 text-blue-700', b2: 'bg-blue-200 text-blue-800',
    c1: 'bg-purple-100 text-purple-700', c2: 'bg-purple-200 text-purple-800',
    business: 'bg-amber-100 text-amber-700',
  })[l] ?? 'bg-slate-100 text-slate-600'

  const levelLabel = (l: string) => ({
    a1: 'A1 – Principiante', a2: 'A2 – Elemental', b1: 'B1 – Intermedio',
    b2: 'B2 – Intermedio alto', c1: 'C1 – Avanzado', c2: 'C2 – Maestría', business: 'Business',
  })[l] ?? l.toUpperCase()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mis certificados</h1>
        <p className="text-slate-500 text-sm mt-0.5">Tus logros y reconocimientos de Língua Viva Academy</p>
      </div>

      {certs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Award size={28} className="text-green-600" />
          </div>
          <h2 className="text-lg font-semibold text-slate-700 mb-2">Aún no tienes certificados</h2>
          <p className="text-sm text-slate-400 max-w-sm mx-auto">
            Completa un curso al 100% para recibir tu certificado de finalización oficial.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {certs.map(c => (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-6 relative overflow-hidden">
              {/* decorative corner */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-green-50 rounded-bl-[60px] -mr-6 -mt-6" />
              <Award size={22} className="absolute top-5 right-5 text-green-600" />

              <div className="mb-4">
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${levelColor(c.level)}`}>
                  {c.level.toUpperCase()}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1">{c.courseTitle}</h3>
              <p className="text-xs text-slate-500 mb-1">{levelLabel(c.level)}</p>
              <p className="text-xs text-slate-400 mb-5">
                Emitido el {new Date(c.issuedAt).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>

              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1.5 text-xs font-semibold bg-green-700 hover:bg-green-800 text-white px-3 py-2 rounded-lg transition-colors">
                  <Download size={12} /> Descargar PDF
                </button>
                <button className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 border border-slate-200 hover:border-slate-300 px-3 py-2 rounded-lg transition-colors">
                  <ExternalLink size={12} /> Verificar
                </button>
              </div>

              <p className="text-[9px] text-slate-300 font-mono mt-3">{c.hash}</p>
            </div>
          ))}
        </div>
      )}

      {/* Active courses (not yet certified) */}
      {enrollments.filter(e => e.status !== 'completed').length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-slate-700 mb-3">Cursos en progreso</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enrollments.filter(e => e.status !== 'completed').map(e => (
              <div key={e.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 opacity-70">
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
                  <Lock size={18} className="text-slate-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">{e.course.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Completa el curso para obtener tu certificado</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 inline-block ${levelColor(e.course.level)}`}>
                    {e.course.level.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
