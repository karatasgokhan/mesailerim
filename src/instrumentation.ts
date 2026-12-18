export async function register() {
  // Yalnızca Node.js sunucusu başlarken çalışır; build sırasında atlanır.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const { migrate } = await import("drizzle-orm/postgres-js/migrator");
  const { db } = await import("@/db");
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Veritabanı migration'ları uygulandı.");
}
