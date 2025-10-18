import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { expenses, companies, accountMovements } from '@/lib/db/schema';
import { eq, and, desc, gte, lte, sum, sql } from 'drizzle-orm';
import { z } from 'zod';

// Schema for expense creation
const createExpenseSchema = z.object({
  companyId: z.string().min(1),
  amount: z.number().min(0.01),
  reason: z.string().min(1),
  description: z.string().optional(),
});

// Schema for query parameters
const querySchema = z.object({
  companyId: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = querySchema.parse({
      companyId: searchParams.get('companyId'),
      startDate: searchParams.get('startDate'),
      endDate: searchParams.get('endDate'),
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    });

    const page = parseInt(query.page || '1');
    const limit = parseInt(query.limit || '10');
    const offset = (page - 1) * limit;

    // Build WHERE conditions
    const whereConditions = [];
    
    if (query.companyId) {
      whereConditions.push(eq(expenses.companyId, query.companyId));
    }
    
    if (query.startDate) {
      whereConditions.push(gte(expenses.createdAt, new Date(query.startDate)));
    }
    
    if (query.endDate) {
      const endDate = new Date(query.endDate);
      endDate.setHours(23, 59, 59, 999);
      whereConditions.push(lte(expenses.createdAt, endDate));
    }

    // Get expenses with company information
    const expensesQuery = db
      .select({
        id: expenses.id,
        companyId: expenses.companyId,
        companyName: companies.name,
        amount: expenses.amount,
        reason: expenses.reason,
        description: expenses.description,
        createdAt: expenses.createdAt,
      })
      .from(expenses)
      .leftJoin(companies, eq(expenses.companyId, companies.id))
      .orderBy(desc(expenses.createdAt))
      .limit(limit)
      .offset(offset);

    if (whereConditions.length > 0) {
      expensesQuery.where(and(...whereConditions));
    }

    const expensesList = await expensesQuery;

    // Get total count for pagination
    const totalCountQuery = db
      .select({ count: sql<number>`count(*)` })
      .from(expenses);

    if (whereConditions.length > 0) {
      totalCountQuery.where(and(...whereConditions));
    }

    const [{ count: totalCount }] = await totalCountQuery;

    // Get expenses summary by company
    const summaryQuery = db
      .select({
        companyId: expenses.companyId,
        companyName: companies.name,
        totalAmount: sum(expenses.amount),
        expenseCount: sql<number>`count(*)`,
      })
      .from(expenses)
      .leftJoin(companies, eq(expenses.companyId, companies.id))
      .groupBy(expenses.companyId, companies.name);

    if (query.companyId) {
      summaryQuery.where(eq(expenses.companyId, query.companyId));
    }

    if (query.startDate) {
      summaryQuery.where(gte(expenses.createdAt, new Date(query.startDate)));
    }

    if (query.endDate) {
      const endDate = new Date(query.endDate);
      endDate.setHours(23, 59, 59, 999);
      summaryQuery.where(lte(expenses.createdAt, endDate));
    }

    const summary = await summaryQuery;

    // Get all companies for filter dropdown
    const companiesList = await db
      .select({
        id: companies.id,
        name: companies.name,
      })
      .from(companies)
      .orderBy(companies.name);

    return NextResponse.json({
      success: true,
      data: {
        expenses: expensesList,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
        summary,
        companies: companiesList,
      },
    });
  } catch (error) {
    console.error('Error fetching expenses:', error);
    return NextResponse.json(
      { success: false, error: 'خطأ في جلب بيانات المصاريف' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { companyId, amount, reason, description } = createExpenseSchema.parse(body);

    // Verify company exists
    const company = await db
      .select()
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1);

    if (company.length === 0) {
      return NextResponse.json(
        { success: false, error: 'الشركة غير موجودة' },
        { status: 404 }
      );
    }

    // Start transaction
    const result = await db.transaction(async (tx) => {
      // Create expense record
      const [expense] = await tx
        .insert(expenses)
        .values({
          id: crypto.randomUUID(),
          userId: 'user-id', // TODO: Get from session
          companyId,
          amount: amount.toString(),
          reason,
          description,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();

      // Create account movement (debit from company fund)
      await tx
        .insert(accountMovements)
        .values({
          id: crypto.randomUUID(),
          userId: 'user-id', // TODO: Get from session
          relatedId: expense.id,
          relatedType: 'expense',
          accountType: 'company',
          accountId: companyId,
          movementType: 'debit',
          amount: amount.toString(),
          description: `مصروف: ${reason}`,
          createdAt: new Date(),
        });

      return expense;
    });

    return NextResponse.json({
      success: true,
      data: result,
      message: 'تم إضافة المصروف بنجاح',
    });
  } catch (error) {
    console.error('Error creating expense:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'بيانات غير صحيحة', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'خطأ في إضافة المصروف' },
      { status: 500 }
    );
  }
}