import { parseOFX } from "./ofx.parser.ts"
import type { OFXResponse } from "./ofx.types.ts"

export class OFXService {
	parse(rawContent: string): OFXResponse {
		return parseOFX(rawContent)
	}
}
