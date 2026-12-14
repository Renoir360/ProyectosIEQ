import { PrismaClient } from '@prisma/client'

const prismaClientSingleton = () =>
    new PrismaClient().$extends({
        // La base guarda Decimal (dinero exacto); la app recibe number
        result: {
            project: {
                budget: { needs: { budget: true }, compute: (p) => p.budget?.toNumber() ?? null },
            },
            purchaseRequest: {
                estimatedAmount: { needs: { estimatedAmount: true }, compute: (p) => p.estimatedAmount.toNumber() },
            },
        },
    })

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClientSingleton | undefined
}

const prisma = globalForPrisma.prisma ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
