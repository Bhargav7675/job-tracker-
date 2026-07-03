import { reclassifyMisclassifiedEmails } from "../src/services/gmail/sync";
import { db } from "../src/lib/db";

async function main() {
  const user = await db.user.findFirst({ orderBy: { createdAt: "desc" } });
  if (!user) {
    console.error("No user found. Sign in first.");
    process.exit(1);
  }

  console.log(`Reclassifying emails for ${user.email}...`);
  const result = await reclassifyMisclassifiedEmails(user.id);
  console.log(result);

  const appCount = await db.application.count({ where: { userId: user.id } });
  console.log(`Total applications now: ${appCount}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
