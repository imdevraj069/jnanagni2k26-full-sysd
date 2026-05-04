'use server';

import { cookies } from 'next/headers';

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1` : 'http://localhost:8001/api/v1';

async function getToken() {
  const cookieStore = await cookies();
  return cookieStore.get('token')?.value;
}

async function setToken(token) {
  const cookieStore = await cookies();
  cookieStore.set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 Days
    sameSite: 'strict',
  });
}

async function removeToken() {
  const cookieStore = await cookies();
  cookieStore.delete('token');
}

async function request(endpoint, options = {}) {
  const token = await getToken();
  
  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // FIX: Only set JSON content type if the body is NOT FormData
  // When sending FormData (files), the browser must set the Content-Type to include the boundary.
  const isFormData = options.body instanceof FormData;
  
  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const config = {
    ...options,
    headers,
    cache: options.cache || 'no-store',
  };

  try {
    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, config);
    
    if (response.status === 204) return { success: true };

    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('[API Error] Non-JSON response:', text.substring(0, 200));
      throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
    }

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(data.message || 'API request failed');
      error.status = response.status;
      error.statusCode = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    console.error(`[Admin API Error] ${endpoint}:`, error);
    throw error;
  }
}

// --- Authentication ---
export async function login(email, password) {
  const response = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  
  if (response.data?.token) {
    await setToken(response.data.token);
  }
  return response;
}

export async function logout() {
  await removeToken();
}

export async function getCurrentUser() {
  return request('/auth/me');
}

// --- User Management ---
export async function getAllUsers(page = 1, limit = 10) {
  return request(`/users/all/users?page=${page}&limit=${limit}`);
}

export async function getUserById(id) {
  return request(`/users/${id}`);
}

export async function updateUser(userId, userData) {
  return request(`/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(userData),
  });
}

export async function getUserByJnanagniId(jnanagniId) {
  return request(`/users/scan/${jnanagniId}`);
}

export async function getUsersByRole(role) {
  return request(`/users/role/${role}`);
}

export async function getUsersBySpecialRole(specialRole) {
  return request(`/users/special-role/${specialRole}`);
}

export async function changeUserRole(userId, roleData) {
  return request(`/users/role/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(roleData),
  });
}

export async function deleteUser(userId) {
  return request(`/users/${userId}`, {
    method: 'DELETE',
  });
}

export async function getPaymentStatus(jnanagniId) {
  return request(`/users/payment-status/${jnanagniId}`);
}

export async function getPendingPayments() {
  return request('/users/payments/pending');
}

export async function getUnverifiedUsers() {
  return request('/users/all/unverified');
}

export async function verifyPayment(userId) {
  return request(`/users/payments/verify/${userId}`, {
    method: 'PUT',
  });
}

export async function verifyUserEmail(email) {
  return request('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function adminVerifyUserEmail(userId, email) {
  return request('/admin/users/verify-email', {
    method: 'POST',
    body: JSON.stringify({ userId, email }),
  });
}

// --- Event Categories ---
export async function getAllCategories() {
  return request('/events/categories');
}

export async function getCategoryById(id) {
  return request(`/events/categories/${id}`);
}

// FIX: Handle FormData for Category Creation
export async function createCategory(categoryData) {
  const isFormData = categoryData instanceof FormData;
  return request('/admin/categories', {
    method: 'POST',
    body: isFormData ? categoryData : JSON.stringify(categoryData),
  });
}

// FIX: Handle FormData for Category Updates
export async function updateCategory(id, categoryData) {
  const isFormData = categoryData instanceof FormData;
  return request(`/admin/categories/${id}`, {
    method: 'PUT',
    body: isFormData ? categoryData : JSON.stringify(categoryData),
  });
}

export async function deleteCategory(id) {
  return request(`/admin/categories/${id}`, {
    method: 'DELETE',
  });
}

// --- Events ---
export async function getAllEvents(page = 1, limit = 10) {
  return request(`/events?page=${page}&limit=${limit}`);
}

export async function getEventById(id) {
  return request(`/admin/events/${id}`);
}

export async function getEventsByCategory(categoryId, page = 1, limit = 10) {
  return request(`/events/category/${categoryId}?page=${page}&limit=${limit}`);
}

// FIX: Handle FormData for Event Creation
export async function createEvent(eventData) {
  const isFormData = eventData instanceof FormData;
  return request('/admin/events', {
    method: 'POST',
    body: isFormData ? eventData : JSON.stringify(eventData),
  });
}

// FIX: Handle FormData for Event Updates
export async function updateEvent(id, eventData) {
  const isFormData = eventData instanceof FormData;
  return request(`/admin/events/${id}`, {
    method: 'PUT',
    body: isFormData ? eventData : JSON.stringify(eventData),
  });
}

export async function deleteEvent(id) {
  return request(`/admin/events/${id}`, {
    method: 'DELETE',
  });
}

export async function addCoordinator(eventId, coordinatorId) {
  return request(`/admin/events/${eventId}/coordinator`, {
    method: 'POST',
    body: JSON.stringify({ coordinatorId }),
  });
}

export async function addVolunteer(eventId, volunteerId) {
  return request(`/admin/events/${eventId}/volunteer`, {
    method: 'POST',
    body: JSON.stringify({ volunteerId }),
  });
}

// --- Registrations ---
export async function getEventRegistrations(eventId, page = 1, limit = 20) {
  return request(`/admin/events/${eventId}/registrations?page=${page}&limit=${limit}`);
}

export async function getRegistrationById(id) {
  return request(`/events/registrations/${id}`);
}

export async function getUserRegistrations(userId) {
  return request(`/events/registrations/me/${userId}`);
}

export async function updateRegistrationStatus(id, status) {
  return request(`/admin/registrations/${id}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
}

export async function deleteRegistration(id) {
  return request(`/admin/registrations/${id}`, {
    method: 'DELETE',
  });
}

// --- User Search & Role Limited Data ---
export async function searchUsers(query) {
  return request(`/users/all/users?search=${query}`);
}

export async function getMyCategories() {
  return request('/admin/my-categories');
}

export async function getMyEvents() {
  return request('/admin/my-events');
}

export async function getMyRegistrations() {
  return request('/admin/my-registrations');
}

// --- Volunteer Requests ---
export async function getEventVolunteerRequests(eventId, page = 1, limit = 20) {
  return request(`/admin/events/${eventId}/volunteer-requests?page=${page}&limit=${limit}`);
}

export async function updateVolunteerRequestStatus(volunteerId, status, adminNote = '') {
  return request(`/admin/volunteer-requests/${volunteerId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status, adminNote }),
  });
}

// --- Admin Stats ---
export async function getDashboardStatsAPI() {
  return request('/admin/stats/overview');
}

export async function getAnalyticsAPI() {
  return request('/admin/stats/analytics');
}

export async function getAllRegistrationsGlobal() {
  return request('/admin/registrations'); // Fetches ALL registrations
}

// --- RESULTS MANAGEMENT ---
export async function getEventResults(eventId, roundId) {
  // Fetch results for a specific round
  return request(`/results/${eventId}/round/${roundId}/admin`);
}

export async function createResults(eventId, roundId, resultData) {
  return request(`/results/${eventId}/round/${roundId}`, {
    method: 'POST',
    body: JSON.stringify(resultData),
  });
}

export async function publishResults(eventId, roundId, resultData) {
  return request(`/results/${eventId}/round/${roundId}/publish`, {
    method: 'PUT',
    body: JSON.stringify(resultData),
  });
}

export async function deleteResults(eventId, roundId) {
  return request(`/results/${eventId}/round/${roundId}`, {
    method: 'DELETE',
  });
}

export async function getPublicResults(eventId, roundId) {
  return request(`/results/${eventId}/round/${roundId}`);
}

export async function getQualifiedTeams(eventId, roundId) {
  return request(`/results/${eventId}/round/${roundId}/qualified`);
}

export async function getAllPasses() {
  return request('/passes');
}

export async function createOrUpdatePass(passData) {
  const isFormData = passData instanceof FormData;
  return request('/passes/config', {
    method: 'POST',
    body: isFormData ? passData : JSON.stringify(passData),
  });
}

export async function getPassOrders(page = 1, limit = 10, status = '') {
  const query = new URLSearchParams();
  query.append('page', page);
  query.append('limit', limit);
  if (status) query.append('paymentStatus', status);
  return request(`/pass-orders?${query.toString()}`);
}

export async function getPassOrderDetails(orderId) {
  return request(`/pass-orders/orders/${orderId}`);
}

export async function verifyPassOrder(orderId) {
  return request(`/pass-orders/verify/${orderId}`, {
    method: 'PUT',
    body: JSON.stringify({ status: 'verified' }),
  });
}

export async function rejectPassOrder(orderId) {
  return request(`/pass-orders/reject/${orderId}`, {
    method: 'PUT',
    body: JSON.stringify({ status: 'rejected' }),
  });
}

export async function getUserPassStatus(userId) {
  return request(`/pass-orders/status/${userId}`);
}

export async function assignPassToUser(userId, passId) {
  return request('/passes/assign', {
    method: 'POST',
    body: JSON.stringify({ userId, passId }),
  });
}

export async function removePassFromUser(userId, passId) {
  return request('/passes/remove', {
    method: 'POST',
    body: JSON.stringify({ userId, passId }),
  });
}

export async function deletePass(passId) {
  return request(`/passes/delete`, {
    method: 'DELETE',
    body: JSON.stringify({ passId }),
  });
}

// --- ROUNDS MANAGEMENT ---
export async function getRounds(eventId) {
  return request(`/results/${eventId}/rounds`);
}

export async function createRound(eventId, roundData) {
  return request(`/results/${eventId}/rounds`, {
    method: 'POST',
    body: JSON.stringify(roundData),
  });
}

export async function activateRound(eventId, roundId) {
  return request(`/results/${eventId}/rounds/${roundId}/activate`, {
    method: 'PUT',
    body: JSON.stringify({}),
  });
}

export async function deleteRound(eventId, roundId) {
  return request(`/results/${eventId}/rounds/${roundId}`, {
    method: 'DELETE',
  });
}

// --- ATTENDANCE MANAGEMENT ---
export async function markAttendance(attendanceData) {
  return request(`/attendance/mark`, {
    method: 'POST',
    body: JSON.stringify(attendanceData),
  });
}

export async function markAbsent(attendanceData) {
  return request(`/attendance/unmark`, {
    method: 'POST',
    body: JSON.stringify(attendanceData),
  });
}

export async function getAttendanceStats(eventId, roundId) {
  return request(`/attendance/stats/${eventId}/${roundId}`);
}

export async function getAttendanceList(eventId, roundId) {
  return request(`/attendance/${eventId}/${roundId}/list`);
}

// --- CERTIFICATES MANAGEMENT ---
export async function getUserCertificates(userId) {
  return request(`/certificates/user/${userId}`);
}

export async function getFinalWinners(eventId) {
  return request(`/certificates/event/${eventId}/winners`);
}

export async function getWinnerCertificatesByEvent(eventId) {
  return request(`/certificates/event/${eventId}/winners-certificates`);
}

export async function getParticipationCertificatesByEvent(eventId) {
  return request(`/certificates/event/${eventId}/participation`);
}

export async function getAllCertificatesByEvent(eventId) {
  return request(`/certificates/event/${eventId}/all`);
}

export async function getCertificateById(certificateId) {
  return request(`/certificates/certificate/${certificateId}`);
}