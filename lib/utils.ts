export function formatCurrency(amount: number, currency = 'USD') {
  return new Intl.NumberFormat('es-DO', { style: 'currency', currency }).format(amount)
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('es-DO', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date))
}

export function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
}

export function getLevelColor(level: string) {
  const colors: Record<string, string> = {
    A1: 'bg-green-100 text-green-700',
    A2: 'bg-teal-100 text-teal-700',
    B1: 'bg-blue-100 text-blue-700',
    B2: 'bg-indigo-100 text-indigo-700',
    C1: 'bg-purple-100 text-purple-700',
    C2: 'bg-rose-100 text-rose-700',
    business: 'bg-amber-100 text-amber-700',
  }
  return colors[level] ?? 'bg-slate-100 text-slate-700'
}

export function getLevelLabel(level: string) {
  const labels: Record<string, string> = {
    A1: 'Básico A1',
    A2: 'Elemental A2',
    B1: 'Intermedio B1',
    B2: 'Intermedio B2',
    C1: 'Avanzado C1',
    C2: 'Maestría C2',
    business: 'Empresarial',
  }
  return labels[level] ?? level
}

export function cn(...classes: (string | undefined | false | null)[]) {
  return classes.filter(Boolean).join(' ')
}
