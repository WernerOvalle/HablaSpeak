import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    { error: 'Las cuentas de alumno las crea la administración de la academia.' },
    { status: 403 }
  );
}
