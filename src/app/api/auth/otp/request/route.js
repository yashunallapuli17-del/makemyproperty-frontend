import { NextResponse } from 'next/server';
import authService from '@/services/authService';

export async function POST(req) {
  try {
    const { phone } = await req.json();
    console.log(`[API Proxy] OTP request for: ${phone}`);
    const data = await authService.requestOTP(phone);
    console.log(`[API Proxy] Backend success:`, data);
    
    return NextResponse.json({
      success: true,
      message: data.message || 'OTP sent successfully'
    });
  } catch (error) {
    const errorDetails = {
      message: error?.message || 'Failed to send OTP',
      backend_response: error?.response?.data || error?.data || 'No extra info',
      status: error?.response?.status || 500
    };
    console.error('[API Proxy] OTP Request Error:', errorDetails);
    
    return NextResponse.json(
      { success: false, ...errorDetails },
      { status: errorDetails.status }
    );
  }
}
