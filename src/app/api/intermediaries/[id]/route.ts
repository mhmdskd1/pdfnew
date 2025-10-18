import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { intermediaries } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';
import { requirePermission } from '@/lib/auth-middleware';
import { intermediarySchema } from '@/types';

interface Params {
  id: string;
}

// GET - جلب وسيط محدد
export const GET = requirePermission('manage_intermediaries')(
  async (request: NextRequest, user, { params }: { params: Params }) => {
    try {
      const { id } = params;

      const [intermediary] = await db
        .select()
        .from(intermediaries)
        .where(and(eq(intermediaries.id, id), eq(intermediaries.userId, user.id)))
        .limit(1);

      if (!intermediary) {
        return NextResponse.json(
          { success: false, message: 'الوسيط غير موجود' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: intermediary,
      });
    } catch (error) {
      console.error('Get intermediary error:', error);
      return NextResponse.json(
        { success: false, message: 'خطأ في جلب البيانات' },
        { status: 500 }
      );
    }
  }
);

// PATCH - تحديث وسيط
export const PATCH = requirePermission('manage_intermediaries')(
  async (request: NextRequest, user, { params }: { params: Params }) => {
    try {
      const { id } = params;
      const body = await request.json();

      // التحقق من وجود الوسيط
      const [existingIntermediary] = await db
        .select()
        .from(intermediaries)
        .where(and(eq(intermediaries.id, id), eq(intermediaries.userId, user.id)))
        .limit(1);

      if (!existingIntermediary) {
        return NextResponse.json(
          { success: false, message: 'الوسيط غير موجود' },
          { status: 404 }
        );
      }

      // التحقق من صحة البيانات
      const validatedData = intermediarySchema.parse(body);

      // حساب الفرق في الرصيد الافتتاحي
      const balanceDifference = (validatedData.initialBalance || 0) - (existingIntermediary.initialBalance || 0);
      const newCurrentBalance = (existingIntermediary.currentBalance || 0) + balanceDifference;

      // تحديث الوسيط
      const [updatedIntermediary] = await db
        .update(intermediaries)
        .set({
          ...validatedData,
          currentBalance: newCurrentBalance,
          updatedAt: new Date(),
        })
        .where(and(eq(intermediaries.id, id), eq(intermediaries.userId, user.id)))
        .returning();

      return NextResponse.json({
        success: true,
        data: updatedIntermediary,
        message: 'تم تحديث الوسيط بنجاح',
      });
    } catch (error) {
      console.error('Update intermediary error:', error);
      
      if (error instanceof Error && error.name === 'ZodError') {
        return NextResponse.json(
          { success: false, message: 'بيانات غير صحيحة' },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { success: false, message: 'خطأ في تحديث الوسيط' },
        { status: 500 }
      );
    }
  }
);

// DELETE - حذف وسيط
export const DELETE = requirePermission('manage_intermediaries')(
  async (request: NextRequest, user, { params }: { params: Params }) => {
    try {
      const { id } = params;

      // التحقق من وجود الوسيط
      const [existingIntermediary] = await db
        .select()
        .from(intermediaries)
        .where(and(eq(intermediaries.id, id), eq(intermediaries.userId, user.id)))
        .limit(1);

      if (!existingIntermediary) {
        return NextResponse.json(
          { success: false, message: 'الوسيط غير موجود' },
          { status: 404 }
        );
      }

      // حذف الوسيط
      await db
        .delete(intermediaries)
        .where(and(eq(intermediaries.id, id), eq(intermediaries.userId, user.id)));

      return NextResponse.json({
        success: true,
        message: 'تم حذف الوسيط بنجاح',
      });
    } catch (error) {
      console.error('Delete intermediary error:', error);
      return NextResponse.json(
        { success: false, message: 'خطأ في حذف الوسيط' },
        { status: 500 }
      );
    }
  }
);