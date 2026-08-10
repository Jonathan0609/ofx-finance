import {
	type ZodTypeProvider,
	serializerCompiler,
	validatorCompiler,
} from "@fastify/type-provider-zod";
import Fastify from "fastify";
import { buildApp } from "./app.ts";
import { env } from "./env.ts";

const app = Fastify({
	logger: {
		level: "info",
	},
}).withTypeProvider<ZodTypeProvider>();

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

await buildApp(app);

try {
	await app.listen({ port: env.PORT, host: "0.0.0.0" });
	app.log.info(`OFX API running on port ${env.PORT}`);
} catch (err) {
	app.log.error(err);
	process.exit(1);
}
