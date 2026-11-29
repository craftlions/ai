import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";
import { parse as parseAstro } from "@astrojs/compiler-rs";
import { tokenize, tokenTypes } from "css-tree";
import { parseSync } from "oxc-parser";

interface Span {
	start: number;
	end: number;
}

interface Scan {
	comments: Span[];
	removals: Span[];
	errors: string[];
}

const baselinePath = "lint/no-comments.baseline.json";
const ratchetCommand = "node lint/no-comments.ts --write";

const field = (value: unknown, key: string): unknown =>
	value !== null && typeof value === "object"
		? (value as Record<string, unknown>)[key]
		: undefined;

const isSpan = (value: unknown): value is Span =>
	typeof field(value, "start") === "number" &&
	typeof field(value, "end") === "number";

const toSpan = ({ start, end }: Span): Span => ({ start, end });

const contains = (outer: Span, inner: Span) =>
	outer.start <= inner.start && inner.end <= outer.end;

function* walk(value: unknown): Generator<unknown> {
	if (Array.isArray(value)) {
		for (const item of value) yield* walk(item);
	} else if (value !== null && typeof value === "object") {
		yield value;
		for (const child of Object.values(value)) yield* walk(child);
	}
}

function cssComments(source: string, offset = 0): Span[] {
	const spans: Span[] = [];
	tokenize(source, (type, start, end) => {
		if (type === tokenTypes.Comment) {
			spans.push({ start: offset + start, end: offset + end });
		}
	});
	return spans;
}

function scanScript(path: string, source: string): Scan {
	const { comments, errors } = parseSync(path, source);
	const spans = comments.map(toSpan);
	return {
		comments: spans,
		removals: spans,
		errors: errors.map((error) => error.message),
	};
}

function scanJson(source: string): Scan {
	const asExpression = `(${source}\n)`;
	const { comments, errors } = parseSync("json.js", asExpression);
	const spans = comments.map(({ start, end }) => ({
		start: start - 1,
		end: end - 1,
	}));
	return {
		comments: spans,
		removals: spans,
		errors: errors.map((error) => error.message),
	};
}

function scanAstro(source: string): Scan {
	const { ast, diagnostics } = parseAstro(source);
	const comments: Span[] = [];
	const emptyExpressions: Span[] = [];
	for (const node of walk(ast)) {
		const type = field(node, "type");
		if (!isSpan(node)) continue;
		if (type === "Line" || type === "Block" || type === "AstroComment") {
			comments.push(toSpan(node));
		} else if (
			type === "JSXExpressionContainer" &&
			field(field(node, "expression"), "type") === "JSXEmptyExpression"
		) {
			emptyExpressions.push(toSpan(node));
		} else if (
			type === "JSXElement" &&
			field(field(field(node, "openingElement"), "name"), "name") === "style"
		) {
			for (const child of walk(field(node, "children"))) {
				if (field(child, "type") === "JSXText" && isSpan(child)) {
					comments.push(
						...cssComments(source.slice(child.start, child.end), child.start),
					);
				}
			}
		}
	}
	const removals = comments.map(
		(comment) =>
			emptyExpressions.find((expression) => contains(expression, comment)) ??
			comment,
	);
	return {
		comments,
		removals: [...new Map(removals.map((span) => [span.start, span])).values()],
		errors: diagnostics
			.filter((diagnostic) => diagnostic.severity === "error")
			.map((diagnostic) => diagnostic.text),
	};
}

function scan(path: string, source: string): Scan {
	switch (extname(path)) {
		case ".astro":
		case ".svg":
			return scanAstro(source);
		case ".css": {
			const spans = cssComments(source);
			return { comments: spans, removals: spans, errors: [] };
		}
		case ".json":
		case ".jsonc":
			return scanJson(source);
		default:
			return scanScript(path, source);
	}
}

function position(source: string, offset: number) {
	const before = source.slice(0, offset);
	const line = before.split("\n").length;
	return { line, column: offset - before.lastIndexOf("\n") };
}

const horizontalSpaceAtEnd = /[ \t]+$/;
const horizontalSpaceAtStart = /^[ \t]+/;

function strip(source: string, removals: Span[]): string {
	let result = source;
	for (const { start, end } of [...removals].sort(
		(a, b) => b.start - a.start,
	)) {
		const lineStart = result.lastIndexOf("\n", start - 1) + 1;
		const newline = result.indexOf("\n", end);
		const lineEnd = newline === -1 ? result.length : newline;
		const codeBefore = result.slice(lineStart, start).trim() !== "";
		const codeAfter = result.slice(end, lineEnd).trim() !== "";
		if (!codeBefore && !codeAfter) {
			result = result.slice(0, lineStart) + result.slice(lineEnd + 1);
		} else if (!codeAfter || !horizontalSpaceAtStart.test(result.slice(end))) {
			result =
				result.slice(0, start).replace(horizontalSpaceAtEnd, "") +
				result.slice(end);
		} else {
			result =
				result.slice(0, start) +
				result.slice(end).replace(horizontalSpaceAtStart, "");
		}
	}
	return result;
}

const flags = new Set(
	process.argv.slice(2).filter((arg) => arg.startsWith("--")),
);
const files = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
const stripping = flags.has("--strip");
const writing = stripping || flags.has("--write");

const baseline: Record<string, number> = existsSync(baselinePath)
	? JSON.parse(readFileSync(baselinePath, "utf8"))
	: {};
const ratcheted = { ...baseline };
let failed = false;

const report = (path: string, line: number, column: number, message: string) =>
	console.error(`${path}:${line}:${column}: error: ${message}`);

for (const path of Object.keys(baseline)) {
	if (existsSync(path)) continue;
	if (writing) {
		delete ratcheted[path];
	} else {
		failed = true;
		report(
			baselinePath,
			1,
			1,
			`${path} no longer exists; run ${ratchetCommand}`,
		);
	}
}

for (const path of files) {
	const source = readFileSync(path, "utf8");
	const { comments, removals, errors } = scan(path, source);
	for (const error of errors) {
		failed = true;
		report(path, 1, 1, `cannot parse, so its comments are unknown: ${error}`);
	}
	if (stripping && comments.length > 0) {
		writeFileSync(path, strip(source, removals));
		comments.length = 0;
	}
	const allowed = baseline[path] ?? 0;
	if (comments.length > allowed) {
		failed = true;
		for (const { start } of comments) {
			const { line, column } = position(source, start);
			report(
				path,
				line,
				column,
				`comment: ${comments.length} in this file, ${allowed} allowed by ${baselinePath}`,
			);
		}
	} else if (comments.length < allowed) {
		if (writing) {
			ratcheted[path] = comments.length;
		} else {
			failed = true;
			report(
				path,
				1,
				1,
				`${comments.length} comments left, ${allowed} allowed by ${baselinePath}; run ${ratchetCommand}`,
			);
		}
	}
}

if (writing) {
	const tightened = Object.fromEntries(
		Object.entries(ratcheted)
			.filter(([, count]) => count > 0)
			.sort(([a], [b]) => a.localeCompare(b)),
	);
	if (JSON.stringify(tightened) !== JSON.stringify(baseline)) {
		writeFileSync(baselinePath, `${JSON.stringify(tightened, null, "\t")}\n`);
	}
}

process.exitCode = failed ? 1 : 0;
