import sensible from "@fastify/sensible"
import type { FastifyInstance } from "fastify"
import fp from "fastify-plugin"

export default fp(async (app: FastifyInstance) => {
	await app.register(sensible)
})
