import { useState } from 'react'
import type { FocusPoint } from '../../api/about'

type Device = 'mobile' | 'desktop'

interface Props {
  src: string
  desktop: FocusPoint
  mobile: FocusPoint
  onChange: (device: Device, point: FocusPoint) => void
}

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)))
}

// Pick which part of the photo stays in view when it is cropped, separately for phone and desktop.
// Click (or drag) on the photo to move the focus point; the two crops below show the result.
export function FocusPicker({ src, desktop, mobile, onChange }: Props) {
  const [device, setDevice] = useState<Device>('desktop')
  const point = device === 'desktop' ? desktop : mobile

  function moveTo(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    onChange(device, {
      x: clampPercent(((event.clientX - rect.left) / rect.width) * 100),
      y: clampPercent(((event.clientY - rect.top) / rect.height) * 100),
    })
  }

  return (
    <div className="focus-picker">
      <div className="focus-toggle" role="group" aria-label="Velg skjermtype">
        <button
          type="button"
          className={device === 'desktop' ? 'active' : ''}
          aria-pressed={device === 'desktop'}
          onClick={() => setDevice('desktop')}
        >
          PC
        </button>
        <button
          type="button"
          className={device === 'mobile' ? 'active' : ''}
          aria-pressed={device === 'mobile'}
          onClick={() => setDevice('mobile')}
        >
          Mobil
        </button>
      </div>

      <p className="field-hint">
        Klikk på bildet der {device === 'desktop' ? 'PC' : 'mobil'}-visningen skal sentreres, for eksempel på ansiktet.
      </p>

      <div
        className="focus-target"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          moveTo(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) moveTo(e)
        }}
      >
        <img src={src} alt="" draggable={false} />
        <span className="focus-marker" style={{ left: `${point.x}%`, top: `${point.y}%` }} />
      </div>

      <div className="focus-crops">
        <figure>
          <div className="focus-crop focus-crop-desktop">
            <img src={src} alt="" style={{ objectPosition: `${desktop.x}% ${desktop.y}%` }} />
          </div>
          <figcaption>Slik det ser ut på PC</figcaption>
        </figure>
        <figure>
          <div className="focus-crop focus-crop-mobile">
            <img src={src} alt="" style={{ objectPosition: `${mobile.x}% ${mobile.y}%` }} />
          </div>
          <figcaption>Slik det ser ut på mobil</figcaption>
        </figure>
      </div>
    </div>
  )
}
