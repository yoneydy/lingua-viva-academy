import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import Link from 'next/link'
import { getLevelLabel, formatCurrency } from '@/lib/utils'
import { BookOpen, Clock, Award, TrendingUp, Play, Calendar, ChevronRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function PortalDashboard() {
  const session = (await getServerSession(authOptions))!

  const enrollments = await db.enrollment.findMany({
    where: { userId: session.user.id, status: 'active' },
    include: {
      course: {
        include: {
          modules: { include: { lessons: { select: { id: true } } } },
        },
      },
    },
  })

  const progress = await db.lessonProgress.findMany({
    where: { userId: session.user.id, completed: true },
    select: { lessonId: true },
  })
  const completedIds = new Set(progress.map(p => p.lessonId))

  const certificates = await db.certificate.count({ where: { userId: session.user.id } })

  const upcoming = await db.classSession.findMany({
    where: { scheduledAt: { gte: new Date() }, status: 'scheduled' },
    orderBy: { scheduledAt: 'asc' },
    take: 3,
    include: { course: { select: { title: true, level: true } } },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">¡Hola, {session!.user.name.split(' ')[0]}! 👋</h1>
        <p className="text-slate-500 text-sm mt-0.5">Continúa tu progreso en portugués</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Cursos activos', value: enrollments.length, icon: BookOpen, color: 'text-green-600 bg-green-50' },
          { label: 'Lecciones completadas', value: completedIds.size, icon: TrendingUp, color: 'text-blue-600 bg-blue-50' },
          { label: 'Certificados', value: certificates, icon: Award, color: 'text-amber-600 bg-amber-50' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
              <s.icon size={18} />
            </div>
            <p className="text-2xl font-extrabold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* My courses */}
      <div className="bg-white rounded-2xl border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900 flex items-center gap-2"><BookOpen size={15} className="text-green-600" /> Mis cursos</h2>
          <Link href="/portal/cursos" className="text-xs text-green-600 hover:text-green-800 font-semibold flex items-center gap-1">
            Ver todos <ChevronRight size={12} />
          </Link>
        </div>
        {enrollments.length === 0 && (
          <div className="p-10 text-center">
            <BookOpen size={32} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No tienes cursos activos</p>
            <Link href="/#cursos" className="mt-3 inline-block text-sm font-semibold text-green-700 hover:text-green-900">Explorar cursos →</Link>
          </div>
        )}
        <div className="divide-y divide-slate-50">
          {enrollments.map(e => {
            const totalLessons = e.course.modules.flatMap(m => m.lessons).length
            const completedInCourse = e.course.modules.flatMap(m => m.lessons).filter(l => completedIds.has(l.id)).length
            const pct = totalLessons > 0 ? Math.round((completedInCourse / totalLessons) * 100) : 0
            return (
              <div key={e.id} className="px-5 py-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {e.course.level.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{e.course.title}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">{pct}%</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{completedInCourse}/{totalLessons} lecciones</p>
                </div>
                <Link href={`/portal/cursos/${e.courseId}`}
                  className="flex items-center gap-1.5 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-semibold px-3 py-2 rounded-xl transition-colors shrink-0">
                  <Play size={11} /> Continuar
                </Link>
              </div>
            )
          })}
        </div>
      </div>

      {/* Upcoming classes */}
      {upcoming.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2"><Calendar size={15} className="text-blue-600" /> Próximas clases en vivo</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {upcoming.map(s => (
              <div key={s.id} className="px-5 py-3.5 flex items-center gap-4">
                <div className="text-center bg-green-50 rounded-xl p-2.5 shrink-0 w-14">
                  <p className="text-lg font-extrabold text-green-700 leading-none">
                    {new Date(s.scheduledAt).getDate()}
                  </p>
                  <p className="text-[9px] text-green-600 font-bold uppercase">
                    {new Date(s.scheduledAt).toLocaleDateString('es', { month: 'short' })}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{s.title}</p>
                  <p className="text-xs text-slate-400">{s.course.title} · {s.durationMin} min</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <Clock size={10} />
                    {new Date(s.scheduledAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {s.meetingUrl && (
                  <a href={s.meetingUrl} target="_blank" rel="noreferrer"
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-colors shrink-0">
                    Unirse
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
