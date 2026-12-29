'use client'

import React, { useEffect, useState } from 'react'
import { useField } from '@payloadcms/ui'

type SgOption = {
  label: string
  value: string
}

export const SgSelectField: React.FC<{ path: string }> = ({ path }) => {
  const { value, setValue } = useField<string>({ path })
  const [options, setOptions] = useState<SgOption[]>([])

  useEffect(() => {
    let cancelled = false

    fetch('/api/scientific_groups?limit=200&depth=0')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !Array.isArray(data?.docs)) return
        const list: SgOption[] = []
        const seen = new Set<string>()
        for (const doc of data.docs) {
          const val = (doc?.name_short || doc?.name || '').trim()
          if (!val || seen.has(val)) continue
          seen.add(val)
          const label =
            doc?.name && doc?.name_short && doc.name !== doc.name_short
              ? `${doc.name} (${doc.name_short})`
              : val
          list.push({ label, value: val })
        }
        list.sort((a, b) => a.label.localeCompare(b.label))
        setOptions(list)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div style={{ marginBottom: '1rem' }}>
      <label className="field-label" style={{ display: 'block', marginBottom: '0.4rem' }}>
        Scientific Group <span style={{ color: 'var(--theme-error-500)' }}>*</span>
      </label>
      <select
        value={value || ''}
        onChange={(e) => setValue(e.target.value)}
        style={{
          width: '100%',
          padding: '0.6rem 0.75rem',
          borderRadius: '4px',
          border: '1px solid var(--theme-elevation-250)',
          background: 'var(--theme-input-bg)',
          color: 'var(--theme-elevation-1000)',
        }}
      >
        <option value="">Select scientific group...</option>
        {value && !options.some((o) => o.value === value) && (
          <option value={value}>{value}</option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
