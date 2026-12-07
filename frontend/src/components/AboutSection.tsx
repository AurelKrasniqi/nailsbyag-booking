import type { CSSProperties } from 'react'
import type { FocusPoint } from '../api/about'

interface AboutSectionProps {
  heading: string
  body: string
  imageSrc: string
  // Which part of the photo stays in view when it is cropped, on phones and on desktop
  desktopFocus: FocusPoint
  mobileFocus: FocusPoint
}

function toObjectPosition(point: FocusPoint): string {
  return `${point.x}% ${point.y}%`
}

// A blank line in the text starts a new paragraph
function toParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0)
}

// The "Om oss" box. Used by the website and by the admin preview, so the preview is exactly what visitors see.
export function AboutSection({ heading, body, imageSrc, desktopFocus, mobileFocus }: AboutSectionProps) {
  return (
    <div className="about-card">
      <div className="about-text">
        <h3>{heading}</h3>
        {toParagraphs(body).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {/* The CSS picks --focus-mobile or --focus-desktop depending on the screen width */}
      <div
        className="about-image"
        style={
          {
            '--focus-mobile': toObjectPosition(mobileFocus),
            '--focus-desktop': toObjectPosition(desktopFocus),
          } as CSSProperties
        }
      >
        <img src={imageSrc} alt="Arbeidsplassen hos The Beauty Room by AG" loading="lazy" />
      </div>
    </div>
  )
}
