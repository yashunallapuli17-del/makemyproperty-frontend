import { NextResponse } from 'next/server';
import authService from '@/services/authService';
import { setAuthCookie, signJWT } from '@/lib/auth';

export async function POST(req) {
  try {
    const credentials = await req.json();
    const data = await authService.login(credentials);
    
    let originalToken = data.access_token || data.token;
    let userPayload = data.user || data;

    // We ALWAYS regenerate the JWT locally because the remote deployment
    // might be running an older version that skips encoding 'phone' in the JWT.
    const { signJWT } = require('@/lib/auth');
    let token = await signJWT({
        id: userPayload.id,
        user_id: userPayload.id,
        email: userPayload.email,
        name: userPayload.name,
        phone: userPayload.phone || credentials.phone || '',
        role: userPayload.role || 'customer'
    });
    console.log(`[Auth/Login] Re-generated secure internal JWT to ensure phone is captured.`);
    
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
    console.error('Login Error:', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Invalid credentials' },
      { status: 401 }
    );
  }
}
