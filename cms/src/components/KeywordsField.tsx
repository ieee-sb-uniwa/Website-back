'use client'

import React, { useEffect, useState } from 'react'
import { useField } from '@payloadcms/ui'

type KeywordsFieldProps = {
  path: string
}

export const KeywordsField: React.FC<KeywordsFieldProps> = ({ path }) => {
  const { value, setValue } = useField<string[]>({ path })
  const [options, setOptions] = useState<string[]>([])
  const [newKeyword, setNewKeyword] = useState('')

  const selected = Array.isArray(value) ? value : []
  const lang = path.includes('.gr.') ? 'gr' : 'en'

  useEffect(() => {
    let cancelled = false

    fetch('/api/events?limit=1000&depth=0')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !Array.isArray(data?.docs)) return
        const found = new Set<string>()
        for (const doc of data.docs) {
          const list = doc?.info?.[lang]?.keywords
          if (Array.isArray(list)) {
            for (const kw of list) {
              if (typeof kw === 'string' && kw.trim()) {
                found.add(kw.trim())
              }
            }
          }
        }
        setOptions(Array.from(found).sort((a, b) => a.localeCompare(b)))
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [lang])

  const addKeyword = (kw: string) => {
    const trimmed = kw.trim()
    if (!trimmed) return
    if (!selected.includes(trimmed)) {
      setValue([...selected, trimmed])
    }
    if (!options.includes(trimmed)) {
      setOptions((prev) => [...prev, trimmed].sort((a, b) => a.localeCompare(b)))
    }
  }

  const removeKeyword = (kw: string) => {
    setValue(selected.filter((item) => item !== kw))
  }

  const available = options.filter((opt) => !selected.includes(opt))

  return (
    <div style={{ marginBottom: '1rem' }}>
      <label className="field-label" style={{ display: 'block', marginBottom: '0.4rem' }}>
        Keywords
      </label>

      {selected.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.4rem',
            marginBottom: '0.6rem',
          }}
        >
          {selected.map((kw) => (
            <span
              key={kw}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.25rem 0.6rem',
                borderRadius: '999px',
                background: 'var(--theme-elevation-150)',
                border: '1px solid var(--theme-elevation-250)',
                fontSize: '0.8rem',
              }}
            >
              {kw}
              <button
                type="button"
                onClick={() => removeKeyword(kw)}
                aria-label={`Remove ${kw}`}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'inherit',
                  cursor: 'pointer',
                  padding: 0,
                  fontSize: '0.9rem',
                  lineHeight: 1,
                  opacity: 0.75,
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <select
          value=""
          onChange={(e) => {
            if (e.target.value) addKeyword(e.target.value)
          }}
          style={{
            padding: '0.5rem 0.75rem',
            borderRadius: '4px',
            border: '1px solid var(--theme-elevation-250)',
            background: 'var(--theme-input-bg)',
            color: 'var(--theme-elevation-1000)',
            minWidth: '200px',
          }}
        >
          <option value="">Select existing keyword...</option>
          {available.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={newKeyword}
          placeholder="Or type a new keyword..."
          onChange={(e) => setNewKeyword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addKeyword(newKeyword)
              setNewKeyword('')
            }
          }}
          style={{
            padding: '0.5rem 0.75rem',
            borderRadius: '4px',
            border: '1px solid var(--theme-elevation-250)',
            background: 'var(--theme-input-bg)',
            color: 'var(--theme-elevation-1000)',
            minWidth: '200px',
          }}
        />

        <button
          type="button"
          onClick={() => {
            addKeyword(newKeyword)
            setNewKeyword('')
          }}
          style={{
            padding: '0.5rem 0.9rem',
            borderRadius: '4px',
            border: '1px solid var(--theme-elevation-300)',
            background: 'var(--theme-elevation-150)',
            color: 'var(--theme-elevation-1000)',
            cursor: 'pointer',
          }}
        >
          Add
        </button>
      </div>
    </div>
  )
}
