import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getNodeEnv } from "@/lib/env.server";

const globalForPrisma = global as unknown as {
  prisma?: PrismaClient;
};
const nodeEnv = getNodeEnv();

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
  // Match Prisma 6's default 5s connect timeout; node-postgres defaults to
  // no timeout, which would hang requests when the database is unreachable.
  connectionTimeoutMillis: 5_000,
});

const prisma = globalForPrisma.prisma || new PrismaClient({ adapter });

if (nodeEnv !== "production") globalForPrisma.prisma = prisma;

export default prisma;
