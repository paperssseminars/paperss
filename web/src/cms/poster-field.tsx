'use client'
// Sidebar box on a seminar: download its social media poster, drawn from the saved details.
import { Button, useDocumentInfo } from '@payloadcms/ui'

export function PosterField() {
  const { id } = useDocumentInfo()
  const note = { margin: '0 0 10px', color: 'var(--theme-elevation-500)', fontSize: 13 }
  return (
    <div style={{ marginBottom: 'var(--base)' }}>
      <div className="field-label" style={{ marginBottom: 6 }}>
        Social media poster
      </div>
      {id ? (
        <>
          <p style={note}>Made from the last saved version. Save your changes first.</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button el="anchor" url={`/poster/${id}?download`} buttonStyle="primary" size="medium">
              Download PNG
            </Button>
            <Button
              el="anchor"
              url={`/poster/${id}?format=pdf&download`}
              buttonStyle="secondary"
              size="medium"
            >
              Download PDF
            </Button>
          </div>
          <a
            href={`/poster/${id}`}
            target="_blank"
            rel="noopener"
            style={{ display: 'block', marginTop: 10, fontSize: 13, color: 'var(--theme-text)' }}
          >
            Preview in a new tab
          </a>
        </>
      ) : (
        <p style={note}>Save the seminar once to make its poster.</p>
      )}
    </div>
  )
}
