import type { FastifyInstance } from "fastify";
import ofxRoutes from "./modules/ofx/ofx.routes.ts";
import multipartPlugin from "./plugins/multipart.ts";
import sensiblePlugin from "./plugins/sensible.ts";
import swaggerPlugin from "./plugins/swagger.ts";

export async function buildApp(app: FastifyInstance) {
	await app.register(swaggerPlugin);
	await app.register(sensiblePlugin);
	await app.register(multipartPlugin);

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
	);

	await app.register(ofxRoutes, { prefix: "/api" });
}
