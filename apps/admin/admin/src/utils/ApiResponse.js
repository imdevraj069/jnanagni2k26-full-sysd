class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    this.data = data || null;
    this.error = null;  // Explicitly set for consistency
    this.timestamp = new Date().toISOString();
  }
}

export default ApiResponse;
