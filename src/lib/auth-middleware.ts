import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'admin' | 'employee';
  permissions: string[];
}

export async function verifyAuth(request: NextRequest): Promise<AuthUser | null> {
  try {
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(
      token,
      process.env.NEXTAUTH_SECRET || 'secret-key'
    ) as any;

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, decoded.userId))
      .limit(1);

    if (!user || !user.isActive) {
      return null;
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role as 'admin' | 'employee',
      permissions: user.permissions || [],
    };
  } catch (error) {
    console.error('Auth verification error:', error);
    return null;
  }
}

export function hasPermission(user: AuthUser, permission: string): boolean {
  if (user.role === 'admin') return true;
  return user.permissions.includes(permission);
}

export function requireAuth(handler: (request: NextRequest, user: AuthUser) => Promise<Response>) {
  return async (request: NextRequest) => {
    const user = await verifyAuth(request);
    
    if (!user) {
      return new Response(
        JSON.stringify({ success: false, message: 'غير مصرح لك بالوصول' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return handler(request, user);
  };
}

export function requirePermission(permission: string) {
  return function(handler: (request: NextRequest, user: AuthUser) => Promise<Response>) {
    return async (request: NextRequest) => {
      const user = await verifyAuth(request);
      
      if (!user) {
        return new Response(
          JSON.stringify({ success: false, message: 'غير مصرح لك بالوصول' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }

      if (!hasPermission(user, permission)) {
        return new Response(
          JSON.stringify({ success: false, message: 'ليس لديك صلاحية للقيام بهذا الإجراء' }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }

      return handler(request, user);
    };
  };
}