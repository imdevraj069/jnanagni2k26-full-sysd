'use server';

import { 
  getPassOrders, 
  assignPassToUser, 
  removePassFromUser, 
  getAllPasses, 
  getAllUsers, 
  getUserPassStatus,
  getPassOrderDetails
} from '@/lib/api';

/**
 * Fetch all pass orders with pagination
 */
export async function fetchPassOrdersAction(page = 1, limit = 10, filters = {}) {
  try {
    const response = await getPassOrders(page, limit);
    return {
      success: true,
      data: response.data,
      total: response.total,
    };
  } catch (error) {
    console.error('Error fetching pass orders:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch pass orders',
    };
  }
}

/**
 * Verify and assign a pass to a user
 */
export async function verifyAndAssignPassAction(userId, passId) {
  try {
    const response = await assignPassToUser(userId, passId);

    return {
      success: true,
      message: response.message,
      data: response.data,
    };
  } catch (error) {
    console.error('Error assigning pass:', error);
    return {
      success: false,
      error: error.message || 'Failed to assign pass',
    };
  }
}

/**
 * Remove a pass from user
 */
export async function removePassFromUserAction(userId, passId) {
  try {
    const response = await removePassFromUser(userId, passId);

    return {
      success: true,
      message: response.message,
      data: response.data,
    };
  } catch (error) {
    console.error('Error removing pass:', error);
    return {
      success: false,
      error: error.message || 'Failed to remove pass',
    };
  }
}

/**
 * Get all available passes
 */
export async function getAllPassesAction() {
  try {
    const response = await getAllPasses();
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('Error fetching passes:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch passes',
    };
  }
}

/**
 * Get all users
 */
export async function getAllUsersAction() {
  try {
    const response = await getAllUsers();
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('Error fetching users:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch users',
    };
  }
}

/**
 * Get user pass status
 */
export async function getUserPassStatusAction(userId) {
  try {
    const response = await getUserPassStatus(userId);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('Error fetching user pass status:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch user pass status',
    };
  }
}

/**
 * Get pass order details
 */
export async function getPassOrderDetailsAction(orderId) {
  try {
    const response = await getPassOrderDetails(orderId);
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error('Error fetching pass order details:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch order details',
    };
  }
}
