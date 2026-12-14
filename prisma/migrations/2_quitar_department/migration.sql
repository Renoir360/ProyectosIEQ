-- Se aplica cuando la versión desplegada ya no lee estas columnas
ALTER TABLE "projects" DROP COLUMN "department";
ALTER TABLE "users" DROP COLUMN "department";
ALTER TABLE "PurchaseRequest" DROP COLUMN "department";
DROP TYPE "Department";
