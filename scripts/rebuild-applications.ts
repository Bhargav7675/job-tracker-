import { PrismaClient } from "@prisma/client";
import { rebuildApplicationsPerConfirmation } from "../src/services/applications/aggregate";
import { backfillApplicationMetadata } from "../src/services/applications/aggregate";

const db = new PrismaClient();

async function main() {
  const email = process.argv[2] ?? "bhargavboyapati512@gmail.com";
  const user = await db.user.findFirst({ where: { email } });
  if (!user) {
    console.error(`User not found: ${email}`);
    process.exit(1);
  }

  const before = await db.application.count({ where: { userId: user.id } });
  const confirmations = await db.applicationEmail.count({
    where: { userId: user.id, classification: "APPLICATION_CONFIRMATION" },
  });

  console.log(`Before: ${before} applications, ${confirmations} confirmation emails`);

  const result = await rebuildApplicationsPerConfirmation(user.id);
  await backfillApplicationMetadata(user.id);

  console.log("Rebuild complete:", result);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
