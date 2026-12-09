import { ApiError } from './appointments'

// Mirrors DiscountCheckResponse.java: the only thing the public learns about a code
export interface DiscountCheck {
  code: string
  percent: number
}

// Asks the backend whether a typed code works. Throws ApiError (400) when it does not exist or is switched off.
export async function checkDiscountCode(code: string): Promise<DiscountCheck> {
  const response = await fetch(`/api/discount-codes/check?code=${encodeURIComponent(code.trim())}`)
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null
    throw new ApiError(response.status, body?.message ?? `Backend svarte med ${response.status}`)
  }
  return response.json()
}

// Same rounding as DiscountCalculator.java (nearest whole krone, half up). This is only the preview:
// the backend recalculates the price when the booking is made.
export function discountNok(priceNok: number, percent: number): number {
  return Math.floor((priceNok * percent + 50) / 100)
}
