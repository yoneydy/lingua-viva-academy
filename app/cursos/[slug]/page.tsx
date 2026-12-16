import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { formatCurrency } from '@/lib/utils'
import { Clock, Users, BookOpen, ChevronDown, ArrowLeft, Award } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const course = await db.course.findUnique({
    where: { slug },
    include: {
      modules: {
        orderBy: { order: 'asc' },
        include: { lessons: { orderBy: { order: 'asc' }, where: { published: true } } },
      },
      _count: { select: { enrollments: true } },
    },
  })

  if (!course || !course.published) notFound()

  const totalLessons = course.modules.flatMap(m => m.lessons).length
  const levelLabel = { A1: 'Principiante', A2: 'Elemental', B1: 'Intermedio', B2: 'Intermedio-alto', C1: 'Avanzado', C2: 'Maestría', business: 'Negocios' }[course.level] ?? course.level
  const levelColors: Record<string, string> = {
    A1: 'bg-green-100 text-green-700', A2: 'bg-teal-100 text-teal-700',
    B1: 'bg-blue-100 text-blue-700', B2: 'bg-indigo-100 text-indigo-700',
    C1: 'bg-purple-100 text-purple-700', C2: 'bg-rose-100 text-rose-700',
    business: 'bg-amber-100 text-amber-700',
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gradient-to-br from-green-900 to-green-700 text-white">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <Link href="/" className="inline-flex items-center gap-1.5 text-green-300 hover:text-white text-sm mb-6 transition-colors">
            <ArrowLeft size={14} /> Volver a cursos
          </Link>
          <div className="flex items-center gap-2 mb-4">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${levelColors[course.level]}`}>
              {course.level.toUpperCase()} · {levelLabel}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3">{course.title}</h1>
          {course.subtitle && <p className="text-lg text-green-200 mb-6">{course.subtitle}</p>}
          <div className="flex flex-wrap gap-5 text-sm text-green-200 mb-8">
            <span className="flex items-center gap-1.5"><Clock size={14} /> {course.hoursTotal}h de contenido</span>
            <span className="flex items-center gap-1.5"><BookOpen size={14} /> {totalLessons} lecciones</span>
            <span className="flex items-center gap-1.5"><Users size={14} /> {course._count.enrollments} estudiantes</span>
            <span className="flex items-center gap-1.5"><Award size={14} /> Certificado incluido</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-3xl font-extrabold">{formatCurrency(course.price)}</span>
            <Link href="/register"
              className="bg-amber-500 hover:bg-amber-400 text-white font-bold px-8 py-3 rounded-xl transition-colors shadow-lg shadow-amber-900/30">
              Inscribirse ahora
            </Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-10">
        {/* Curriculum */}
        <div className="md:col-span-2 space-y-4">
          {course.description && (
            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-3">Sobre este curso</h2>
              <p className="text-slate-600 leading-relaxed">{course.description}</p>
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">Contenido del curso</h2>
            <div className="space-y-3">
              {course.modules.map((mod) => (
                <details key={mod.id} className="border border-slate-200 rounded-xl overflow-hidden group">
                  <summary className="flex items-center justify-between px-5 py-4 cursor-pointer select-none hover:bg-slate-50 transition-colors">
                    <div>
                      <span className="font-semibold text-slate-900">{mod.title}</span>
                      <span className="text-xs text-slate-400 ml-2">{mod.lessons.length} lecciones</span>
                    </div>
                    <ChevronDown size={16} className="text-slate-400 group-open:rotate-180 transition-transform" />
                  </summary>
                  <div className="border-t border-slate-100 divide-y divide-slate-50">
                    {mod.lessons.map(l => (
                      <div key={l.id} className="px-5 py-3 flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                          <BookOpen size={10} className="text-green-600" />
                        </div>
                        <span className="text-sm text-slate-600 flex-1">{l.title}</span>
                        {l.duration > 0 && <span className="text-xs text-slate-400">{l.duration} min</span>}
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar CTA */}
        <div>
          <div className="sticky top-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="text-3xl font-extrabold text-slate-900 mb-1">{formatCurrency(course.price)}</div>
            <div className="text-xs text-slate-400 mb-5">Pago único · acceso de por vida</div>
            <Link href="/register"
              className="block w-full text-center bg-green-700 hover:bg-green-800 text-white font-bold py-3.5 rounded-xl transition-colors mb-3">
              Inscribirse ahora
            </Link>
            <Link href="/login"
              className="block w-full text-center border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold py-3 rounded-xl transition-colors text-sm">
              Ya tengo cuenta
            </Link>
            <ul className="mt-5 space-y-2 text-xs text-slate-500">
              {[`${course.hoursTotal}h de contenido`, `${course.duration} semanas`, 'Certificado de finalización', 'Clases en vivo incluidas', 'Acceso de por vida'].map(f => (
                <li key={f} className="flex items-center gap-2">
                  <span className="w-4 h-4 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-[9px] font-bold shrink-0">✓</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
