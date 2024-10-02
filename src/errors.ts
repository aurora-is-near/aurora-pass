export class UnauthenticatedDeviceError extends Error {
  constructor(message?: string, options?: ErrorOptions) {
    super(message, options)
    this.name = "UnauthenticatedDeviceError"
  }
}

export class UnsecuredDeviceError extends Error {
  constructor(message?: string, options?: ErrorOptions) {
    super(message, options)
    this.name = "UnsecuredDeviceError"
  }
}

export class QrCodeParsingError extends Error {
  details?: string

  constructor(message?: string, details?: string) {
    super(message)
    this.details = details
    this.name = "QrCodeParsingError"
  }
}

export class AuthError extends Error {
  constructor(message?: string, options?: ErrorOptions) {
    super(message, options)
    this.name = "AuthError"
  }
}
