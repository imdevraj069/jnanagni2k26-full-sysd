'use server';

import { login as apiLogin, logout as apiLogout, getCurrentUser as apiGetCurrentUser } from '@/lib/api.js';

/**
 * Login user with email and password
 */
export async function loginAction(payload) {
  try {
    const response = await apiLogin(payload.email, payload.password);

    if (response.success && response.data) {
      return {
        success: true,
        data: response.data,
      };
    }

    return response;
  } catch (error) {
    console.error('Login action error:', error);
    throw {
      status: error.status || 500,
      statusCode: error.statusCode || 500,
      message: error.message || 'Login failed',
      data: error.data,
    };
  }
}

/**
 * Logout user
 */
export async function logoutAction() {
  try {
    await apiLogout();
    return { success: true };
  } catch (error) {
    console.error('Logout action error:', error);
    throw {
      status: error.status || 500,
      message: error.message || 'Logout failed',
    };
  }
}

/**
 * Get current user
 */
export async function getCurrentUserAction() {
  try {
    const response = await apiGetCurrentUser();
    return response;
  } catch (error) {
    console.error('Get current user error:', error);
    throw {
      status: error.status || 500,
      message: error.message || 'Failed to fetch user',
    };
  }
}
