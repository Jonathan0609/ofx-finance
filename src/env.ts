import "dotenv/config"
import { z } from "zod"

const envSchema = z.object({
	PORT: z.coerce.number().default(3000),
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),
	MAX_FILE_SIZE: z.coerce.number().default(10 * 1024 * 1024), // 10MB
})

export const env = envSchema.parse(process.env)
