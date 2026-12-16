import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { Calendar, Clock, Users } from 'lucide-react'
import { MeetingButton, MeetingBadge } from '@/components/MeetingBadge'

export const dynamic = 'force-dynamic'

const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
const DAYS = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb']

export default async function CalendarioPage() {
  const session = (await getServerSession(authOptions))!

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  // First day of month and total days
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // Get upcoming class sessions
  const sessions = await db.classSession.findMany({
    where: {
      scheduledAt: {
        gte: new Date(year, month, 1),
        lte: new Date(year, month + 1, 0, 23, 59, 59),
      },
      status: { in: ['scheduled', 'live'] },
    },
    orderBy: { scheduledAt: 'asc' },
    include: {
      course: { select: { title: true, level: true } },
      teacher: { select: { name: true } },
    },
  })

  // Map sessions by day
  const sessionsByDay: Record<number, typeof sessions> = {}
  for (const s of sessions) {
    const d = new Date(s.scheduledAt).getDate()
    if (!sessionsByDay[d]) sessionsByDay[d] = []
    sessionsByDay[d].push(s)
  }

  const upcoming = await db.classSession.findMany({
    where: { scheduledAt: { gte: now }, status: { in: ['scheduled', 'live'] } },
    orderBy: { scheduledAt: 'asc' },
    take: 5,
    include: {
      course: { select: { title: true, level: true } },
      teacher: { select: { name: true } },
    },
  })

  const levelColors: Record<string, string> = {
    A1: 'bg-green-100 text-green-700', A2: 'bg-teal-100 text-teal-700',
    B1: 'bg-blue-100 text-blue-700', B2: 'bg-indigo-100 text-indigo-700',
    C1: 'bg-purple-100 text-purple-700', C2: 'bg-rose-100 text-rose-700',
    business: 'bg-amber-100 text-amber-700',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Calendario</h1>
        <p className="text-slate-500 text-sm mt-0.5">Clases en vivo programadas</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Calendar grid */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              {MONTHS[month]} {year}
            </h2>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-xs text-slate-500">Clase programada</span>
            </div>
          </div>

          {/* Day names */}
          <div className="grid grid-cols-7 mb-2">
            {DAYS.map(d => (
              <div key={d} className="text-center text-xs font-semibold text-slate-400 py-2">{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells before first day */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}

            {/* Day cells */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const isToday = day === now.getDate()
              const hasSessions = !!sessionsByDay[day]
              return (
                <div key={day}
                  className={`relative aspect-square flex flex-col items-center justify-center rounded-xl text-sm font-medium transition-colors
                    ${isToday ? 'bg-green-700 text-white' : hasSessions ? 'bg-green-50 text-green-800 hover:bg-green-100' : 'text-slate-600 hover:bg-slate-50'}`}>
                  {day}
                  {hasSessions && !isToday && (
                    <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-green-500"></span>
                  )}
                  {hasSessions && isToday && (
                    <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-white"></span>
                  )}
                </div>
              )
            })}
          </div>

          {/* Sessions this month */}
          {sessions.length === 0 && (
            <div className="mt-6 py-8 text-center border-t border-slate-100">
              <Calendar size={32} className="text-slate-200 mx-auto mb-2" />
              <p className="text-sm text-slate-400">Sin clases programadas este mes</p>
            </div>
          )}
        </div>

        {/* Upcoming sidebar */}
        <div className="space-y-3">
          <h3 className="font-semibold text-slate-900 text-sm uppercase tracking-wider text-slate-400">Próximas clases</h3>
          {upcoming.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center">
              <p className="text-sm text-slate-400">Sin clases próximas</p>
            </div>
          )}
          {upcoming.map(s => {
            const date = new Date(s.scheduledAt)
            return (
              <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="flex gap-3">
                  {/* Date badge */}
                  <div className="text-center bg-green-50 rounded-xl px-3 py-2 shrink-0">
                    <p className="text-xl font-extrabold text-green-700 leading-none">{date.getDate()}</p>
                    <p className="text-[9px] text-green-600 font-bold uppercase mt-0.5">
                      {MONTHS[date.getMonth()].slice(0, 3)}
                    </p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 leading-tight truncate">{s.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5 truncate">{s.course.title}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><Clock size={10} /> {date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="flex items-center gap-1"><Users size={10} /> {s.teacher.name.split(' ')[0]}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${levelColors[s.course.level] ?? 'bg-slate-100 text-slate-600'}`}>
                        {s.course.level.toUpperCase()}
                      </span>
                      <MeetingBadge url={s.meetingUrl} platform={s.meetingPlatform} size="sm" />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* All sessions this month */}
      {sessions.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-900">Clases de {MONTHS[month]}</h2>
          </div>
          <div className="divide-y divide-slate-50">
            {sessions.map(s => {
              const date = new Date(s.scheduledAt)
              return (
                <div key={s.id} className="px-5 py-4 flex items-center gap-4">
                  <div className="text-center bg-slate-50 rounded-xl px-3 py-2 shrink-0 w-14">
                    <p className="text-lg font-extrabold text-slate-700 leading-none">{date.getDate()}</p>
                    <p className="text-[9px] text-slate-400 font-semibold uppercase">{DAYS[date.getDay()]}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{s.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{s.course.title} · {s.teacher.name}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <Clock size={10} className="text-slate-300" />
                      <span className="text-xs text-slate-400">
                        {date.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })} · {s.durationMin} min
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${levelColors[s.course.level] ?? 'bg-slate-100 text-slate-600'}`}>
                      {s.course.level.toUpperCase()}
                    </span>
                    <MeetingButton url={s.meetingUrl} platform={s.meetingPlatform} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
