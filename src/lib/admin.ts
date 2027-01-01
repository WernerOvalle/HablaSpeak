import { NextResponse } from 'next/server';
import { requireAdmin, authErrorStatus } from './session';
import { assertSameOrigin, rejectCrossOrigin } from './security';

export async function guardAdmin(req?: Request) {
  if (req && req.method !== 'GET' && !assertSameOrigin(req)) {
    return { error: rejectCrossOrigin() };
  }
  try {
    const admin = await requireAdmin();
    return { admin };
  } catch (error) {
    const status = authErrorStatus(error);
    return { error: NextResponse.json({ error: status === 401 ? 'No autorizado' : 'Acceso denegado' }, { status }) };
  }
}
