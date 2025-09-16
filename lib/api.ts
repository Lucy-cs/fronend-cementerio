const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001"

export interface ApiResponse<T = any> {
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

class ApiClient {
  private baseURL: string

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  private getAuthToken(): string | null {
    if (typeof window !== "undefined") {
      return localStorage.getItem("auth_token")
    }
    return null
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    }

    const token = this.getAuthToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }

    return headers
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get("content-type")
    const isJson = contentType && contentType.includes("application/json")

    let errorData: any = {}
    try {
      errorData = isJson ? await response.json() : { message: await response.text() }
    } catch {
      errorData = { message: `HTTP ${response.status}: ${response.statusText}` }
    }

    if (!response.ok) {
      const error = new ApiError(response.status, errorData.message || response.statusText, errorData)

      // Handle specific status codes as per requirements
      switch (response.status) {
        case 400:
          // Validation errors - show field-specific errors
          if (errorData.errors && typeof errorData.errors === "object") {
            error.validationErrors = errorData.errors
          }
          break
        case 401:
          // Unauthorized - redirect to token configuration
          if (typeof window !== "undefined") {
            setTimeout(() => {
              window.location.href = "/ajustes"
            }, 1000)
          }
          break
        case 404:
          // Not found
          error.message = errorData.message || "Recurso no encontrado"
          break
        case 409:
          // Conflict/duplicate
          error.message = errorData.message || "Conflicto: el recurso ya existe"
          break
        case 500:
        case 502:
        case 503:
        case 504:
          // Server errors - show generic message with retry option
          error.message = "Error del servidor. Por favor, inténtalo de nuevo."
          error.retryable = true
          break
        default:
          error.message = errorData.message || `Error ${response.status}: ${response.statusText}`
      }

      throw error
    }

    return isJson ? errorData : errorData.message
  }

  private async executeWithRetry<T>(operation: () => Promise<Response>, maxRetries = 3): Promise<T> {
    let lastError: ApiError

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await operation()
        return this.handleResponse<T>(response)
      } catch (error) {
        lastError = error as ApiError

        // Only retry on 5xx errors and if retryable
        if (lastError.retryable && lastError.status >= 500 && attempt < maxRetries) {
          const delay = Math.min(1000 * Math.pow(2, attempt), 10000) // Exponential backoff, max 10s
          await new Promise((resolve) => setTimeout(resolve, delay))
          continue
        }

        throw lastError
      }
    }

    throw lastError!
  }

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const url = new URL(`${this.baseURL}${endpoint}`)

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          url.searchParams.append(key, String(value))
        }
      })
    }

    return this.executeWithRetry(() =>
      fetch(url.toString(), {
        method: "GET",
        headers: this.getHeaders(),
      }),
    )
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.executeWithRetry(() =>
      fetch(`${this.baseURL}${endpoint}`, {
        method: "POST",
        headers: this.getHeaders(),
        body: data ? JSON.stringify(data) : undefined,
      }),
    )
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.executeWithRetry(() =>
      fetch(`${this.baseURL}${endpoint}`, {
        method: "PUT",
        headers: this.getHeaders(),
        body: data ? JSON.stringify(data) : undefined,
      }),
    )
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.executeWithRetry(() =>
      fetch(`${this.baseURL}${endpoint}`, {
        method: "PATCH",
        headers: this.getHeaders(),
        body: data ? JSON.stringify(data) : undefined,
      }),
    )
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.executeWithRetry(() =>
      fetch(`${this.baseURL}${endpoint}`, {
        method: "DELETE",
        headers: this.getHeaders(),
      }),
    )
  }
}

export class ApiError extends Error {
  public status: number
  public validationErrors?: Record<string, string[]>
  public retryable = false

  constructor(status: number, message: string, data?: any) {
    super(message)
    this.name = "ApiError"
    this.status = status

    if (data?.errors) {
      this.validationErrors = data.errors
    }
  }
}

// Utility functions for common operations
export const formatMoney = (amount: number): string => {
  return new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
    minimumFractionDigits: 0,
  }).format(amount)
}

export const formatDate = (date: string | Date): string => {
  const d = new Date(date)
  return d.toLocaleDateString("es-GT", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

export const formatDateTime = (date: string | Date): string => {
  const d = new Date(date)
  return d.toLocaleString("es-GT", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  })
}

// Generate receipt number helpers
export const generateReceiptNumber = (type: "PAY" | "REN" | "TRA", amount?: number): string => {
  const year = new Date().getFullYear()
  const random = Math.floor(Math.random() * 9999)
    .toString()
    .padStart(4, "0")

  if (type === "PAY" && amount !== undefined) {
    return `PAY-${amount.toString().padStart(4, "0")}-${year}-${random}`
  }

  return `${type}-${year}-${random}`
}

export const withRetry = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error

  for (let i = 0; i <= maxRetries; i++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error as Error

      // Only retry on 5xx errors
      if (error instanceof Error && error.message.includes("5")) {
        if (i < maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, delay * Math.pow(2, i)))
          continue
        }
      }

      throw error
    }
  }

  throw lastError!
}

export const api = new ApiClient(API_BASE_URL)
