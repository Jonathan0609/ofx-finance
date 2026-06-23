import { z } from "zod"

// ── OFX header ────────────────────────────────────────────────────────────────

export const OFXHeaderSchema = z.object({
	ofxVersion: z.string(),
	/** "SGML" for OFX 1.x, "XML" for OFX 2.x */
	format: z.enum(["SGML", "XML"]),
	security: z.string().optional(),
	encoding: z.string().optional(),
	charset: z.string().optional(),
})

export type OFXHeader = z.infer<typeof OFXHeaderSchema>

// ── Financial institution ────────────────────────────────────────────────────

export const FinancialInstitutionSchema = z.object({
	organization: z.string().optional(),
	fid: z.string().optional(),
})

export type FinancialInstitution = z.infer<typeof FinancialInstitutionSchema>

// ── Account info ──────────────────────────────────────────────────────────────

export const AccountTypeSchema = z.enum([
	"CHECKING",
	"SAVINGS",
	"MONEYMRKT",
	"CREDITLINE",
	"CD",
	"CREDITCARD",
	"INVESTMENT",
])

export const AccountSchema = z.object({
	bankId: z.string().optional(),
	branchId: z.string().optional(),
	accountId: z.string(),
	accountType: AccountTypeSchema,
})

export type Account = z.infer<typeof AccountSchema>

// ── Balance ───────────────────────────────────────────────────────────────────

export const BalanceSchema = z.object({
	amount: z.number(),
	asOf: z.string(),
})

export type Balance = z.infer<typeof BalanceSchema>

// ── Transaction ───────────────────────────────────────────────────────────────

export const TransactionSchema = z.object({
	fitId: z.string(),
	type: z.string(),
	postedAt: z.string(),
	amount: z.number(),
	description: z.string().optional(),
	memo: z.string().optional(),
	checkNum: z.string().optional(),
	refNum: z.string().optional(),
})

export type Transaction = z.infer<typeof TransactionSchema>

// ── Statement ─────────────────────────────────────────────────────────────────

export const StatementSchema = z.object({
	currency: z.string(),
	account: AccountSchema,
	transactions: z.array(TransactionSchema),
	dateStart: z.string().optional(),
	dateEnd: z.string().optional(),
	ledgerBalance: BalanceSchema.optional(),
	availableBalance: BalanceSchema.optional(),
})

export type Statement = z.infer<typeof StatementSchema>

// ── Full parsed response ──────────────────────────────────────────────────────

export const OFXResponseSchema = z.object({
	header: OFXHeaderSchema,
	financialInstitution: FinancialInstitutionSchema.optional(),
	statements: z.array(StatementSchema),
	/** "bank" | "creditcard" | "investment" | "unknown" */
	statementType: z.enum(["bank", "creditcard", "investment", "unknown"]),
})

export type OFXResponse = z.infer<typeof OFXResponseSchema>
