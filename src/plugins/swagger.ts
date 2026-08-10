import scalar from "@scalar/fastify-api-reference";
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

export default fp(async (app: FastifyInstance) => {
	await app.register(scalar, {
		routePrefix: "/docs",
		configuration: {
			theme: "default",
			darkMode: true,
			metaData: {
				title: "OFX Parser API — Documentação",
			},
		},
	});
});
