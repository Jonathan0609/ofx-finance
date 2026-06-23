import { parseStrict } from "ofx-js";
import type {
	BankAccount,
	BankingMessageSetResponse,
	CreditCardAccount,
	CreditCardMessageSetResponse,
	CreditCardStatementResponse,
	ParsedOFX,
	StatementResponse,
	StatementTransaction,
} from "ofx-js/ofx-types.d.ts";
import type {
	Account,
	Balance,
	OFXHeader,
	OFXResponse,
	Statement,
	Transaction,
} from "./ofx.types.ts";

export function detectOFXVersion(raw: string): "SGML" | "XML" {
	const trimmed = raw.trimStart();
	if (trimmed.startsWith("<?xml") || trimmed.startsWith("<OFX")) {
		return "XML";
	}
	return "SGML";
}

function parseAmount(value: string | undefined): number {
	if (!value) return 0;
	return Number.parseFloat(value.replace(",", "."));
}

function normalizeBankAccount(acct: BankAccount): Account {
	return {
		bankId: acct.BANKID,
		branchId: acct.BRANCHID,
		accountId: acct.ACCTID,
		accountType: acct.ACCTTYPE as Account["accountType"],
	};
}

function normalizeCCAccount(acct: CreditCardAccount): Account {
	return {
		accountId: acct.ACCTID,
		accountType: "CREDITCARD",
	};
}

function normalizeBalance(
	bal: { BALAMT: string; DTASOF: string } | undefined,
): Balance | undefined {
	if (!bal) return undefined;
	return {
		amount: parseAmount(bal.BALAMT),
		asOf: bal.DTASOF,
	};
}

function normalizeTransactions(
	transactions: StatementTransaction | StatementTransaction[] | undefined,
): Transaction[] {
	if (!transactions) return [];
	const transactionsList = Array.isArray(transactions)
		? transactions
		: [transactions];

	return transactionsList.map((transaction) => ({
		fitId: transaction.FITID,
		type: transaction.TRNTYPE,
		postedAt: transaction.DTPOSTED,
		amount: parseAmount(transaction.TRNAMT),
		description: transaction.NAME ?? transaction.EXTDNAME,
		memo: transaction.MEMO,
		checkNum: transaction.CHECKNUM,
		refNum: transaction.REFNUM,
	}));
}

function normalizeBankStatement(stmtrs: StatementResponse): Statement {
	const tranList = stmtrs.BANKTRANLIST;
	return {
		currency: stmtrs.CURDEF,
		account: normalizeBankAccount(stmtrs.BANKACCTFROM),
		transactions: normalizeTransactions(tranList?.STMTTRN),
		dateStart: tranList?.DTSTART,
		dateEnd: tranList?.DTEND,
		ledgerBalance: normalizeBalance(stmtrs.LEDGERBAL),
		availableBalance: normalizeBalance(stmtrs.AVAILBAL),
	};
}

function normalizeCCStatement(stmtrs: CreditCardStatementResponse): Statement {
	const tranList = stmtrs.BANKTRANLIST;

	return {
		currency: stmtrs.CURDEF,
		account: normalizeCCAccount(stmtrs.CCACCTFROM),
		transactions: normalizeTransactions(tranList?.STMTTRN),
		dateStart: tranList?.DTSTART,
		dateEnd: tranList?.DTEND,
		ledgerBalance: normalizeBalance(stmtrs.LEDGERBAL),
		availableBalance: normalizeBalance(stmtrs.AVAILBAL),
	};
}

function extractBankStatements(
	bankMsgs: BankingMessageSetResponse,
): Statement[] {
	const responses = bankMsgs.STMTTRNRS;

	if (!responses) return [];

	const list = Array.isArray(responses) ? responses : [responses];

	return list
		.map((r) => r.STMTRS)
		.filter(Boolean)
		.map((stmtrs) => normalizeBankStatement(stmtrs!));
}

function extractCCStatements(
	ccMsgs: CreditCardMessageSetResponse,
): Statement[] {
	const responses = ccMsgs.CCSTMTTRNRS;
	if (!responses) return [];
	const list = Array.isArray(responses) ? responses : [responses];
	return list
		.map((r) => r.CCSTMTRS)
		.filter(Boolean)
		.map((s) => normalizeCCStatement(s!));
}

/**
 * OFX 2.x files encode the version inside the XML processing instruction:
 *   <?OFX OFXHEADER="200" VERSION="220" ... ?>
 * The ofx-js header object won't have VERSION set in this case,
 * so we extract it from the raw string as a fallback.
 */
function extractXMLVersion(raw: string): string | undefined {
	const match = raw.match(/<\?OFX[^>]*\bVERSION="(\d+)"/);
	return match?.[1];
}

function buildHeader(
	parsed: ParsedOFX,
	format: "SGML" | "XML",
	raw: string,
): OFXHeader {
	const h = parsed.header;
	const version =
		h.VERSION ??
		(format === "XML" ? extractXMLVersion(raw) : undefined) ??
		"unknown";
	return {
		ofxVersion: version,
		format,
		security: h.SECURITY,
		encoding: h.ENCODING,
		charset: h.CHARSET,
	};
}

// ── Main export ───────────────────────────────────────────────────────────────

/**
 * Parse a raw OFX string (supports OFX 1.x SGML and OFX 2.x XML)
 * and return a normalized {@link OFXResponse}.
 */
export function parseOFX(raw: string): OFXResponse {
	const format = detectOFXVersion(raw);
	const parsed = parseStrict(raw);
	const ofx = parsed.OFX;

	const header = buildHeader(parsed, format, raw);

	// Financial institution from signon response
	const fi = ofx.SIGNONMSGSRSV1?.SONRS?.FI;
	const financialInstitution = fi
		? { organization: fi.ORG, fid: fi.FID }
		: undefined;

	// ── Bank statements ────────────────────────────────────────────────────────
	if (ofx.BANKMSGSRSV1) {
		return {
			header,
			financialInstitution,
			statementType: "bank",
			statements: extractBankStatements(ofx.BANKMSGSRSV1),
		};
	}

	// ── Credit card statements ─────────────────────────────────────────────────
	if (ofx.CREDITCARDMSGSRSV1) {
		return {
			header,
			financialInstitution,
			statementType: "creditcard",
			statements: extractCCStatements(ofx.CREDITCARDMSGSRSV1),
		};
	}

	// ── Investment statements (basic support) ──────────────────────────────────
	if (ofx.INVSTMTMSGSRSV1) {
		const invResponses = ofx.INVSTMTMSGSRSV1.INVSTMTTRNRS;
		const invList = invResponses
			? Array.isArray(invResponses)
				? invResponses
				: [invResponses]
			: [];

		const statements: Statement[] = invList
			.map((r) => r.INVSTMTRS)
			.filter(Boolean)
			.map((s) => ({
				currency: s!.CURDEF,
				account: {
					accountId: s!.INVACCTFROM.ACCTID,
					bankId: s!.INVACCTFROM.BROKERID,
					accountType: "INVESTMENT" as const,
				},
				transactions: [],
				ledgerBalance: s!.INVBAL?.AVAILCASH
					? {
							amount: parseAmount(s!.INVBAL.AVAILCASH),
							asOf: s!.DTASOF,
						}
					: undefined,
			}));

		return {
			header,
			financialInstitution,
			statementType: "investment",
			statements,
		};
	}

	return {
		header,
		financialInstitution,
		statementType: "unknown",
		statements: [],
	};
}
