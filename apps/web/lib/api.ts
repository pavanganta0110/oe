import axios from 'axios';
import { getSession } from 'next-auth/react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const session = await getSession();
  
  if (session?.user) {
    // In a real production setup, we would use a dedicated access token (JWT)
    // For this architecture, passing the session token or relying on cookies is common.
    // For simplicity, we attach the NextAuth session token, or we can just pass
    // a custom header that the NestJS backend trusts (if using a shared secret).
    
    // We will attach the user id and tenant id to headers for now,
    // though a signed JWT should be passed in Authorization: Bearer <token>.
    config.headers['X-User-Id'] = session.user.id;
    config.headers['X-Tenant-Id'] = session.user.tenantId;
    config.headers['X-User-Role'] = session.user.role;
  }
  
  return config;
});
