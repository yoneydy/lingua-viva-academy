import Link from 'next/link'
import { db } from '@/lib/db'
import { getLevelColor, getLevelLabel, formatCurrency } from '@/lib/utils'
import { GraduationCap, Play, Star, Users, Award, Globe, CheckCircle2, ArrowRight, BookOpen, Video, Clock, ChevronRight } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function LandingPage() {
  const courses = await db.course.findMany({
    where: { published: true },
    orderBy: [{ featured: 'desc' }, { level: 'asc' }],
  })

  const stats = [
    { label: 'Estudiantes activos', value: '500+', icon: Users },
    { label: 'Horas de contenido', value: '200+', icon: Video },
    { label: 'Satisfacción', value: '98%', icon: Star },
    { label: 'Certificados emitidos', value: '300+', icon: Award },
  ]

  const features = [
    { icon: Video, title: 'Clases en vivo', desc: 'Sesiones interactivas con el profesor en tiempo real vía videollamada.' },
    { icon: BookOpen, title: 'Materiales descargables', desc: 'PDFs, audios, ejercicios y recursos para practicar a tu ritmo.' },
    { icon: Clock, title: 'Horario flexible', desc: 'Elige el horario que mejor se adapte a tu vida y estudia desde casa.' },
    { icon: Award, title: 'Certificado oficial', desc: 'Certificado verificable al completar cada nivel del programa.' },
    { icon: Globe, title: 'Portugal y Brasil', desc: 'Aprende las variantes europeas y brasileñas del idioma.' },
    { icon: GraduationCap, title: 'Profesor certificado', desc: 'Aprende con un profesor nativo con experiencia internacional.' },
  ]

  return (
    <div className="min-h-screen">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur-md border-b border-green-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-green-700 flex items-center justify-center">
              <GraduationCap size={18} className="text-white" />
            </div>
            <div className="leading-none">
              <span className="font-bold text-green-900 text-sm block">Língua Viva</span>
              <span className="text-[9px] text-amber-600 font-bold uppercase tracking-widest">Academy</span>
            </div>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm text-slate-600">
            <a href="#cursos" className="hover:text-green-700 transition-colors">Cursos</a>
            <a href="#como-funciona" className="hover:text-green-700 transition-colors">Cómo funciona</a>
            <a href="#nosotros" className="hover:text-green-700 transition-colors">Nosotros</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-slate-600 hover:text-green-700 font-medium transition-colors">Iniciar sesión</Link>
            <Link href="/register" className="bg-green-700 hover:bg-green-800 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors shadow-sm">
              Inscríbete
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="pt-24 pb-20 bg-gradient-to-br from-green-50 via-white to-amber-50 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(34,197,94,0.1),_transparent_60%)]" />
        <div className="max-w-6xl mx-auto px-6 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[520px]">
            <div>
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1.5 rounded-full text-xs font-semibold mb-6">
                <Star size={12} className="fill-green-500 text-green-500" />
                Academia certificada · 500+ estudiantes
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight mb-6">
                Aprende portugués
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-green-900">
                  desde cero hasta fluir
                </span>
              </h1>
              <p className="text-lg text-slate-600 leading-relaxed mb-8 max-w-lg">
                Clases virtuales en vivo, materiales profesionales y un profesor certificado.
                Domina el portugués europeo y brasileño desde cualquier lugar del mundo.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#cursos" className="bg-green-700 hover:bg-green-800 text-white font-bold px-6 py-3.5 rounded-xl transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2 group">
                  Ver cursos disponibles <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </a>
                <a href="#como-funciona" className="border-2 border-slate-200 hover:border-green-400 text-slate-700 font-semibold px-6 py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2">
                  <Play size={16} className="text-green-600 fill-green-600" /> Cómo funciona
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-8">
                {['Sin compromisos', 'Clases en vivo', 'Certificado incluido'].map(t => (
                  <span key={t} className="flex items-center gap-1.5 text-sm text-slate-500">
                    <CheckCircle2 size={14} className="text-green-500" /> {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Hero card mockup */}
            <div className="relative hidden lg:block">
              <div className="bg-white rounded-3xl shadow-2xl shadow-green-100/80 p-6 border border-green-100">
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">CS</div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Prof. Carlos Silva</p>
                    <p className="text-xs text-slate-400">Clase en vivo · ahora</p>
                  </div>
                  <span className="ml-auto flex items-center gap-1 text-xs text-green-700 font-bold bg-green-50 px-2 py-1 rounded-full border border-green-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> LIVE
                  </span>
                </div>
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-4 mb-4 border border-green-100">
                  <p className="text-xs text-green-700 font-bold mb-1">📚 Lección del día</p>
                  <p className="text-sm font-bold text-slate-900">Verbos irregulares en presente</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                    <Clock size={11} /> 45 min · 12 estudiantes conectados
                  </div>
                </div>
                <div className="space-y-2.5">
                  {['Ser vs. Estar', 'Verbos reflexivos', 'Pronunciación avanzada'].map((t, i) => (
                    <div key={t} className="flex items-center gap-2.5 text-sm">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${i === 0 ? 'bg-green-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{i + 1}</div>
                      <span className={i === 0 ? 'text-slate-900 font-medium' : 'text-slate-400'}>{t}</span>
                      {i === 0 && <span className="ml-auto text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">EN CURSO</span>}
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute -bottom-5 -left-5 bg-white rounded-2xl shadow-lg border border-amber-100 px-4 py-3 flex items-center gap-2.5">
                <Award size={20} className="text-amber-500" />
                <div>
                  <p className="text-xs font-bold text-slate-900">Certificado oficial</p>
                  <p className="text-[10px] text-slate-400">Al completar el nivel</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-14 bg-green-800">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map(s => (
            <div key={s.label}>
              <s.icon size={22} className="text-green-300 mx-auto mb-2" />
              <p className="text-3xl font-extrabold text-white">{s.value}</p>
              <p className="text-green-200 text-sm mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Courses ── */}
      <section id="cursos" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-xs font-bold tracking-widest text-green-600 uppercase">Programas</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2 mb-4">Nuestros cursos de portugués</h2>
            <p className="text-slate-500 max-w-xl mx-auto">Desde cero hasta nivel avanzado. Elige el programa que se adapta a tus metas.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map(course => (
              <Link key={course.id} href={`/cursos/${course.slug}`}
                className="group bg-white rounded-2xl border border-slate-200 hover:border-green-300 hover:shadow-xl hover:shadow-green-50 transition-all overflow-hidden flex flex-col">
                <div className="h-36 bg-gradient-to-br from-green-700 to-green-900 relative flex items-end p-5">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.08),_transparent)]" />
                  <div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${getLevelColor(course.level)}`}>
                      {getLevelLabel(course.level)}
                    </span>
                    <h3 className="text-white font-bold text-base mt-2 leading-tight">{course.title}</h3>
                  </div>
                  {course.featured && (
                    <span className="absolute top-4 right-4 text-[10px] font-bold bg-amber-400 text-amber-900 px-2 py-1 rounded-full">POPULAR</span>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-sm text-slate-500 leading-relaxed mb-4 flex-1">{course.subtitle}</p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mb-4">
                    <span className="flex items-center gap-1"><Clock size={11} />{course.duration} sem.</span>
                    <span className="flex items-center gap-1"><Video size={11} />{course.hoursTotal}h</span>
                    <span className="flex items-center gap-1"><Award size={11} />Certificado</span>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <span className="text-2xl font-extrabold text-green-700">{formatCurrency(course.price)}</span>
                    <span className="flex items-center gap-1 text-xs font-semibold text-green-600 group-hover:gap-2 transition-all">
                      Inscribirme <ChevronRight size={14} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="como-funciona" className="py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-xs font-bold tracking-widest text-green-600 uppercase">¿Por qué elegirnos?</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2 mb-4">Todo lo que necesitas para aprender</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(f => (
              <div key={f.title} className="bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-lg hover:border-green-100 transition-all">
                <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center mb-4">
                  <f.icon size={20} className="text-green-700" />
                </div>
                <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Teacher ── */}
      <section id="nosotros" className="py-20 bg-gradient-to-br from-green-800 to-green-950">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white text-3xl font-extrabold mx-auto mb-6 shadow-2xl ring-4 ring-white/10">CS</div>
          <h2 className="text-3xl font-extrabold text-white mb-4">Prof. Carlos Silva</h2>
          <p className="text-green-200 text-lg leading-relaxed max-w-2xl mx-auto mb-8">
            Profesor nativo de portugués con más de 10 años de experiencia enseñando a hispanohablantes.
            Especializado en metodología comunicativa y preparación para exámenes oficiales CELPE-Bras y DIPLE.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {['Nativo en Portugués', '10+ años de experiencia', 'CELPE-Bras Certificado', 'Metodología Comunicativa'].map(t => (
              <span key={t} className="bg-white/10 border border-white/20 text-green-100 text-sm px-4 py-1.5 rounded-full">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20 bg-amber-50 border-y border-amber-100">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-extrabold text-slate-900 mb-4">¿Listo para empezar?</h2>
          <p className="text-slate-600 mb-8 text-lg">Únete a más de 500 estudiantes que ya están aprendiendo portugués con nosotros.</p>
          <Link href="/register" className="inline-flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white font-bold px-8 py-4 rounded-2xl text-lg transition-all shadow-xl shadow-green-200 group">
            Inscribirme ahora <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <p className="text-sm text-slate-400 mt-4">Sin compromisos · Cancela cuando quieras</p>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-green-700 flex items-center justify-center">
              <GraduationCap size={15} className="text-white" />
            </div>
            <span className="text-white font-bold">Língua Viva Academy</span>
          </div>
          <p className="text-sm">© 2026 Língua Viva Academy · Todos los derechos reservados</p>
          <div className="flex gap-4 text-sm">
            <Link href="/login" className="hover:text-white transition-colors">Portal estudiantes</Link>
            <Link href="/admin" className="hover:text-white transition-colors">Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
