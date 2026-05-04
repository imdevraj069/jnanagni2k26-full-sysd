import ApiError from "./ApiError.js";

/**
 * Transform field validation errors into safe format
 * @param {Object} errors - Validation errors object
 * @returns {ApiError} - Properly formatted error
 */
export const formatValidationError = (errors) => {
  const details = Object.entries(errors).map(([field, message]) => ({
    field,
    message: message || "Invalid value",
    code: "INVALID_FIELD"
  }));

  return new ApiError(400, "Validation failed", {
    code: "VALIDATION_ERROR",
    details,
    hint: "Please check the highlighted fields and try again"
  });
};

/**
 * Safe MongoDB error handler
 */
export const handleDatabaseError = (err) => {
  // Don't expose MongoDB details
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return new ApiError(409, `${field} already exists`, {
      code: "DUPLICATE_ENTRY",
      details: [{ field, message: "This value is already registered" }],
      hint: "Please use a different value"
    });
  }

  if (err.name === "CastError") {
    return new ApiError(400, "Invalid ID format", {
      code: "INVALID_ID",
      hint: "The ID you provided is not valid"
    });
  }

  if (err.name === "ValidationError") {
    const details = Object.keys(err.errors || {}).map(field => ({
      field,
      message: "Invalid value",
      code: "INVALID_FIELD"
    }));

    return new ApiError(422, "Data validation failed", {
      code: "VALIDATION_ERROR",
      details,
      hint: "Please review your input"
    });
  }

  // Generic database error
  return new ApiError(500, "Database operation failed", {
    code: "DATABASE_ERROR",
    hint: "An error occurred while processing your request"
  });
};

/**
 * Business logic validation error handler
 */
export const formatBusinessLogicError = (message, details = [], hint = null) => {
  return new ApiError(400, message, {
    code: "BUSINESS_LOGIC_ERROR",
    details,
    hint: hint || "Please check your request and try again"
  });
};
