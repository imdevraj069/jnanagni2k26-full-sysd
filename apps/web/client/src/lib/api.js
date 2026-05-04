// API Base URL - Change this to your production URL when deploying
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://node.jnanagni.in';
// export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8001';

export const PAYMENT_FORM_URL = 'https://forms.gle/6n88uv6BWQ5P6sDa6';

// API Response handler
const handleResponse = async (response) => {
  const data = await response.json();
  
  // Handle both wrapped and direct responses
  // If it's an array or doesn't have success field, return as-is
  if (Array.isArray(data) || data.success === undefined) {
    return data;
  }
  
  // If it has success field but it's false, throw error
  if (!data.success) {
    throw new Error(data.message || 'Something went wrong');
  }
  
  return data;
};

// API Error handler
const handleError = (error) => {
  console.error('API Error:', error);
  
  // Handle specific error cases
  if (error.message.includes('401') || error.message.includes('Unauthorized')) {
    // Token expired or invalid
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
  }
  
  throw error;
};

// ==================== Auth Endpoints ====================

export const authAPI = {
  // Register new user
  register: async (userData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Login user
  login: async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await handleResponse(response);
      
      // Store token and user in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('authToken', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
      }
      
      return data;
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get current user
  getCurrentUser: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Verify email
  verifyEmail: async (jnanagniId, token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/verify-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jnanagniId, token }),
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Resend verification email
  resendVerification: async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/resend-verification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Forgot password
  forgotPassword: async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Reset password
  resetPassword: async (email, otp, newPassword) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp, password : newPassword }),
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

// ==================== Event Endpoints ====================

export const eventsAPI = {
  // Get all events with pagination support
  getAllEvents: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      if (filters.isRegistrationOpen !== undefined) {
        params.append('isRegistrationOpen', filters.isRegistrationOpen);
      }
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);
      
      const url = `${API_BASE_URL}/api/v1/events${params.toString() ? `?${params}` : ''}`;
      const response = await fetch(url);
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get event by ID
  getEventById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/events/find/${id}`);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get event by slug
  getEventBySlug: async (slug) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/events/slug/${slug}`);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get all categories
  getAllCategories: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/events/categories`);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get events by category with pagination support
  getEventsByCategory: async (categoryId, filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);
      
      const url = `${API_BASE_URL}/api/v1/events/category/${categoryId}${params.toString() ? `?${params}` : ''}`;
      const response = await fetch(url);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Register for event
  registerForEvent: async (token, eventData) => {
    try {
      const formData = new FormData();
      
      // Add non-file fields
      formData.append('eventId', eventData.eventId);
      if (eventData.teamName) formData.append('teamName', eventData.teamName);
      if (eventData.submissionData) {
        formData.append('submissionData', JSON.stringify(eventData.submissionData));
      }
      
      // Add file fields if any
      if (eventData.files) {
        Object.keys(eventData.files).forEach(key => {
          formData.append(key, eventData.files[key]);
        });
      }
      
      const response = await fetch(`${API_BASE_URL}/api/v1/events/register`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get user's registrations
  getMyRegistrations: async (token, userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/events/registrations/me/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get my invites
  getMyInvites: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/events/my-invites`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Invite team member
  inviteTeamMember: async (token, registrationId, payload) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/events/team/${registrationId}/invite`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Remove team member
  removeTeamMember: async (token, registrationId, memberId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/events/team/${registrationId}/remove/${memberId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Respond to invite
  respondToInvite: async (token, registrationId, payload) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/events/team/${registrationId}/respond`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Submit volunteer request
  submitVolunteerRequest: async (token, eventId, formData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/volunteer-requests/submit/${eventId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get my volunteer requests
  getMyVolunteerRequests: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/volunteer-requests/my-requests`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

// ==================== Query/Contact Endpoints ====================

export const queryAPI = {
  // Create a new query
  createQuery: async (queryData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/queries/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(queryData),
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

// ==================== User Endpoints ====================

export const userAPI = {
  // Get user by Jnanagni ID (scanner)
  getUserByJnanagniId: async (token, jnanagniId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/users/scan/${jnanagniId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Check payment status
  checkPaymentStatus: async (token, jnanagniId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/users/payment-status/${jnanagniId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

// ==================== Pass Endpoints ====================

export const passAPI = {
  // Get all available passes
  getAllPasses: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/passes`);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

// ==================== Pass Order Endpoints ====================

export const passOrderAPI = {
  // Request a pass purchase
  requestPassPurchase: async (token, orderData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/pass-orders/purchase`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Request a pass upgrade
  requestPassUpgrade: async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/pass-orders/upgrade`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get user's pass orders
  getUserPassOrders: async (token, userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/pass-orders/user/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get user's pass status
  getUserPassStatus: async (token, userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/pass-orders/status/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

// ==================== Certificate Endpoints ====================

export const certificateAPI = {
  // Get all certificates for a user (Protected)
  getUserCertificates: async (token, userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/certificates/user/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get certificate by ID (Public)
  getCertificateById: async (certificateId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/certificates/certificate/${certificateId}`);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get final winners (top 3) for an event (Public)
  getEventWinners: async (eventId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/certificates/event/${eventId}/winners`);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get all certificates for an event (Public)
  getAllEventCertificates: async (eventId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/certificates/event/${eventId}/all`);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get winner certificates for an event (Public)
  getWinnerCertificates: async (eventId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/certificates/event/${eventId}/winners-certificates`);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get participation certificates for an event (Public)
  getParticipationCertificates: async (eventId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/certificates/event/${eventId}/participation`);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },

  // Get completion certificates for an event (Public)
  getCompletionCertificates: async (eventId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/certificates/event/${eventId}/completion`);
      return await handleResponse(response);
    } catch (error) {
      throw handleError(error);
    }
  },
};

export default {
  authAPI,
  eventsAPI,
  userAPI,
  queryAPI,
  passAPI,
  passOrderAPI,
  certificateAPI,
};
