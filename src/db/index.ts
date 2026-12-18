import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;
// Build sırasında modüller yüklenir ama sorgu çalışmaz; bağlantı ilk sorguda açılır.
if (!connectionString && process.env.NEXT_PHASE !== "phase-production-build") {
  throw new Error("DATABASE_URL tanımlı değil.");
}

export const client = postgres(connectionString ?? "", { max: 10 });
export const db = drizzle(client, { schema });
