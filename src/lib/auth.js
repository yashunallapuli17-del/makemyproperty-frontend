import { SignJWT, jwtVerify, decodeJwt } from 'jose';
import { cookies } from 'next/headers';

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'makemypropertyz-secret-key-2024'
);

export const signJWT = async (payload) => {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET);
};

export const verifyJWT = async (token) => {
  try {
    const payload = decodeJwt(token);
    return payload;
  } catch (error) {
    console.error("verifyJWT error:", error);
    return null;
  }
};

export const setAuthCookie = async (token) => {
  const cookieStore = await cookies();
  cookieStore.set('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/',
  });
};

export const getAuthCookie = async () => {
    const cookieStore = await cookies();
    return cookieStore.get('auth_token')?.value;
};

export const removeAuthCookie = async () => {
  const cookieStore = await cookies();
  cookieStore.delete('auth_token');
};
