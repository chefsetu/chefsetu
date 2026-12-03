export const VALIDATION_PATTERNS = {
  // Matches RegisterRequest & ResetPasswordRequest password pattern in Swagger
  PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+=-]).{8,72}$/,
  // Matches VerifyOtpRequest & ResetPasswordRequest 6-digit OTP pattern
  OTP: /^\d{6}$/,
  // Matches RegisterRequest & Company/Employer phone pattern
  PHONE: /^$|^[+]?[0-9\s()-]{7,25}$/,
};

export const extractApiError = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
  if (!error) return fallbackMessage;

  // Backend ApiResponse envelope error message
  const responseData = error.response?.data;
  if (responseData) {
    if (typeof responseData.message === 'string' && responseData.message.trim()) {
      return responseData.message;
    }
    // Spring Boot MethodArgumentNotValidException field errors map if present
    if (responseData.errors && typeof responseData.errors === 'object') {
      const firstError = Object.values(responseData.errors)[0];
      if (typeof firstError === 'string') return firstError;
    }
  }

  if (error.message === 'Network Error') {
    return 'Unable to connect to ChefSetu server. Please check your connection.';
  }

  return error.message || fallbackMessage;
};