import { NextResponse } from 'next/server';
import authService from '@/services/authService';
import { setAuthCookie } from '@/lib/auth';

export async function POST(req) {
  try {
    const payload = await req.json();
    const data = await authService.register(payload);
    
    // Check if the external backend returned a token or just success
    // In many cases, registration should automatically log the user in
    // We ALWAYS regenerate the JWT locally because the remote deployment
    // might be running an older version that skips encoding 'phone' in the JWT.
    let originalToken = data.access_token || data.token;
    let userPayload = data.user || data;

    const { signJWT } = require('@/lib/auth');
    let token = await signJWT({
        id: userPayload.id,
        user_id: userPayload.id,
        email: userPayload.email,
        name: userPayload.name,
        phone: userPayload.phone || payload.phone || '', 
        role: userPayload.role || 'customer'
    });
    console.log(`[Auth/Register] Re-generated secure internal JWT to ensure phone is captured.`);

    if (token) {
        await setAuthCookie(token);
    }
    return NextResponse.json({
        success: true,
        user: data.user || data,
        message: 'Registration successful'
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Registration failed' },
      { status: 400 }
    );
  }
}
