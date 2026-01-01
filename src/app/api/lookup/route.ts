/**
 * POST /api/lookup - Create a new lookup job (V1: address-only)
 */

import { NextRequest, NextResponse } from 'next/server';
import { LookupRequestSchema } from '@/lib/validation/schemas';
import { createLookupJob } from '@/lib/engine';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const parsed = LookupRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { property_address } = parsed.data;

    // Create/retrieve job
    const result = await createLookupJob(property_address);

    return NextResponse.json({
      job_id: result.jobId,
      cached: result.cached,
    });
  } catch (error) {
    console.error('[POST /api/lookup] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
