import type { FastifyPluginAsyncZod } from "@fastify/type-provider-zod";
import { z } from "zod";
import { OFXService } from "./ofx.service.ts";
import { OFXResponseSchema } from "./ofx.types.ts";

const service = new OFXService();

const ErrorSchema = z.object({
	error: z.string(),
	message: z.string(),
});

const plugin: FastifyPluginAsyncZod = async (app) => {
	/**
	 * POST /ofx/parse
	 *
	 * Aceita uma solicitação multipart/form-data com um único arquivo .ofx ou .qfx.
	 * sob o nome do campo "file".
	 *
	 * Retorna os dados OFX normalizados em formato JSON.
	 */
	app.post(
		"/ofx/parse",
		{
			schema: {
				description:
					"Passe um .ofx e tenha o retorno de todos os dados do arquivo. OFX(s) suportados: OFX 1.x (SGML) and OFX 2.x (XML).",
				tags: ["OFX"],
				consumes: ["multipart/form-data"],
				response: {
					200: OFXResponseSchema,
					400: ErrorSchema,
					422: ErrorSchema,
					500: ErrorSchema,
				},
			},
		},
		async (request, reply) => {
			const data = await request.file();

			if (!data) {
				return reply.code(400).send({
					error: "BAD_REQUEST",
					message:
						"Nenhum arquivo fornecido. Envie um arquivo .ofx ou .qfx no campo 'file'.",
				});
			}

			const { filename, mimetype } = data;

			const allowedExtensions = /\.(ofx|qfx)$/i;
			if (filename && !allowedExtensions.test(filename)) {
				return reply.code(400).send({
					error: "INVALID_FILE_TYPE",
					message: `O arquivo "${filename}" não é um arquivo OFX/QFX válido. Esperava-se a extensão .ofx ou .qfx.`,
				});
			}

			const buffer = await data.toBuffer();

			if (buffer.length === 0) {
				return reply.code(400).send({
					error: "EMPTY_FILE",
					message: "O arquivo enviado está vazio.",
				});
			}

			const rawContent = buffer.toString("utf-8");

			try {
				const result = service.parse(rawContent);
				return reply.code(200).send(result);
			} catch (err) {
				const message =
					err instanceof Error ? err.message : "Erro de análise desconhecido";

				request.log.error(
					{ err, filename, mimetype },
					"Falha ao analisar o arquivo OFX",
				);

				return reply.code(422).send({
					error: "PARSE_ERROR",
					message: `Falha ao analisar o arquivo OFX: ${message}`,
				});
			}
		},
	);

	/**
	 * POST /ofx/parse/text
	 *
	 * Aceita conteúdo OFX bruto como texto simples no corpo da requisição.
	 * Útil para testes sem a necessidade de enviar um arquivo.
	 */
	app.post(
		"/ofx/parse/text",
		{
			schema: {
				description:
					"Analisa conteúdo OFX bruto enviado como texto simples. Útil para testes. Compatível com OFX 1.x e 2.x.",
				tags: ["OFX"],
				body: z.object({
					content: z.string().min(1, "O conteúdo OFX não pode estar vazio."),
				}),
				response: {
					200: OFXResponseSchema,
					422: ErrorSchema,
				},
			},
		},
		async (request, reply) => {
			const { content } = request.body;

			try {
				const result = service.parse(content);
				return reply.code(200).send(result);
			} catch (err) {
				const message =
					err instanceof Error ? err.message : "Erro de análise desconhecido";

				request.log.error({ err }, "Falha ao analisar o conteúdo de texto OFX");

				return reply.code(422).send({
					error: "PARSE_ERROR",
					message: `Falha ao analisar o conteúdo OFX: ${message}`,
				});
			}
		},
	);
};

export default plugin;
