import "./polifils";

interface WBSNode {
	text: string;
	list: WBSNode[];
	emptyLine?: boolean; // para linhas "|" que só desenham vertical
}

const PAD_SIZE = 3,
	FINAL = "╴";

export function transformWbsToAscii(wbsContent: string): string {
	const codeLines = wbsContent.split("\n").filter((l) => l.trim() !== "");
	const [roots, stack]: [WBSNode[], WBSNode[]] = [[], []];

	// biome-ignore lint/complexity/useArrowFunction: ...
	codeLines.forEach(function (row) {
		const size = row.match(/^-*/)?.[0].length || 0;
		const text = row.replace(/^-*/, "").trim();
		const line = row.trim() === "|";
		const node: WBSNode = { text: line ? "" : text, list: [], emptyLine: line };
		const root = size === 0 && !line;

		if (root) {
			roots.push(node);
			stack.length = 0;
			stack.push(node);
		} else {
			while (stack.length > size) stack.pop();
			const parent = stack[stack.length - 1];
			parent.list.push(node);
			stack.push(node);
		}
	});

	function buildLines(node: WBSNode, prefix = "", isLast = true): string[] {
		const rows: string[] = [];
		const char = (isLast ? "└" : "├") + FINAL;
		const isEmpty = node.emptyLine;
		const isLine = prefix + (isEmpty ? "│" : prefix ? char : "");
		const count = node.list.length;
		const row = node.text;

		rows.push(isEmpty ? isLine : prefix ? prefix + char + row : row);

		node.list.forEach((child, idx) => {
			const last = idx === count - 1;
			const childPrefix = prefix + (isLast ? "  " : "│ ");
			rows.push(...buildLines(child, childPrefix, last));
		});

		return rows;
	}

	const setColumn = (c, i) => c.padEnd(widths[i] + PAD_SIZE, " ");
	const columns: string[][] = roots.map((root) => buildLines(root));
	const widths = columns.map((col) => Math.max(...col.map((c) => c.length)));
	const rows = Math.max(...columns.map((c) => c.length));

	const result = Array.range(rows)
		.map((n) => columns.map((col) => col[n] ?? ""))
		.map((cols) => cols.map(setColumn).join(""))
		.join("\n");

	return result;
}
