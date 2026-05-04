class ApiError extends Error {
  constructor(
    statusCode,
    message = "Something went wrong",
    options = {}
  ) {
    super(message);
    
    this.statusCode = statusCode;
    this.message = message;
    this.success = false;
    this.timestamp = new Date().toISOString();
    
    // Error details for client
    this.error = {
      code: options.code || "INTERNAL_ERROR",
      details: options.details || [],
      hint: options.hint || null
    };
    
    // Keep stack trace only for logging (not in response)
    if (options.stack) {
      this.stack = options.stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default ApiError;
