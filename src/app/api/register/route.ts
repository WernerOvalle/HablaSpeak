import { NextResponse } from 'next/server';
import { assertSameOrigin, rejectCrossOrigin } from '@/lib/security';

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return rejectCrossOrigin();
  return NextResponse.json(
    { error: 'Las cuentas de alumno las crea la administración de la academia.' },
    { status: 403 }
  );
}
