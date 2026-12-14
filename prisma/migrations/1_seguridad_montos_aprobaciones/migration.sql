-- Índice que estaba en schema.prisma y nunca se aplicó
CREATE UNIQUE INDEX IF NOT EXISTS "Floorplan_projectId_name_key" ON "Floorplan"("projectId", "name");

-- Dinero exacto en vez de coma flotante
ALTER TABLE "projects" ALTER COLUMN "budget" TYPE DECIMAL(14,2);
ALTER TABLE "PurchaseRequest" ALTER COLUMN "estimatedAmount" TYPE DECIMAL(14,2);

-- Historial de aprobaciones
CREATE TABLE "purchase_decisions" (
    "id" TEXT NOT NULL,
    "purchaseId" TEXT NOT NULL,
    "fromStatus" "PurchaseStatus",
    "toStatus" "PurchaseStatus" NOT NULL,
    "comment" TEXT,
    "userEmail" TEXT,
    "userName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "purchase_decisions_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "purchase_decisions_purchaseId_createdAt_idx" ON "purchase_decisions"("purchaseId", "createdAt");
ALTER TABLE "purchase_decisions" ADD CONSTRAINT "purchase_decisions_purchaseId_fkey"
    FOREIGN KEY ("purchaseId") REFERENCES "PurchaseRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- RLS: sin políticas, la API pública de Supabase no ve ninguna fila.
-- La app conecta como "postgres", que lo omite.
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "projects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Area" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Task" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Evidence" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Floorplan" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AccessPointPlacement" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PurchaseRequest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "audit_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "purchase_decisions" ENABLE ROW LEVEL SECURITY;
