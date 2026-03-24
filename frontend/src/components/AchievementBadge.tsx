import React from 'react'

interface Props {
  label: string
  icon?: React.ReactNode
  className?: string
}

export default function AchievementBadge({ label, icon, className = '' }: Props) {
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-yellow-200 to-amber-200 dark:from-yellow-800 dark:to-amber-900 text-yellow-900 dark:text-yellow-100 text-sm font-semibold shadow-lg transform transition ${className}`}>
      <span className="text-lg transform-gpu" style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.12))' }}>{icon || '🏅'}</span>
      <span className="tracking-tight">{label}</span>
    </div>
  )
}
