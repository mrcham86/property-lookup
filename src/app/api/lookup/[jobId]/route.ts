/**
 * GET /api/lookup/:jobId - Get lookup job result
 */

import { NextRequest, NextResponse } from 'next/server';
import { getJob } from '@/lib/engine';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params;

    if (!jobId) {
      return NextResponse.json(
        { error: 'Job ID is required' },
        { status: 400 }
      );
    }

    const result = await getJob(jobId);

    if (!result) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      job_id: result.jobId,
      status: result.status,
      state: result.state,
      county: result.county,
      normalized_address: result.normalizedAddress,
      candidates: result.candidates,
      explanations: result.explanations,
      evidence: result.evidence,
      error_code: result.errorCode,
      error_message: result.errorMessage,
    });
  } catch (error) {
    console.error('[GET /api/lookup/:jobId] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
