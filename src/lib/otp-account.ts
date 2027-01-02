import { prisma } from './prisma';
import { verifyPassword } from './password';
import {
  decryptTotpSecret,
  encryptTotpSecret,
  formatTotpSecret,
  generateTotpSecret,
  matchTotp,
  otpauthUri,
  readStoredTotpSecret,
} from './totp';
import { qrSvg } from './qr';

export async function otpStatus(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { totpEnabled: true, totpPendingSecret: true },
  });
  return {
    enabled: Boolean(user?.totpEnabled),
    pending: Boolean(user?.totpPendingSecret) && !user?.totpEnabled,
  };
}

export async function startOtpSetup(user: { id: string; email: string; hashedPassword: string; totpEnabled: boolean }, password: string) {
  if (user.totpEnabled) return { error: 'El código OTP ya está activo.', status: 400 as const };
  if (!verifyPassword(password, user.hashedPassword)) {
    return { error: 'La contraseña actual no es correcta.', status: 400 as const };
  }
  const secret = generateTotpSecret();
  await prisma.user.update({
    where: { id: user.id },
    data: { totpPendingSecret: encryptTotpSecret(secret), totpEnabled: false },
  });
  const uri = otpauthUri(user.email, secret);
  return {
    secret: formatTotpSecret(secret),
    otpauth: uri,
    qrSvg: qrSvg(uri),
  };
}

export async function confirmOtpSetup(user: { id: string; totpEnabled: boolean; totpPendingSecret: string | null; totpLastCounter: number | null }, code: string) {
  if (user.totpEnabled) return { error: 'El código OTP ya está activo.', status: 400 as const };
  const secret = readStoredTotpSecret(user.totpPendingSecret);
  if (!secret) return { error: 'Primero genera un código OTP nuevo.', status: 400 as const };
  const counter = matchTotp(secret, code, user.totpLastCounter);
  if (counter === null) return { error: 'El código OTP no es válido.', status: 400 as const };
  await prisma.user.update({
    where: { id: user.id },
    data: {
      totpEnabled: true,
      totpSecret: encryptTotpSecret(secret),
      totpPendingSecret: null,
      totpLastCounter: counter,
    },
  });
  return { ok: true as const };
}

export async function cancelOtpSetup(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: { totpPendingSecret: null },
  });
  return { ok: true as const };
}

export async function disableOwnOtp(
  user: { id: string; hashedPassword: string; totpEnabled: boolean; totpSecret: string | null; totpLastCounter: number | null },
  password: string,
  code: string,
) {
  if (!user.totpEnabled) return { error: 'El código OTP no está activo.', status: 400 as const };
  if (!verifyPassword(password, user.hashedPassword)) {
    return { error: 'La contraseña actual no es correcta.', status: 400 as const };
  }
  const secret = readStoredTotpSecret(user.totpSecret);
  if (!secret) return { error: 'No se pudo leer el código OTP de esta cuenta.', status: 400 as const };
  const counter = matchTotp(secret, code, user.totpLastCounter);
  if (counter === null) return { error: 'El código OTP no es válido.', status: 400 as const };
  await clearOtp(user.id);
  return { ok: true as const };
}

export async function clearOtp(userId: string) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      totpEnabled: false,
      totpSecret: null,
      totpPendingSecret: null,
      totpLastCounter: null,
    },
  });
}

export function consumeTotp(secretPayload: string | null, code: string, lastCounter: number | null) {
  if (!secretPayload) return null;
  try {
    return matchTotp(decryptTotpSecret(secretPayload), code, lastCounter);
  } catch {
    return null;
  }
}
