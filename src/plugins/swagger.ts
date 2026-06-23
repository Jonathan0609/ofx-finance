import swagger from "@fastify/swagger"
import scalar from "@scalar/fastify-api-reference"
import type { FastifyInstance } from "fastify"
import fp from "fastify-plugin"

export default fp(async (app: FastifyInstance) => {
	await app.register(swagger, {
		openapi: {
			openapi: "3.1.0",
			info: {
				title: "OFX Parser API",
				description:
					"API para conversão e extração de dados de arquivos OFX/QFX.\n\n" +
					"Suporta:\n" +
					"- **OFX 1.x SGML** (v102, v151, v160) — formato legado dos bancos brasileiros\n" +
					"- **OFX 2.x XML** (v200, v202, v211, v220, v221, v230) — formato XML moderno\n" +
					"- **QFX** — variante Quicken do OFX\n\n" +
					"Tipos de extrato suportados: bancário, cartão de crédito e investimentos.",
				version: "1.0.0",
				contact: {
					name: "OFX Parser API",
				},
			},
			tags: [
				{
					name: "OFX",
					description: "Endpoints para parsing de arquivos OFX/QFX",
				},
				{
					name: "Health",
					description: "Healthcheck da aplicação",
				},
			],
		},
	})

	await app.register(scalar, {
		routePrefix: "/docs",
		configuration: {
			theme: "default",
			darkMode: true,
			metaData: {
				title: "OFX Parser API — Documentação",
			},
		},
	})
})
