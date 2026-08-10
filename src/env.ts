import "dotenv/config"
import { z } from "zod"

const ARCHIVE_MAX_SIZE_10_MB = 10 * 1024 * 1024

const envSchema = z.object({
	PORT: z.coerce.number().default(3000),
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),
	MAX_FILE_SIZE: z.coerce.number().default(ARCHIVE_MAX_SIZE_10_MB)
})

export const env = envSchema.parse(process.env)
