import { db } from '@/lib/db'
import { formatCurrency } from '@/lib/utils'
import { BookOpen, Users, Globe } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const levelColors: Record<string, string> = {
  A1: 'bg-green-100 text-green-700', A2: 'bg-teal-100 text-teal-700',
  B1: 'bg-blue-100 text-blue-700', B2: 'bg-indigo-100 text-indigo-700',
  C1: 'bg-purple-100 text-purple-700', C2: 'bg-rose-100 text-rose-700',
  business: 'bg-amber-100 text-amber-700',
}

export default async function CursosAdminPage() {
  const courses = await db.course.findMany({
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { enrollments: true } } },
  })

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cursos</h1>
          <p className="text-slate-500 text-sm mt-0.5">{courses.length} cursos en el sistema</p>
        </div>
        <button className="bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors">
          + Nuevo curso
        </button>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map(c => (
          <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${levelColors[c.level] ?? 'bg-slate-100 text-slate-600'}`}>
                  {c.level.toUpperCase()}
                </span>
                <h3 className="text-sm font-semibold text-slate-900 mt-1.5 leading-tight">{c.title}</h3>
              </div>
              <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${c.published ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                {c.published ? 'Publicado' : 'Borrador'}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-1 border-t border-slate-50">
              <span className="flex items-center gap-1"><Users size={11} /> {c._count.enrollments} estudiantes</span>
              <span className="flex items-center gap-1"><BookOpen size={11} /> {c.hoursTotal}h</span>
              <span className="ml-auto font-semibold text-slate-700">{formatCurrency(c.price)}</span>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="col-span-3 bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-400">
            Sin cursos creados
          </div>
        )}
      </div>
    </div>
  )
}
