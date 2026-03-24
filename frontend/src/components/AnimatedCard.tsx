import React from 'react'

interface Props {
  children: React.ReactNode
  className?: string
}

export default function AnimatedCard({ children, className = '' }: Props) {
  return (
    <div className={`rounded-lg bg-white dark:bg-gray-800 border dark:border-gray-700 p-4 shadow-sm motion-safe:transition motion-safe:duration-300 motion-safe:hover:scale-[1.02] motion-safe:animate-fade-up ${className}`}>
      {children}
    </div>
  )
}
