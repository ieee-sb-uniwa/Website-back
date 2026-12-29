'use client'

import React, { useEffect, useState } from 'react'
import { useFormFields } from '@payloadcms/ui'

function useFilesBaseUrl(): string | null {
  const [baseUrl, setBaseUrl] = useState<string | null>(null)

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_FILES_URL) {
      setBaseUrl(process.env.NEXT_PUBLIC_FILES_URL.replace(/\/$/, ''))
      return
    }
    const host = window.location.host.replace(/^cms\./, '')
    setBaseUrl(`${window.location.protocol}//${host}/files`)
  }, [])

  return baseUrl
}

const imgStyle: React.CSSProperties = {
  maxWidth: '220px',
  maxHeight: '140px',
  width: 'auto',
  height: 'auto',
  objectFit: 'contain',
  borderRadius: '6px',
  border: '1px solid var(--theme-elevation-200)',
  background: 'var(--theme-elevation-100)',
  display: 'block',
}

export const WallpaperPreview: React.FC = () => {
  const value = useFormFields(([fields]) => fields.wallpaper?.value as string | undefined)
  const baseUrl = useFilesBaseUrl()

  if (!baseUrl || !value) return null
  const src = `${baseUrl}${value.startsWith('/') ? value : `/${value}`}`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>Current Wallpaper</div>
      <img src={src} alt="Wallpaper" style={imgStyle} />
      <div style={{ fontSize: '0.72rem', opacity: 0.7, wordBreak: 'break-all' }}>{value}</div>
    </div>
  )
}

export const LogoPreview: React.FC = () => {
  const value = useFormFields(([fields]) => fields.logo?.value as string | undefined)
  const baseUrl = useFilesBaseUrl()

  if (!baseUrl || !value) return null
  const src = `${baseUrl}${value.startsWith('/') ? value : `/${value}`}`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>Current Logo</div>
      <img src={src} alt="Logo" style={imgStyle} />
      <div style={{ fontSize: '0.72rem', opacity: 0.7, wordBreak: 'break-all' }}>{value}</div>
    </div>
  )
}

export const PhotoPreview: React.FC = () => {
  const value = useFormFields(([fields]) => fields.photo?.value as string | undefined)
  const baseUrl = useFilesBaseUrl()

  if (!baseUrl || !value) return null
  const src = `${baseUrl}${value.startsWith('/') ? value : `/${value}`}`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>Current Photo</div>
      <img src={src} alt="Photo" style={imgStyle} />
      <div style={{ fontSize: '0.72rem', opacity: 0.7, wordBreak: 'break-all' }}>{value}</div>
    </div>
  )
}
