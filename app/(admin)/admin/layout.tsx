import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { GraduationCap, LayoutDashboard, Users, BookOpen, Calendar, DollarSign, BarChart2, LogOut, Award, ClipboardList } from 'lucide-react'

const NAV = [
  { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/admin/estudiantes', icon: Users, label: 'Estudiantes' },
  { href: '/admin/cursos', icon: BookOpen, label: 'Cursos' },
  { href: '/admin/inscripciones', icon: ClipboardList, label: 'Inscripciones' },
  { href: '/admin/asistencia', icon: Calendar, label: 'Asistencia' },
  { href: '/admin/pagos', icon: DollarSign, label: 'Pagos' },
  { href: '/admin/certificados', icon: Award, label: 'Certificados' },
  { href: '/admin/reportes', icon: BarChart2, label: 'Reportes' },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session || !['admin', 'teacher'].includes(session.user.role)) redirect('/login')

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-60 bg-green-900 flex flex-col shrink-0">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-green-800">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <GraduationCap size={18} className="text-white" />
            </div>
            <div className="leading-none">
              <span className="text-sm font-bold text-white block">Língua Viva</span>
              <span className="text-[9px] text-amber-400 font-bold uppercase tracking-widest">Admin Panel</span>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV.map(item => (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-green-200 hover:text-white hover:bg-white/10 transition-all group">
              <item.icon size={16} className="shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User info */}
        <div className="p-4 border-t border-green-800">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
              {session.user.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{session.user.name}</p>
              <p className="text-[10px] text-green-400 capitalize">{session.user.role}</p>
            </div>
          </div>
          <Link href="/api/auth/signout" className="flex items-center gap-2 text-xs text-green-400 hover:text-white transition-colors">
            <LogOut size={12} /> Cerrar sesión
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
