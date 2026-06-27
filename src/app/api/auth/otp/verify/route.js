import { NextResponse } from 'next/server';
import authService from '@/services/authService';
import { setAuthCookie, signJWT } from '@/lib/auth';

export async function POST(req) {
  try {
    const payload = await req.json();
    const data = await authService.verifyOTP(payload);
    
    let originalToken = data.access_token || data.token;
    let userPayload = data.user || data;

    // We ALWAYS regenerate the JWT locally because the remote deployment
    // might be running an older version that skips encoding 'phone' in the JWT
    // OR we just want to ensure our session has all fields we need.
    const { signJWT } = require('@/lib/auth');
    let token = await signJWT({
        id: userPayload.id,
        user_id: userPayload.id,
        email: userPayload.email || `${payload.phone}@mmp.local`,
        name: userPayload.name,
        phone: userPayload.phone || payload.phone || '',
        role: userPayload.role || 'customer'
    });
    console.log(`[Auth/OTP] Re-generated secure NextJS JWT to ensure 'phone' is present.`);
    const response = NextResponse.json({
        success: true,
        user: data.user || data,
        token: token,
        message: 'Login successful'
    });

    if (token) {
        response.cookies.set('auth_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60,
            path: '/',
        });
    }

    return response;
  } catch (error) {
    console.error('OTP Verify Error:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Invalid OTP' },
      { status: 401 }
    );
  }
}
