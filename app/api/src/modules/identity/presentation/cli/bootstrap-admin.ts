import 'dotenv/config';
import { isEmail } from 'class-validator';
import { pathToFileURL } from 'node:url';
import { PrismaService } from '../../../../platform/database/prisma.service.js';

export interface BootstrapAdminResult {
  id: string;
  email: string;
  alreadyAdmin: boolean;
}

/** Explicit server-operator command; never exposed through the public API. */
export async function bootstrapAdmin(
  prisma: PrismaService,
  email: string,
): Promise<BootstrapAdminResult> {
  const emailNormalized = email.trim().toLowerCase();
  if (emailNormalized.length > 254 || !isEmail(emailNormalized)) {
    throw new Error('Cần email hợp lệ của một tài khoản đã tồn tại');
  }
  return prisma.$transaction(async (tx) => {
    // Obtain SQLite's write lock before reading the administrator count. A plain
    // SQL no-op leaves updatedAt and authVersion unchanged on idempotent runs.
    await tx.$executeRaw`
      UPDATE "User" SET "authVersion" = "authVersion"
      WHERE "emailNormalized" = ${emailNormalized}
        AND "status" = 'ACTIVE' AND "deletedAt" IS NULL
    `;
    const user = await tx.user.findFirst({
      where: { emailNormalized, status: 'ACTIVE', deletedAt: null },
    });
    if (!user)
      throw new Error(
        'Cần tài khoản đang hoạt động, chưa bị xoá với email này',
      );
    if (user.role === 'ADMIN') {
      return { id: user.id, email: user.emailNormalized, alreadyAdmin: true };
    }
    if (user.role !== 'CUSTOMER' && user.role !== 'EMPLOYER')
      throw new Error('Tài khoản có vai trò không được hỗ trợ');
    const existingAdmins = await tx.user.count({
      where: { role: 'ADMIN', status: 'ACTIVE', deletedAt: null },
    });
    if (existingAdmins > 0) {
      throw new Error(
        'Đã có quản trị viên đang hoạt động; hãy dùng API quản trị để quản lý vai trò',
      );
    }
    const now = new Date();
    const result = await tx.user.updateMany({
      where: {
        id: user.id,
        role: user.role,
        status: 'ACTIVE',
        deletedAt: null,
        authVersion: user.authVersion,
      },
      data: {
        role: 'ADMIN',
        authVersion: { increment: 1 },
        updatedAt: now,
      },
    });
    if (result.count !== 1)
      throw new Error('Tài khoản đã thay đổi trong lúc khởi tạo; hãy chạy lại lệnh');
    await tx.authSession.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: now },
    });
    await tx.identityMail.updateMany({
      where: { sentAt: null, action: { is: { userId: user.id } } },
      data: {
        text: '',
        expiresAt: now,
        lockedUntil: null,
        lastError: 'ACCOUNT_ACTION_UNAVAILABLE',
      },
    });
    await tx.accountAction.updateMany({
      where: { userId: user.id, consumedAt: null },
      data: { consumedAt: now },
    });
    return { id: user.id, email: user.emailNormalized, alreadyAdmin: false };
  });
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length !== 1) {
    throw new Error(
      'Usage: npm run identity:bootstrap-admin -- existing-user@example.com',
    );
  }
  const prisma = new PrismaService();
  try {
    await prisma.$connect();
    const result = await bootstrapAdmin(prisma, args[0]);
    console.log(
      result.alreadyAdmin
        ? `Tài khoản ${result.email} đã là quản trị viên đang hoạt động.`
        : `Tài khoản ${result.email} đã trở thành quản trị viên đầu tiên. Hãy đăng nhập lại để dùng vai trò mới.`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch((error: unknown) => {
    console.error(
      error instanceof Error ? error.message : 'Khởi tạo quản trị viên thất bại',
    );
    process.exitCode = 1;
  });
}
