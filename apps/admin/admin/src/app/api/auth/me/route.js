import { getCurrentUserAction } from '@/actions/auth.actions';

export async function GET(request) {
  try {
    const response = await getCurrentUserAction();

    if (response.success && response.data) {
      return Response.json(response.data);
    }

    return Response.json(
      { message: 'Unauthorized' },
      { status: 401 }
    );
  } catch (error) {
    console.error('Auth validation error:', error);
    return Response.json(
      { message: 'Unauthorized' },
      { status: 401 }
    );
  }
}
