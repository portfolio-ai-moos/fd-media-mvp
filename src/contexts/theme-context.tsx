'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

interface ThemeColors {
  primary: string
  content: string
  background: string
  accent: string
}

interface ThemeContextType {
  brand: 'fd' | 'bnr'
  colors: ThemeColors
  setBrand: (brand: 'fd' | 'bnr') => void
}

const brandColors: Record<'fd' | 'bnr', ThemeColors> = {
  fd: {
    primary: '#379596',
    content: '#191919',
    background: '#ffeadb',
    accent: '#2d7475'
  },
  bnr: {
    primary: '#ffd200',
    content: '#000',
    background: '#fff',
    accent: '#ffed4e'
  }
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [brand, setBrandState] = useState<'fd' | 'bnr'>('fd')
  const colors = brandColors[brand]

  // Load persisted brand preference on mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    const saved = window.localStorage.getItem('chart-agent-brand') as 'fd' | 'bnr' | null
    if (saved && saved !== brand) {
      setBrandState(saved)
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem('chart-agent-brand', brand)
    const root = document.documentElement
    root.style.setProperty('--brand-primary', colors.primary)
    root.style.setProperty('--brand-content', colors.content)
    root.style.setProperty('--brand-background', colors.background)
    root.style.setProperty('--brand-accent', colors.accent)
  }, [brand, colors])

  const setBrand = (value: 'fd' | 'bnr') => {
    setBrandState(value)
  }

  return (
    <ThemeContext.Provider value={{ brand, colors, setBrand }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
