import { NextResponse } from 'next/server';
import { getAuthCookie } from '@/lib/auth';

export async function PATCH(req) {
  try {
    const token = await getAuthCookie();
    if (!token) {
      return NextResponse.json({ success: false, message: 'Not authenticated' }, { status: 401 });
    }

    const data = await req.json();
    
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';
    const response = await fetch(`${backendUrl}/api/auth/password`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });

    let result;
    try {
        result = await response.json();
    } catch (e) {
        result = { detail: response.statusText };
    }

    if (response.ok) {
      return NextResponse.json({
        success: true,
        message: 'Password updated successfully'
      });
    } else {
      return NextResponse.json({
        success: false,
        message: result.detail || 'Failed to update password'
      }, { status: response.status });
    }
  } catch (error) {
    console.error('[Auth/Password] Update error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Internal server error'
    }, { status: 500 });
  }
}
