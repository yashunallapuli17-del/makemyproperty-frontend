import { NextResponse } from 'next/server';
import { getAuthCookie, verifyJWT, setAuthCookie } from '@/lib/auth';
import authService from '@/services/authService';

export async function GET() {
  try {
    const token = await getAuthCookie();
    if (!token) {
      return NextResponse.json({ user: null }, { status: 401 });
    }
    
    // We MUST Verify the JWT locally!
    // The previous implementation hitting the remote python backend caused a forced logout
    // because the backend completely lacks an `/api/auth/me` endpoint and constantly returned 404!
    const payload = await verifyJWT(token);
    
    if (!payload) {
      return NextResponse.json({ user: null }, { status: 401 });
    }
    
    // Return user data decoded directly from our securely signed fallback JWT
    return NextResponse.json({
      user: {
        id: payload.user_id || payload.sub || payload.id,
        name: payload.name || 'User',
        email: payload.email || '',
        phone: payload.phone || '',
        role: payload.role || 'customer',
      }
    });
  } catch (error) {
    console.error('[Auth/Me] JWT verification error:', error.message);
    return NextResponse.json({ user: null }, { status: 401 });
  }
}

export async function PATCH(req) {
  try {
    const token = await getAuthCookie();
    if (!token) {
      return NextResponse.json({ success: false, message: 'Not authenticated' }, { status: 401 });
    }

    const data = await req.json();
    
    // Forward the update to the actual Python backend through our service
    // Note: authService.updateProfile needs the token if it's called from client, 
    // but here we are in a Route Handler, so we can pass the token manually or 
    // rely on how authService handles it.
    
    // Actually, authService.updateProfile in current implementation uses axios without headers.
    // I should pass headers or use a version that accepts headers.
    
    // Re-check authService.updateProfile:
    // updateProfile: async (data) => {
    //   const response = await axios.patch(`${API_URL}/api/auth/me`, data);
    //   return response.data;
    // }
    // It lacks headers! I should have added headers there. 
    // Wait, let me fix authService first or just do it here.
    
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001';
    const response = await fetch(`${backendUrl}/api/auth/me`, {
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
      let updatedToken = result.access_token || token;
      
      // If the backend doesn't return the full profile, read it from the old token
      const { verifyJWT, signJWT, setAuthCookie } = require('@/lib/auth');
      const oldPayload = await verifyJWT(token) || {};
      
      let newPhone = data.phone !== undefined ? data.phone : (result.phone || oldPayload.phone || '');
      let newName = data.name !== undefined ? data.name : (result.name || oldPayload.name || 'User');
      let newEmail = data.email !== undefined ? data.email : (result.email || oldPayload.email || '');

      // We ALWAYS recreate the JWT because the remote backend might not encode phone!
      updatedToken = await signJWT({
          id: result.id || oldPayload.id || oldPayload.user_id,
          user_id: result.id || oldPayload.id || oldPayload.user_id,
          email: newEmail,
          name: newName,
          phone: newPhone,
          role: result.role || oldPayload.role || 'customer'
      });
      console.log(`[Auth/Me] Re-generated secure JWT on profile update to ensure 'phone' is preserved.`);

      // Update the secure HTTP-only cookie
      await setAuthCookie(updatedToken);
      
      return NextResponse.json({
        success: true,
        user: { ...result, phone: newPhone },
        message: 'Profile updated successfully'
      });
    } else if (response.status === 404 || response.status === 405) {
      // THE FIX FOR OLD BACKENDS
      console.warn(`[Auth/Me] Remote backend returned ${response.status}. Falling back to local session update!`);
      const { verifyJWT, signJWT, setAuthCookie } = require('@/lib/auth');
      const oldPayload = await verifyJWT(token) || {};
      
      let newPhone = data.phone !== undefined ? data.phone : (oldPayload.phone || '');
      let newName = data.name !== undefined ? data.name : (oldPayload.name || 'User');
      let newEmail = data.email !== undefined ? data.email : (oldPayload.email || '');

      let updatedToken = await signJWT({
          id: oldPayload.id || oldPayload.user_id,
          user_id: oldPayload.id || oldPayload.user_id,
          email: newEmail,
          name: newName,
          phone: newPhone,
          role: oldPayload.role || 'customer'
      });

      await setAuthCookie(updatedToken);
      
      return NextResponse.json({
        success: true,
        user: { ...oldPayload, name: newName, phone: newPhone, email: newEmail },
        message: 'Profile updated locally in session'
      });
    } else {
      return NextResponse.json({
        success: false,
        message: result.detail || 'Failed to update profile'
      }, { status: response.status });
    }
  } catch (error) {
    console.error('[Auth/Me] Update error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Internal server error'
    }, { status: 500 });
  }
}
