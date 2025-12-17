import "dotenv/config";
import { z } from "zod";

/**
 * Runtime env validation.
 * App MUST crash on startup if config is invalid.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  PORT: z.coerce.number().default(4000),

  CASSANDRA_CONTACT_POINT: z.string(),

  CASSANDRA_LOCAL_DC: z.string(),

  CASSANDRA_KEYSPACE: z.string().default("chat"),
});

export const env = envSchema.parse(process.env);
