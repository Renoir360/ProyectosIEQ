// Aplica migraciones por la conexión pooled (el puerto directo 5432 no siempre es alcanzable).
// Uso: node --env-file=.env scripts/apply-migration.js <nombre> [--solo-registrar]
const fs = require('fs')
const crypto = require('crypto')
const { PrismaClient } = require('@prisma/client')

const [name, flag] = process.argv.slice(2)
const file = `prisma/migrations/${name}/migration.sql`
const sql = fs.readFileSync(file, 'utf8')
const statements = sql.replace(/^\s*--.*$/gm, '').split(/;\s*(?:\r?\n|$)/).map(s => s.trim()).filter(Boolean)
const prisma = new PrismaClient()

async function main() {
    await prisma.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
        "id" VARCHAR(36) PRIMARY KEY, "checksum" VARCHAR(64) NOT NULL, "finished_at" TIMESTAMPTZ,
        "migration_name" VARCHAR(255) NOT NULL, "logs" TEXT, "rolled_back_at" TIMESTAMPTZ,
        "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(), "applied_steps_count" INTEGER NOT NULL DEFAULT 0)`)
    await prisma.$executeRawUnsafe(`ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY`)
    const done = await prisma.$queryRawUnsafe(`SELECT 1 FROM "_prisma_migrations" WHERE migration_name = $1`, name)
    if (done.length) return console.log(name, 'ya estaba aplicada')
    await prisma.$transaction(async tx => {
        if (flag !== '--solo-registrar') for (const s of statements) await tx.$executeRawUnsafe(s)
        await tx.$executeRawUnsafe(
            `INSERT INTO "_prisma_migrations" (id, checksum, migration_name, finished_at, applied_steps_count) VALUES ($1, $2, $3, now(), 1)`,
            crypto.randomUUID(), crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'), name)
    }, { timeout: 60000 })
    console.log(name, flag === '--solo-registrar' ? 'registrada' : `aplicada (${statements.length} sentencias)`)
}
main().catch(e => { console.error(e.message); process.exitCode = 1 }).finally(() => prisma.$disconnect())
