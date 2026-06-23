import multipart from "@fastify/multipart"
import type { FastifyInstance } from "fastify"
import fp from "fastify-plugin"
import { env } from "../env.ts"

export default fp(async (app: FastifyInstance) => {
	await app.register(multipart, {
		limits: {
			fileSize: env.MAX_FILE_SIZE,
			files: 1,
		},
	})
})
