import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { eventsAPI } from '@/lib/api';

const useRegistrationStore = create(
  persist(
    (set, get) => ({
      // State
      registrations: [], // Array of user's event registrations
      volunteerRequests: [], // Array of user's volunteer requests
      invites: [], // Array of pending invites
      isLoading: false,
      error: null,

      // ==========================================
      // Initialization & Data Fetching
      // ==========================================

      // Fetch all user's registrations and invites on login
      initializeRegistrations: async (token, userId) => {
        try {
          set({ isLoading: true, error: null });

          // Fetch in parallel
          const [registrations, invites, volunteerRequests] = await Promise.all([
            eventsAPI.getMyRegistrations(token, userId),
            eventsAPI.getMyInvites(token),
            eventsAPI.getMyVolunteerRequests(token),
          ]);

          // Handle different response formats
          const regData = Array.isArray(registrations) ? registrations : registrations?.data || [];
          const invData = Array.isArray(invites) ? invites : invites?.data || [];
          const volData = Array.isArray(volunteerRequests) ? volunteerRequests : volunteerRequests?.data || [];

          set({
            registrations: regData,
            invites: invData,
            volunteerRequests: volData,
            isLoading: false,
          });
        } catch (error) {
          console.error('Failed to initialize registrations:', error);
          set({
            error: error.message,
            isLoading: false,
          });
        }
      },

      // Clear all registration data on logout
      clearRegistrations: () => {
        set({
          registrations: [],
          volunteerRequests: [],
          invites: [],
          error: null,
        });
      },

      // ==========================================
      // Check Registration Status
      // ==========================================

      // Check if user is already registered for an event
      isRegisteredForEvent: (eventId) => {
        const registrations = get().registrations;
        return registrations.some(reg => reg.event === eventId || reg.event?._id === eventId);
      },

      // Get user's registration for a specific event
      getRegistrationForEvent: (eventId) => {
        const registrations = get().registrations;
        return registrations.find(reg => reg.event === eventId || reg.event?._id === eventId);
      },

      // Check if user has applied as a volunteer for an event
      isVolunteerForEvent: (eventId) => {
        const volunteerRequests = get().volunteerRequests;
        return volunteerRequests.some(vol => vol.event === eventId || vol.event?._id === eventId);
      },

      // Get volunteer request for a specific event
      getVolunteerRequestForEvent: (eventId) => {
        const volunteerRequests = get().volunteerRequests;
        return volunteerRequests.find(vol => vol.event === eventId || vol.event?._id === eventId);
      },

      // Check if user has a pending invite for an event
      hasPendingInviteForEvent: (eventId) => {
        const invites = get().invites;
        return invites.some(
          inv => 
            (inv.event === eventId || inv.event?._id === eventId) && 
            inv.status === 'pending'
        );
      },

      // Get pending invite for a specific event
      getPendingInviteForEvent: (eventId) => {
        const invites = get().invites;
        return invites.find(
          inv => 
            (inv.event === eventId || inv.event?._id === eventId) && 
            inv.status === 'pending'
        );
      },

      // ==========================================
      // Update Registration Data
      // ==========================================

      // Add new registration when user registers for an event
      addRegistration: (registration) => {
        set((state) => {
          const exists = state.registrations.some(
            reg => reg._id === registration._id
          );
          if (exists) return state;

          return {
            registrations: [...state.registrations, registration],
          };
        });
      },

      // Update existing registration
      updateRegistration: (registrationId, updates) => {
        set((state) => ({
          registrations: state.registrations.map((reg) =>
            reg._id === registrationId ? { ...reg, ...updates } : reg
          ),
        }));
      },

      // Remove registration when user cancels
      removeRegistration: (registrationId) => {
        set((state) => ({
          registrations: state.registrations.filter(
            reg => reg._id !== registrationId
          ),
        }));
      },

      // ==========================================
      // Update Volunteer Requests
      // ==========================================

      // Add new volunteer request
      addVolunteerRequest: (volunteerRequest) => {
        set((state) => {
          const exists = state.volunteerRequests.some(
            vol => vol._id === volunteerRequest._id
          );
          if (exists) return state;

          return {
            volunteerRequests: [...state.volunteerRequests, volunteerRequest],
          };
        });
      },

      // Update volunteer request status
      updateVolunteerRequest: (requestId, updates) => {
        set((state) => ({
          volunteerRequests: state.volunteerRequests.map((vol) =>
            vol._id === requestId ? { ...vol, ...updates } : vol
          ),
        }));
      },

      // Remove volunteer request
      removeVolunteerRequest: (requestId) => {
        set((state) => ({
          volunteerRequests: state.volunteerRequests.filter(
            vol => vol._id !== requestId
          ),
        }));
      },

      // ==========================================
      // Update Invites
      // ==========================================

      // Add new invite
      addInvite: (invite) => {
        set((state) => {
          const exists = state.invites.some(
            inv => inv._id === invite._id
          );
          if (exists) return state;

          return {
            invites: [...state.invites, invite],
          };
        });
      },

      // Update invite status when user responds
      updateInviteStatus: (inviteId, status) => {
        set((state) => ({
          invites: state.invites.map((inv) =>
            inv._id === inviteId ? { ...inv, status } : inv
          ),
        }));
      },

      // Remove invite after responding
      removeInvite: (inviteId) => {
        set((state) => ({
          invites: state.invites.filter(
            inv => inv._id !== inviteId
          ),
        }));
      },

      // Respond to invite and add registration if accepted
      respondToInvite: (inviteId, accepted, registration) => {
        set((state) => {
          const newState = {
            invites: state.invites.filter(inv => inv._id !== inviteId),
            registrations: state.registrations,
          };

          // If accepted, add the registration to the store
          if (accepted && registration) {
            const exists = newState.registrations.some(
              reg => reg._id === registration._id
            );
            if (!exists) {
              newState.registrations = [...newState.registrations, registration];
            }
          }

          return newState;
        });
      },

      // ==========================================
      // Team Management
      // ==========================================

      // Add team member when leader invites someone
      inviteTeamMember: (registrationId, invitedEmail) => {
        set((state) => ({
          registrations: state.registrations.map((reg) => {
            if (reg._id === registrationId) {
              return {
                ...reg,
                members: [
                  ...(reg.members || []),
                  { email: invitedEmail, status: 'pending' },
                ],
              };
            }
            return reg;
          }),
        }));
      },

      // Remove team member
      removeTeamMember: (registrationId, memberId) => {
        set((state) => ({
          registrations: state.registrations.map((reg) => {
            if (reg._id === registrationId) {
              return {
                ...reg,
                members: (reg.members || []).filter(m => m._id !== memberId),
              };
            }
            return reg;
          }),
        }));
      },

      // ==========================================
      // Utility Methods
      // ==========================================

      // Get total registrations count
      getRegistrationCount: () => {
        return get().registrations.length;
      },

      // Get total volunteer requests count
      getVolunteerCount: () => {
        return get().volunteerRequests.length;
      },

      // Get pending invites count
      getPendingInvitesCount: () => {
        return get().invites.filter(inv => inv.status === 'pending').length;
      },

      // Clear error
      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'registration-storage',
      partialize: (state) => ({
        registrations: state.registrations,
        volunteerRequests: state.volunteerRequests,
        invites: state.invites,
      }),
    }
  )
);

export default useRegistrationStore;
