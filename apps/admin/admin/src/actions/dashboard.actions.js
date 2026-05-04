'use server';

import { 
  getAllUsers, 
  getAllEvents, 
  getEventById as apiGetEventById,
  getPendingPayments as apiGetPendingPayments,
  getUnverifiedUsers as apiGetUnverifiedUsers,
  verifyPayment as apiVerifyPayment,
  createEvent,
  getAllCategories,
  getCategoryById as apiGetCategoryById,
  createCategory,
  deleteCategory,
  searchUsers,
  getMyCategories as apiGetMyCategories,
  getMyEvents as apiGetMyEvents,
  getMyRegistrations as apiGetMyRegistrations,
  addCoordinator,
  addVolunteer,
  getEventRegistrations,
  updateEvent,
  deleteEvent,
  updateCategory,
  updateRegistrationStatus as apiUpdateRegistrationStatus,
  getUsersByRole as apiGetUsersByRole,
  getUserById as apiGetUserById,
  updateUser as apiUpdateUser,
  deleteUser as apiDeleteUser,
  changeUserRole as apiChangeUserRole,
  verifyUserEmail as apiVerifyUserEmail,
  adminVerifyUserEmail as apiAdminVerifyUserEmail,
  getUserByJnanagniId as apiGetUserByJnanagniId,
  getDashboardStatsAPI,
  getAnalyticsAPI,
  getEventVolunteerRequests as apiGetEventVolunteerRequests,
  updateVolunteerRequestStatus as apiUpdateVolunteerRequestStatus,
  getRounds as apiGetRounds,
  createRound as apiCreateRound,
  activateRound as apiActivateRound,
  deleteRound as apiDeleteRound,
  markAttendance as apiMarkAttendance,
  markAbsent as apiMarkAbsent,
  getAttendanceStats as apiGetAttendanceStats,
  getAttendanceList as apiGetAttendanceList,
  getUserCertificates as apiGetUserCertificates,
  getFinalWinners as apiGetFinalWinners,
  getCertificateById as apiGetCertificateById,
  getWinnerCertificatesByEvent as apiGetWinnerCertificatesByEvent,
  getParticipationCertificatesByEvent as apiGetParticipationCertificatesByEvent,
  getAllCertificatesByEvent as apiGetAllCertificatesByEvent,
} from '@/lib/api';
import { 
  getAllRegistrationsGlobal,
  getEventResults,
  createResults,
  publishResults,
  deleteResults,
  getPublicResults,
  getQualifiedTeams
} from '@/lib/api';

export async function getDashboardStats() {
  try {
    const response = await getDashboardStatsAPI();
    // API returns { success: true, data: { totalUsers: ... } }
    return response.data || response;
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    // Fallback to zeros if API fails
    return {
      totalUsers: 0,
      totalEvents: 0,
      totalRegistrations: 0,
      pendingPayments: 0,
    };
  }
}

// NEW FUNCTION
export async function getAnalytics() {
  try {
    const response = await getAnalyticsAPI();
    return response.data || response;
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return null;
  }
}

export async function getUsers(page = 1, limit = 10) {
  try {
    const response = await getAllUsers(page, limit);
    return response;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
}

export async function getEvents(page = 1, limit = 10) {
  try {
    const response = await getAllEvents(page, limit);
    return response;
  } catch (error) {
    console.error('Error fetching events:', error);
    throw error;
  }
}

export async function getEventById(eventId) {
  try {
    const response = await apiGetEventById(eventId);
    return response;
  } catch (error) {
    console.error('Error fetching event:', error);
    throw error;
  }
}

export async function createEventAction(eventData) {
  try {
    // Create the event first
    const response = await createEvent(eventData);
    const eventId = response.data?._id || response._id;

    // Add coordinators if provided
    if (eventData.coordinatorIds && eventData.coordinatorIds.length > 0) {
      for (const coordinatorId of eventData.coordinatorIds) {
        try {
          await addCoordinator(eventId, coordinatorId);
        } catch (err) {
          console.error(`Error adding coordinator ${coordinatorId}:`, err);
        }
      }
    }

    // Add volunteers if provided
    if (eventData.volunteerIds && eventData.volunteerIds.length > 0) {
      for (const volunteerId of eventData.volunteerIds) {
        try {
          await addVolunteer(eventId, volunteerId);
        } catch (err) {
          console.error(`Error adding volunteer ${volunteerId}:`, err);
        }
      }
    }

    return response;
  } catch (error) {
    console.error('Error creating event:', error);
    throw error;
  }
}

export async function getCategories() {
  try {
    const response = await getAllCategories();
    return response;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
}

export async function getCategoryById(categoryId) {
  try {
    const response = await apiGetCategoryById(categoryId);
    return response;
  } catch (error) {
    console.error('Error fetching category:', error);
    throw error;
  }
}

export async function createCategoryAction(categoryData) {
  try {
    const response = await createCategory(categoryData);
    return response;
  } catch (error) {
    console.error('Error creating category:', error);
    throw error;
  }
}

export async function deleteCategoryAction(id) {
  try {
    const response = await deleteCategory(id);
    return response;
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
}

export async function searchUsersAction(query) {
  try {
    const response = await searchUsers(query);
    return response;
  } catch (error) {
    console.error('Error searching users:', error);
    throw error;
  }
}

export async function getUsersByRoleAction(role) {
  try {
    const response = await apiGetUsersByRole(role);
    return response;
  } catch (error) {
    console.error('Error fetching users by role:', error);
    throw error;
  }
}

export async function getMyCategories() {
  try {
    const response = await apiGetMyCategories();
    return response;
  } catch (error) {
    console.error('Error fetching my categories:', error);
    throw error;
  }
}

export async function getMyEvents() {
  try {
    const response = await apiGetMyEvents();
    return response;
  } catch (error) {
    console.error('Error fetching my events:', error);
    throw error;
  }
}

export async function getMyRegistrations() {
  try {
    const response = await apiGetMyRegistrations();
    return response;
  } catch (error) {
    console.error('Error fetching my registrations:', error);
    throw error;
  }
}

export async function addCoordinatorAction(eventId, coordinatorId) {
  try {
    const response = await addCoordinator(eventId, coordinatorId);
    return response;
  } catch (error) {
    console.error('Error adding coordinator:', error);
    throw error;
  }
}

export async function addVolunteerAction(eventId, volunteerId) {
  try {
    const response = await addVolunteer(eventId, volunteerId);
    return response;
  } catch (error) {
    console.error('Error adding volunteer:', error);
    throw error;
  }
}

export async function getEventRegistrationsAction(eventId, page = 1, limit = 20) {
  try {
    const response = await getEventRegistrations(eventId, page, limit);
    return response;
  } catch (error) {
    console.error('Error fetching event registrations:', error);
    throw error;
  }
}

export async function updateEventAction(eventId, eventData) {
  try {
    const response = await updateEvent(eventId, eventData);
    return response;
  } catch (error) {
    console.error('Error updating event:', error);
    throw error;
  }
}

export async function deleteEventAction(eventId) {
  try {
    const response = await deleteEvent(eventId);
    return response;
  } catch (error) {
    console.error('Error deleting event:', error);
    throw error;
  }
}

export async function updateCategoryAction(categoryId, categoryData) {
  try {
    const response = await updateCategory(categoryId, categoryData);
    return response;
  } catch (error) {
    console.error('Error updating category:', error);
    throw error;
  }
}

export async function updateRegistrationStatus(registrationId, status) {
  try {
    const response = await apiUpdateRegistrationStatus(registrationId, status);
    return response;
  } catch (error) {
    console.error('Error updating registration status:', error);
    throw error;
  }
}

export async function getPendingPaymentsAction() {
  try {
    const response = await apiGetPendingPayments();
    return response;
  } catch (error) {
    console.error('Error fetching pending payments:', error);
    throw error;
  }
}

export async function verifyPaymentAction(userId) {
  try {
    const response = await apiVerifyPayment(userId);
    return response;
  } catch (error) {
    console.error('Error verifying payment:', error);
    throw error;
  }
}

export async function getUnverifiedUsers() {
  try {
    const response = await apiGetUnverifiedUsers();
    return response;
  } catch (error) {
    console.error('Error fetching unverified users:', error);
    throw error;
  }
}

export async function getUserByIdAction(userId) {
  try {
    const response = await apiGetUserById(userId);
    return response;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
}

export async function updateUserAction(userId, userData) {
  try {
    const response = await apiUpdateUser(userId, userData);
    return response;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}

export async function deleteUserAction(userId) {
  try {
    const response = await apiDeleteUser(userId);
    return response;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

export async function changeUserRoleAction(userId, roleData) {
  try {
    const response = await apiChangeUserRole(userId, roleData);
    return response;
  } catch (error) {
    console.error('Error changing user role:', error);
    throw error;
  }
}

export async function verifyUserEmailAction(email) {
  try {
    const response = await apiVerifyUserEmail(email);
    return response;
  } catch (error) {
    console.error('Error verifying email:', error);
    throw error;
  }
}

export async function getUserByJnanagniIdAction(jnanagniId) {
  try {
    const response = await apiGetUserByJnanagniId(jnanagniId);
    return response;
  } catch (error) {
    console.error('Error fetching user by jnanagni ID:', error);
    throw error;
  }
}

// Get volunteer requests by event
export async function getVolunteerRequestsByEvent(eventId) {
  try {
    const response = await apiClient.get(`/volunteer-requests/event/${eventId}`);
    return response;
  } catch (error) {
    console.error('Error fetching volunteer requests:', error);
    throw error;
  }
}

// Submit volunteer request
export async function submitVolunteerRequestAction(eventId, formData) {
  try {
    const response = await apiClient.post(`/volunteer-requests/${eventId}`, formData);
    return response;
  } catch (error) {
    console.error('Error submitting volunteer request:', error);
    throw error;
  }
}

// Update volunteer request status (admin only)
export async function updateVolunteerRequestStatusAction(volunteerId, status, adminNote = '') {
  try {
    const response = await apiUpdateVolunteerRequestStatus(volunteerId, status, adminNote);
    return response?.data || response;
  } catch (error) {
    console.error('Error updating volunteer status:', error);
    throw error;
  }
}

// Approve volunteer request and add to event
export async function approveVolunteerRequestAction(volunteerId, eventId, userId) {
  try {
    // Update status to approved
    await apiUpdateVolunteerRequestStatus(volunteerId, 'approved');
    // Add volunteer to event
    // await addVolunteer(eventId, userId);
    return { success: true };
  } catch (error) {
    console.error('Error approving volunteer:', error);
    throw error;
  }
}

// Admin Verify User Email (without token)
export async function adminVerifyUserEmailAction(userId, email) {
  try {
    const response = await apiAdminVerifyUserEmail(userId, email);
    return response;
  } catch (error) {
    console.error('Error verifying user email:', error);
    throw error;
  }
}

export async function getEventVolunteerRequestsAction(eventId, page = 1, limit = 20) {
  try {
    const response = await apiGetEventVolunteerRequests(eventId, page, limit);
    console.log('Volunteer requests response:', response);
    return response?.data || response;
  } catch (error) {
    console.error('Error fetching volunteer requests:', error);
    throw error;
  }
}


export async function getAllRegistrationsAction() {
  try {
    const response = await getAllRegistrationsGlobal();
    return response;
  } catch (error) {
    console.error('Error fetching all registrations:', error);
    throw error;
  }
}

export async function getEventResultsAction(eventId, roundId) {
  try {
    const response = await getEventResults(eventId, roundId);
    console.log('Raw getEventResults response:', response);
    return response;
  } catch (error) {
    // Return null if 404 (no results found yet)
    if (error.status === 404) return null;
    console.error('Error fetching results:', error);
    throw error;
  }
}

export async function createResultsAction(eventId, roundId, data) {
  try {
    const response = await createResults(eventId, roundId, data);
    return response;
  } catch (error) {
    console.error('Error creating results:', error);
    throw error;
  }
}

export async function saveResultsAction(eventId, roundId, data) {
  try {
    // If published flag is true, use publish endpoint; otherwise use create/update endpoint
    const response = data.published 
      ? await publishResults(eventId, roundId, data)
      : await createResults(eventId, roundId, data);
    return response;
  } catch (error) {
    console.error('Error saving results:', error);
    throw error;
  }
}

export async function deleteEventResultsAction(eventId, roundId) {
  try {
    const response = await deleteResults(eventId, roundId);
    return response;
  } catch (error) {
    console.error('Error deleting results:', error);
    throw error;
  }
}

// ==========================================
// PASS MANAGEMENT ACTIONS
// ==========================================

export async function getPassOrders(page = 1, limit = 10, status = '') {
  try {
    const {
      getPassOrders: apiGetPassOrders
    } = await import('@/lib/api');
    const response = await apiGetPassOrders(page, limit, status);
    return response;
  } catch (error) {
    console.error('Error fetching pass orders:', error);
    throw error;
  }
}

export async function getPassOrderDetailsAction(orderId) {
  try {
    const {
      getPassOrderDetails: apiGetPassOrderDetails
    } = await import('@/lib/api');
    const response = await apiGetPassOrderDetails(orderId);
    return response;
  } catch (error) {
    console.error('Error fetching order details:', error);
    throw error;
  }
}

export async function verifyPassOrderAction(orderId) {
  try {
    const {
      verifyPassOrder: apiVerifyPassOrder
    } = await import('@/lib/api');
    const response = await apiVerifyPassOrder(orderId);
    return response;
  } catch (error) {
    console.error('Error verifying order:', error);
    throw error;
  }
}

export async function rejectPassOrderAction(orderId, reason = '') {
  try {
    const {
      rejectPassOrder: apiRejectPassOrder
    } = await import('@/lib/api');
    const response = await apiRejectPassOrder(orderId);
    return response;
  } catch (error) {
    console.error('Error rejecting order:', error);
    throw error;
  }
}

// ==========================================
// ROUNDS MANAGEMENT ACTIONS
// ==========================================

export async function getRoundsAction(eventId) {
  try {
    const response = await apiGetRounds(eventId);
    return response?.data || response || [];
  } catch (error) {
    console.error('Error fetching rounds:', error);
    throw error;
  }
}

export async function createRoundAction(eventId, roundData) {
  try {
    const response = await apiCreateRound(eventId, roundData);
    return response?.data || response;
  } catch (error) {
    console.error('Error creating round:', error);
    throw error;
  }
}

export async function activateRoundAction(eventId, roundId) {
  try {
    const response = await apiActivateRound(eventId, roundId);
    return response?.data || response;
  } catch (error) {
    console.error('Error activating round:', error);
    throw error;
  }
}

export async function deleteRoundAction(eventId, roundId) {
  try {
    const response = await apiDeleteRound(eventId, roundId);
    return response?.data || response;
  } catch (error) {
    console.error('Error deleting round:', error);
    throw error;
  }
}

// ==========================================
// ATTENDANCE MANAGEMENT ACTIONS
// ==========================================

export async function markAttendanceAction(jnanagniId, eventId, roundId, force = false) {
  try {
    const response = await apiMarkAttendance({
      jnanagniId,
      eventId,
      roundId,
      force
    });
    return response?.data || response;
  } catch (error) {
    console.error('Error marking attendance:', error);
    throw error;
  }
}

export async function markAbsentAction(jnanagniId, eventId, roundId) {
  try {
    const response = await apiMarkAbsent({
      jnanagniId,
      eventId,
      roundId
    });
    return response?.data || response;
  } catch (error) {
    console.error('Error marking absent:', error);
    throw error;
  }
}

export async function getAttendanceStatsAction(eventId, roundId) {
  try {
    const response = await apiGetAttendanceStats(eventId, roundId);
    return response?.data || response;
  } catch (error) {
    console.error('Error fetching attendance stats:', error);
    throw error;
  }
}

export async function getAttendanceListAction(eventId, roundId) {
  try {
    const response = await apiGetAttendanceList(eventId, roundId);
    return response?.data || response || [];
  } catch (error) {
    console.error('Error fetching attendance list:', error);
    throw error;
  }
}

// ==========================================
// CERTIFICATES MANAGEMENT ACTIONS
// ==========================================

export async function getUserCertificatesAction(userId) {
  try {
    const response = await apiGetUserCertificates(userId);
    return response?.data || response || [];
  } catch (error) {
    console.error('Error fetching user certificates:', error);
    throw error;
  }
}

export async function getFinalWinnersAction(eventId) {
  try {
    const response = await apiGetFinalWinners(eventId);
    return response?.data || response || [];
  } catch (error) {
    console.error('Error fetching final winners:', error);
    throw error;
  }
}

export async function getCertificateByIdAction(certificateId) {
  try {
    const response = await apiGetCertificateById(certificateId);
    return response?.data || response;
  } catch (error) {
    console.error('Error fetching certificate:', error);
    throw error;
  }
}

export async function getWinnerCertificatesByEventAction(eventId) {
  try {
    const response = await apiGetWinnerCertificatesByEvent(eventId);
    return response?.data || response || [];
  } catch (error) {
    console.error('Error fetching winner certificates:', error);
    throw error;
  }
}

export async function getParticipationCertificatesByEventAction(eventId) {
  try {
    const response = await apiGetParticipationCertificatesByEvent(eventId);
    return response?.data || response || [];
  } catch (error) {
    console.error('Error fetching participation certificates:', error);
    throw error;
  }
}

export async function getAllCertificatesByEventAction(eventId) {
  try {
    const response = await apiGetAllCertificatesByEvent(eventId);
    return response?.data || response || [];
  } catch (error) {
    console.error('Error fetching all certificates:', error);
    throw error;
  }
}
