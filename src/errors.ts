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
