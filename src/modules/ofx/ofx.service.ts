import { parseOFX } from "./ofx.parser.ts"
import type { OFXResponse } from "./ofx.types.ts"

export class OFXService {
	/**
	 * Supports:
	 *  - OFX 1.x (versions 102, 151, 160) — SGML format
	 *  - OFX 2.x (versions 200, 202, 211, 220, 221, 230) — XML format
	 *  - QFX (Quicken variant of OFX)
	 */
	parse(rawContent: string): OFXResponse {
		return parseOFX(rawContent)
	}
}
