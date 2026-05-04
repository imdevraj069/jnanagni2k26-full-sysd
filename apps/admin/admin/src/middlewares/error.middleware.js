import ApiError from "../utils/ApiError.js";

const errorMiddleware = (err, req, res, next) => {
  let error = err;

  // 🔴 STEP 1: Log the FULL error internally (for debugging)
  console.error("[ERROR LOG]", {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    statusCode: err.statusCode || 500,
    message: err.message,
    stack: err.stack,
    userId: req.user?._id || "anonymous",
    ip: req.ip
  });

  // 🔴 STEP 2: Convert non-ApiError errors
  if (!(error instanceof ApiError)) {
    // Handle specific error types
    if (error.name === "ValidationError") {
      error = new ApiError(400, "Validation failed", {
        code: "VALIDATION_ERROR",
        details: Object.keys(error.errors || {}).map(field => ({
          field,
          message: "Invalid value provided",
          code: "INVALID_VALUE"
        })),
        hint: "Please review your input and try again"
      });
    } else if (error.name === "CastError") {
      // MongoDB invalid ID
      error = new ApiError(400, "Invalid ID format", {
        code: "INVALID_ID",
        hint: "The ID you provided is not valid"
      });
    } else if (error.code === 11000) {
      // MongoDB duplicate key
      const field = Object.keys(error.keyPattern)[0];
      error = new ApiError(409, `${field} already exists`, {
        code: "DUPLICATE_ENTRY",
        details: [{ field, message: "This value is already in use" }],
        hint: "Please use a different value"
      });
    } else if (error.statusCode === 401 || error.message?.includes("Unauthorized")) {
      error = new ApiError(401, "Authentication required", {
        code: "UNAUTHORIZED",
        hint: "Please login to continue"
      });
    } else {
      // Generic server error - don't expose details
      error = new ApiError(500, "An unexpected error occurred", {
        code: "INTERNAL_SERVER_ERROR",
        hint: "Our team has been notified. Please try again later."
      });
    }
  }

  // 🔴 STEP 3: Build clean response
  const response = {
    statusCode: error.statusCode,
    success: false,
    message: error.message,
    data: null,
    error: error.error || {
      code: "UNKNOWN_ERROR",
      details: [],
      hint: null
    },
    timestamp: error.timestamp
  };

  // 🔴 STEP 4: Send response
  res.status(error.statusCode).json(response);
};

export default errorMiddleware;
