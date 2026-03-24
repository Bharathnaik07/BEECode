import React from 'react'

interface Props {
  value: number // 0..100
  className?: string
}

export default function ProgressBar({ value, className = '' }: Props) {
  const safe = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div className={`w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden ${className}`}>
      <div
        className="bg-indigo-500 h-3 rounded-full transition-all duration-500"
        style={{ width: `${safe}%` }}
      />
    </div>
  )
}
