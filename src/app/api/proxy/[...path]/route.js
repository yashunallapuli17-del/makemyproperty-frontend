import { NextResponse } from 'next/server';
import { getAuthCookie } from '@/lib/auth';
import axios from 'axios';

const BACKEND_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://103.189.89.112:5001').replace(/\/api$/, '');

export async function GET(req, { params }) {
  return handleProxy(req, params, 'GET');
}

export async function POST(req, { params }) {
  return handleProxy(req, params, 'POST');
}

export async function PUT(req, { params }) {
  return handleProxy(req, params, 'PUT');
}

export async function DELETE(req, { params }) {
  return handleProxy(req, params, 'DELETE');
}

export async function PATCH(req, { params }) {
  return handleProxy(req, params, 'PATCH');
}

async function handleProxy(req, params, method) {
  try {
    const { path } = await params;
    const pathStr = path.join('/');
    console.log(`[Proxy] Request ${method} to: ${req.url}`);
    const token = await getAuthCookie();
    
    // Construct the backend URL while strictly preserving the trailing slash
    // FORCE a slash for buyer/addresses/{id} to bypass Next.js stripping (Fixes 405)
    let trailingSlash = req.url.split('?')[0].endsWith('/') ? '/' : '';
    if (pathStr.startsWith('buyer/addresses/') && path.length > 2) {
      trailingSlash = '/';
    }

    const { searchParams } = new URL(req.url);
    const queryString = searchParams.toString();
    const url = `${BACKEND_URL}/api/${pathStr}${trailingSlash}${queryString ? `?${queryString}` : ''}`;

    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    console.log(`[Proxy] Forwarding to: ${url}`);

    let body = null;
    if (['POST', 'PUT', 'PATCH'].includes(method)) {
      body = await req.json().catch(() => null);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : null,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const data = await response.json().catch(() => ({}));
      return NextResponse.json(data, { status: response.status });
    } catch (fetchError) {
      clearTimeout(timeoutId);
      throw fetchError;
    }
  } catch (error) {
    console.error('Proxy Error:', error);
    return NextResponse.json(
      { message: 'Internal Server Error', error: error.message },
      { status: 500 }
    );
  }
}
