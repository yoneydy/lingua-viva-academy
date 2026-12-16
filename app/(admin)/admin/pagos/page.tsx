import { db } from '@/lib/db'
import { formatCurrency, formatDate } from '@/lib/utils'
import { DollarSign, TrendingUp, Clock, CheckCircle2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function PagosPage() {
  const payments = await db.payment.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { name: true, email: true } },
      enrollment: { include: { course: { select: { title: true } } } },
    },
  })

  const totalPaid = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0)
  const totalPending = payments.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0)
  const countPaid = payments.filter(p => p.status === 'paid').length
  const countPending = payments.filter(p => p.status === 'pending').length

  const statusColor = (status: string) => {
    if (status === 'paid') return 'bg-green-50 text-green-700'
    if (status === 'pending') return 'bg-amber-50 text-amber-700'
    return 'bg-red-50 text-red-700'
  }
  const statusLabel = (status: string) => ({ paid: 'Pagado', pending: 'Pendiente', failed: 'Fallido', refunded: 'Devuelto' })[status] ?? status

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pagos</h1>
        <p className="text-slate-500 text-sm mt-0.5">Control de matrículas y mensualidades</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Ingresos totales', value: formatCurrency(totalPaid), icon: TrendingUp, color: 'bg-green-500' },
          { label: 'Pagos completados', value: countPaid, icon: CheckCircle2, color: 'bg-blue-500' },
          { label: 'Pendiente de cobro', value: formatCurrency(totalPending), icon: Clock, color: 'bg-amber-500' },
          { label: 'Pagos pendientes', value: countPending, icon: DollarSign, color: 'bg-rose-500' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
              <s.icon size={18} className="text-white" />
            </div>
            <p className="text-xl font-extrabold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Historial de pagos</h2>
          <button className="bg-green-700 hover:bg-green-800 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-colors">
            + Registrar pago
          </button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              {['Estudiante', 'Curso', 'Monto', 'Método', 'Estado', 'Fecha'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {payments.map(p => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-3.5">
                  <p className="text-sm font-medium text-slate-900">{p.user.name}</p>
                  <p className="text-xs text-slate-400">{p.user.email}</p>
                </td>
                <td className="px-5 py-3.5 text-sm text-slate-600 max-w-40 truncate">{p.enrollment.course.title}</td>
                <td className="px-5 py-3.5">
                  <span className="text-sm font-bold text-slate-900">{formatCurrency(p.amount)}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-xs capitalize text-slate-500">{p.method}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor(p.status)}`}>
                    {statusLabel(p.status)}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-400">
                  {p.paidAt ? formatDate(p.paidAt) : formatDate(p.createdAt)}
                </td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-400">Sin pagos registrados</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
