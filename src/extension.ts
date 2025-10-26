import { asciiFlow } from "./flow";
import { transformWbsToAscii } from "./wbs";
import { yumlToAscii } from "./yuml";

export const activate = () => ({ extendMarkdownIt });

export function deactivate() {}

function extendMarkdownIt(md) {
	const wbsAscii = (render) => (tokens, idx: number, options, env, self) => {
		if (tokens[idx].info === "wbs") {
			const wbs = transformWbsToAscii(tokens[idx].content);
			const wbsHTML = md.utils.escapeHtml(wbs);
			return formatAndColorize(wbsHTML);
		}

		if (tokens[idx].info === "flow") {
			const flow = asciiFlow(tokens[idx].content);
			const flowHTML = md.utils.escapeHtml(flow);
			return codefier(flowHTML, 13);
		}

		if (tokens[idx].info === "uml") {
			const uml = yumlToAscii(tokens[idx].content);
			const umlHTML = md.utils.escapeHtml(uml);
			return codefier(umlHTML, 13);
		}

		return render(tokens, idx, options, env, self);
	};

	// biome-ignore lint/complexity/useArrowFunction: ...
	md.use(function () {
		const rules = md.renderer.rules;
		rules.code_block = wbsAscii(rules.code_block);
		rules.fence = wbsAscii(rules.fence);

		return md;
	});

	return md;
}

function codefier(code: string, line = 16) {
	const style = `line-height:${line}px; `;
	const coded = `<code style='${style}'>${code}</code>`;
	return `<pre>${coded}</pre>`;
}

function formatAndColorize(wbsHTML) {
	const ignoreEmpty = (x) => (x.trim() ? [x] : []);
	const firsts = wbsHTML.split("\n").at(0).split(" ").flatMap(ignoreEmpty);

	const yellow = "wheat";
	const blue = "#569CD6";
	const graphs = ["│", "─", "├", "└", "▸", "╴", "╸"];

	const setColor = (color) => (txt, chr) =>
		txt.replaceAll(chr, `<span style="color: ${color};">${chr}</span>`);

	const setColorAndBold = (color) => (txt, chr) =>
		txt.replaceAll(chr, `<b style="color: ${color};">${chr}</b>`);

	wbsHTML = graphs.reduce(setColor("grey"), wbsHTML);

	wbsHTML = firsts.reduce(setColor("whitesmoke"), wbsHTML);

	return codefier(wbsHTML);
}
