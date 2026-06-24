const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'https://vherifai-xi.vercel.app/api'

export type BusinessCategory = {
  name: string
}

export type BusinessBranch = {
  id: number
  name: string
  location: string | null
  contact_number: string | null
}

export type Business = {
  id: number
  official_business_name: string | null
  trading_name: string | null
  goods_services: string | null
  contact_number: string | null
  socialmedia: string | null
  location: string | null
  website: string | null
  social_media_handle: string | null
  source: string | null
  verification_status: 'verified' | 'pending'
  verification_type: string | null
  notes: string | null
  vf_business_categories?: BusinessCategory | null
}

export type Paybill = {
  id: number
  paybill: string
  account_number: string | null
  payment_type: string | null
  send_money: string | null
  vf_business_branches?: BusinessBranch | null
  vf_registered_businesses?: Business | null
}

export type TillNumber = {
  id: string
  till_number: string
  account_number: string | null
  fraud_complaints: number
  vf_registered_businesses?: Business | null
}

export type LookupResponse =
  | {
      found: true
      type: 'paybill'
      identifier: string
      business: Business | null
      branch: BusinessBranch | null
      paybill: Paybill
    }
  | {
      found: true
      type: 'till_number'
      identifier: string
      business: Business | null
      tillNumber: TillNumber
    }

export type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

export type ChatResponse = {
  reply: string
  lookup?: LookupResponse
}

export type ReportPayload = {
  reference_type: 'paybill' | 'till_number' | 'phone'
  reference_value: string
  review: string
  userp?: string
  name?: string
  evidence?: File[]
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      ...init.headers,
    },
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error((data as { error?: string }).error ?? `Request failed with status ${response.status}`)
  }

  return data as T
}

export async function lookupIdentifier(value: string): Promise<LookupResponse> {
  return requestJson<LookupResponse>(`/public/lookup?value=${encodeURIComponent(value)}`)
}

export async function sendChatMessage(message: string, history: ChatMessage[]): Promise<ChatResponse> {
  return requestJson<ChatResponse>('/public/chat', {
    method: 'POST',
    body: JSON.stringify({
      message,
      history,
    }),
  })
}

export async function submitReport(payload: ReportPayload): Promise<unknown> {
  const formData = new FormData()
  formData.append('reference_type', payload.reference_type)
  formData.append('reference_value', payload.reference_value)
  formData.append('review', payload.review)

  if (payload.userp) {
    formData.append('userp', payload.userp)
  }

  if (payload.name) {
    formData.append('name', payload.name)
  }

  payload.evidence?.forEach((file) => formData.append('evidence', file))

  const response = await fetch(`${BASE_URL}/public/reports`, {
    method: 'POST',
    body: formData,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error((data as { error?: string }).error ?? `Request failed with status ${response.status}`)
  }

  return data
}
