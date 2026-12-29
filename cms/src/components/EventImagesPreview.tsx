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

export const EventThumbnailPreview: React.FC = () => {
  const thumbnail = useFormFields(([fields]) => fields.thumbnail?.value as string | undefined)
  const baseUrl = useFilesBaseUrl()

  if (!baseUrl || !thumbnail) return null

  const src = `${baseUrl}${thumbnail.startsWith('/') ? thumbnail : `/${thumbnail}`}`

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
      <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>Current Thumbnail</div>
      <img
        src={src}
        alt="Event thumbnail"
        style={{
          maxWidth: '240px',
          maxHeight: '180px',
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
          borderRadius: '6px',
          border: '1px solid var(--theme-elevation-200)',
          background: 'var(--theme-elevation-100)',
          display: 'block',
        }}
      />
      <div style={{ fontSize: '0.72rem', opacity: 0.7, wordBreak: 'break-all' }}>{thumbnail}</div>
    </div>
  )
}

export const EventGalleryPreview: React.FC = () => {
  const images = useFormFields(([fields]) => fields.images?.value as string[] | undefined)
  const baseUrl = useFilesBaseUrl()

  const imageList = Array.isArray(images) ? images.filter(Boolean) : []
  if (!baseUrl || imageList.length === 0) return null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
      <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>
        Current Images ({imageList.length})
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        {imageList.map((path, index) => {
          const src = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`
          return (
            <div key={`${path}-${index}`} style={{ width: '140px' }}>
              <img
                src={src}
                alt={`Event image ${index + 1}`}
                style={{
                  maxWidth: '160px',
                  maxHeight: '120px',
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                  borderRadius: '6px',
                  border: '1px solid var(--theme-elevation-200)',
                  background: 'var(--theme-elevation-100)',
                  display: 'block',
                }}
              />
              <div
                style={{
                  fontSize: '0.68rem',
                  opacity: 0.7,
                  marginTop: '0.2rem',
                  wordBreak: 'break-all',
                }}
              >
                {path}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
