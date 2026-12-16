import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { GraduationCap, LayoutDashboard, BookOpen, Award, User, LogOut, Calendar } from 'lucide-react'

const NAV = [
  { href: '/portal', icon: LayoutDashboard, label: 'Mi portal' },
  { href: '/portal/cursos', icon: BookOpen, label: 'Mis cursos' },
  { href: '/portal/calendario', icon: Calendar, label: 'Calendario' },
  { href: '/portal/certificados', icon: Award, label: 'Certificados' },
  { href: '/portal/perfil', icon: User, label: 'Mi perfil' },
]

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')
  if (session.user.role === 'admin' || session.user.role === 'teacher') redirect('/admin')

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <aside className="w-56 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="px-5 py-5 border-b border-slate-100">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-green-700 flex items-center justify-center">
              <GraduationCap size={18} className="text-white" />
            </div>
            <div className="leading-none">
              <span className="text-sm font-bold text-green-900 block">Língua Viva</span>
              <span className="text-[9px] text-amber-600 font-bold uppercase tracking-widest">Academy</span>
            </div>
          </Link>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {NAV.map(item => (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:text-green-700 hover:bg-green-50 transition-all">
              <item.icon size={15} className="shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xs font-bold shrink-0">
              {session.user.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{session.user.name}</p>
              <p className="text-[10px] text-slate-400">Estudiante</p>
            </div>
          </div>
          <Link href="/api/auth/signout" className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-700 transition-colors">
            <LogOut size={12} /> Cerrar sesión
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 max-w-5xl mx-auto">{children}</div>
      </main>
    </div>
  )
}
