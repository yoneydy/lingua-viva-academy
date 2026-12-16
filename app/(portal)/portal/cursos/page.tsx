import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import Link from 'next/link'
import { Play, BookOpen } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function MisCursosPage() {
  const session = (await getServerSession(authOptions))!
  const enrollments = await db.enrollment.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    include: {
      course: {
        include: { modules: { include: { lessons: { select: { id: true } } } } },
      },
    },
  })
  const progress = await db.lessonProgress.findMany({
    where: { userId: session.user.id, completed: true },
    select: { lessonId: true },
  })
  const completedIds = new Set(progress.map(p => p.lessonId))

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mis cursos</h1>
        <p className="text-slate-500 text-sm mt-0.5">{enrollments.length} inscripciones</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {enrollments.map(e => {
          const lessons = e.course.modules.flatMap(m => m.lessons)
          const done = lessons.filter(l => completedIds.has(l.id)).length
          const pct = lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0
          return (
            <div key={e.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {e.course.level.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-900 leading-tight">{e.course.title}</h3>
                  {e.course.subtitle && <p className="text-xs text-slate-400 mt-0.5">{e.course.subtitle}</p>}
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
                  <span>{done}/{lessons.length} lecciones</span>
                  <span className="font-semibold text-green-700">{pct}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
              <Link href={`/portal/cursos/${e.courseId}`}
                className="flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors">
                <Play size={13} /> {pct === 0 ? 'Comenzar' : pct === 100 ? 'Revisar' : 'Continuar'}
              </Link>
            </div>
          )
        })}
        {enrollments.length === 0 && (
          <div className="col-span-2 bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <BookOpen size={40} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No tienes cursos activos</p>
            <Link href="/#cursos" className="mt-3 inline-block text-sm font-semibold text-green-700 hover:text-green-900">
              Explorar cursos →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
