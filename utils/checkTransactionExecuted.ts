const transactionExecuted = (error: any): boolean => {
  return (
    // TODO: check error message of new infra.
    error?.body &&
    ![
      "ERR_NOT_ALLOWED",
      "Gas price too low",
      "intrinsic gas too low",
      "Internal Error",
      "ERR_INCORRECT_NONCE",
      "Out Of Fund",
    ].some((err) => error.body.includes(err))
  )
}

export default transactionExecuted
