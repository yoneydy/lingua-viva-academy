import { Video } from 'lucide-react'

type Platform = 'zoom' | 'meet' | null | undefined

export function getPlatform(url?: string | null, platform?: string | null): Platform {
  if (platform === 'zoom' || platform === 'meet') return platform as Platform
  if (!url) return null
  if (url.includes('zoom.us')) return 'zoom'
  if (url.includes('meet.google')) return 'meet'
  return null
}

export function MeetingBadge({ url, platform, size = 'md' }: {
  url?: string | null
  platform?: string | null
  size?: 'sm' | 'md'
}) {
  const p = getPlatform(url, platform)
  if (!url) return null

  const isZoom = p === 'zoom'
  const isMeet = p === 'meet'

  const label = isZoom ? 'Zoom' : isMeet ? 'Google Meet' : 'Reunión'
  const bg = isZoom ? 'bg-blue-50 text-blue-700 border-blue-100' : isMeet ? 'bg-green-50 text-green-700 border-green-100' : 'bg-slate-50 text-slate-600 border-slate-100'
  const dot = isZoom ? 'bg-blue-500' : isMeet ? 'bg-green-500' : 'bg-slate-400'
  const textSize = size === 'sm' ? 'text-[10px]' : 'text-xs'

  return (
    <a href={url} target="_blank" rel="noreferrer"
      className={`inline-flex items-center gap-1.5 ${textSize} font-semibold px-2.5 py-1 rounded-full border ${bg} hover:opacity-80 transition-opacity`}>
      {isZoom ? (
        <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.498 15.17l-3.09-2.014v.838c0 .67-.543 1.213-1.213 1.213H6.713A1.213 1.213 0 015.5 13.994V9.83c0-.67.543-1.212 1.213-1.212h6.482c.67 0 1.213.543 1.213 1.212v.84l3.09-2.016c.248-.162.502.03.502.323v5.87c0 .292-.254.485-.502.323z"/>
        </svg>
      ) : isMeet ? (
        <svg className="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none">
          <path d="M22 7.5l-5 3.5V7a1 1 0 00-1-1H3a1 1 0 00-1 1v10a1 1 0 001 1h13a1 1 0 001-1v-4l5 3.5V7.5z" fill="#00832D"/>
        </svg>
      ) : (
        <Video size={10} className="shrink-0" />
      )}
      {label}
    </a>
  )
}

export function MeetingButton({ url, platform }: { url?: string | null; platform?: string | null }) {
  const p = getPlatform(url, platform)
  if (!url) return <span className="text-xs text-slate-300">Sin link</span>

  const isZoom = p === 'zoom'
  const isMeet = p === 'meet'
  const label = isZoom ? 'Unirse con Zoom' : isMeet ? 'Unirse con Meet' : 'Unirse'
  const cls = isZoom
    ? 'bg-blue-600 hover:bg-blue-700 text-white'
    : isMeet
    ? 'bg-green-600 hover:bg-green-700 text-white'
    : 'bg-slate-600 hover:bg-slate-700 text-white'

  return (
    <a href={url} target="_blank" rel="noreferrer"
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${cls}`}>
      {isZoom ? (
        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.498 15.17l-3.09-2.014v.838c0 .67-.543 1.213-1.213 1.213H6.713A1.213 1.213 0 015.5 13.994V9.83c0-.67.543-1.212 1.213-1.212h6.482c.67 0 1.213.543 1.213 1.212v.84l3.09-2.016c.248-.162.502.03.502.323v5.87c0 .292-.254.485-.502.323z"/>
        </svg>
      ) : (
        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none">
          <path d="M22 7.5l-5 3.5V7a1 1 0 00-1-1H3a1 1 0 00-1 1v10a1 1 0 001 1h13a1 1 0 001-1v-4l5 3.5V7.5z" fill="currentColor"/>
        </svg>
      )}
      {label}
    </a>
  )
}
