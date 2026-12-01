import type { Prisma } from '../../../../platform/database/generated/client.js';

export async function revokeUserCredentials(
  tx: Prisma.TransactionClient,
  userId: string,
  now: Date,
  preserveSessionId?: string,
): Promise<void> {
  await tx.authSession.updateMany({
    where: {
      userId,
      revokedAt: null,
      ...(preserveSessionId ? { id: { not: preserveSessionId } } : {}),
    },
    data: { revokedAt: now },
  });
  await tx.identityMail.updateMany({
    where: { sentAt: null, action: { is: { userId } } },
    data: {
      text: '',
      expiresAt: now,
      lockedUntil: null,
      lastError: 'ACCOUNT_ACTION_UNAVAILABLE',
    },
  });
  await tx.accountAction.updateMany({
    where: { userId, consumedAt: null },
    data: { consumedAt: now },
  });
}
