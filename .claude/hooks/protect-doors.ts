import { readFileSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";

interface HookInput {
	cwd?: string;
	tool_name?: string;
	tool_input?: {
		file_path?: string;
		notebook_path?: string;
		command?: string;
	};
}

const OPT_IN = "ADVENT_DOORS_WRITABLE";
const WRITE_TOOLS = new Set(["Write", "Edit", "MultiEdit", "NotebookEdit"]);
const DOORS = "src/content/doors";
const DOORS_MENTION = /content\/doors|\bdoors\/\d\d\.md\b/;
const HARMLESS_REDIRECTS = /\d*>>?\s*\/dev\/null|\d*>&\d+|&>\s*\/dev\/null/g;
const WRITES = [
	/(?<![=\-<>!])>{1,2}(?![=&])/,
	/\b(rm|rmdir|mv|cp|tee|touch|truncate|dd|ln|rsync|install|patch|unzip)\b/,
	/\bsed\b[^|;&]*\s-i/,
	/\bperl\b[^|;&]*\s-p?i/,
	/\btar\b[^|;&]*\s-?x/,
	/\bgit\s+(clone|checkout|restore|reset|clean|stash|mv|rm)\b/,
	/\bopen\([^)]*["'][wax+]/,
	/write_text|write_bytes|writeFile|appendFile|unlink|rename|copyFile|shutil\./,
];

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const doorsDir = resolve(projectDir, DOORS);

function isInsideDoors(path: string, cwd: string): boolean {
	const fromDoors = relative(doorsDir, resolve(cwd, path));
	return !fromDoors.startsWith("..") && !isAbsolute(fromDoors);
}

function writesToDoors(command: string, cwd: string): boolean {
	const touchesDoors = DOORS_MENTION.test(command) || isInsideDoors(".", cwd);
	if (!touchesDoors) return false;
	const stripped = command.replace(HARMLESS_REDIRECTS, "");
	return WRITES.some((pattern) => pattern.test(stripped));
}

function deny(reason: string): void {
	process.stdout.write(
		JSON.stringify({
			hookSpecificOutput: {
				hookEventName: "PreToolUse",
				permissionDecision: "deny",
				permissionDecisionReason: reason,
			},
		}),
	);
}

if (process.env[OPT_IN] !== "1") {
	const input = JSON.parse(readFileSync(0, "utf8")) as HookInput;
	const cwd = input.cwd ?? projectDir;
	const path = input.tool_input?.file_path ?? input.tool_input?.notebook_path;
	const command = input.tool_input?.command;
	const reason = `${DOORS}/ holds the private door lessons and has no git history, so a write there cannot be undone. Read them, but never create, overwrite, edit, move or delete them; put test content anywhere else. A session meant to write lessons starts with ${OPT_IN}=1.`;

	if (
		path &&
		WRITE_TOOLS.has(input.tool_name ?? "") &&
		isInsideDoors(path, cwd)
	) {
		deny(reason);
	} else if (command && writesToDoors(command, cwd)) {
		deny(reason);
	}
}
