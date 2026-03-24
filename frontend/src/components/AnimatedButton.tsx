import React from 'react'

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
}

export default function AnimatedButton({ children, className = '', ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center px-4 py-2 rounded-md shadow-sm bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition transform motion-safe:duration-200 motion-safe:hover:scale-105 ${className}`}
    >
      {children}
    </button>
  )
}
