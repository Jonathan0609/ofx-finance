import type { FastifyInstance } from "fastify"
import multipartPlugin from "./plugins/multipart.ts"
import sensiblePlugin from "./plugins/sensible.ts"
import swaggerPlugin from "./plugins/swagger.ts"
import ofxRoutes from "./modules/ofx/ofx.routes.ts"

export async function buildApp(app: FastifyInstance) {
	// Plugins (swagger must come before routes)
	await app.register(swaggerPlugin)
	await app.register(sensiblePlugin)
	await app.register(multipartPlugin)

	// Healthcheck
	app.get(
		"/health",
		{
			schema: {
				tags: ["Health"],
				description: "Verifica se a API está no ar",
				response: {
					200: {
						type: "object",
						properties: {
							status: { type: "string" },
							uptime: { type: "number" },
						},
					},
				},
			},
		},
		async () => ({ status: "ok", uptime: process.uptime() }),
	)

	// Routes
	await app.register(ofxRoutes, { prefix: "/api" })
}
