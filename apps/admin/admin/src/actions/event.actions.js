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
export async function updateVolunteerRequestStatus(volunteerId, statusData) {
  try {
    const response = await apiClient.put(`/volunteer-requests/${volunteerId}`, statusData);
    return response;
  } catch (error) {
    console.error('Error updating volunteer status:', error);
    throw error;
  }
}
