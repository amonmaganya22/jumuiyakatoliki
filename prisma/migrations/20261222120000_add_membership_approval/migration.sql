CREATE TYPE "MembershipApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

ALTER TABLE "OrgMembership"
ADD COLUMN "approvalStatus" "MembershipApprovalStatus" NOT NULL DEFAULT 'APPROVED',
ADD COLUMN "approvedById" TEXT,
ADD COLUMN "approvedAt" TIMESTAMP(3);

ALTER TABLE "OrgMembership"
ADD CONSTRAINT "OrgMembership_approvedById_fkey"
FOREIGN KEY ("approvedById") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "OrgMembership_jumuiyaId_approvalStatus_idx"
ON "OrgMembership"("jumuiyaId", "approvalStatus", "isActive");
