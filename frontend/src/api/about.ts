// Mirrors AboutResponse.java: the "Om oss" box. Paragraphs in body are separated by a blank line.
export interface About {
  heading: string
  body: string
  // Null = the default photo that ships with the website
  imageUrl: string | null
  // Which part of the photo stays in view when it is cropped (percent: x 0 = left, 100 = right; y 0 = top, 100 = bottom)
  desktopFocus: FocusPoint
  mobileFocus: FocusPoint
}

export interface FocusPoint {
  x: number
  y: number
}

export const DEFAULT_ABOUT_IMAGE = '/images/om-oss.jpg'

export async function fetchAbout(): Promise<About> {
  const response = await fetch('/api/about')
  if (!response.ok) {
    throw new Error(`Backend svarte med ${response.status}`)
  }
  return response.json()
}
