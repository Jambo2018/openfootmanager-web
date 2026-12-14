import { execFileSync } from "node:child_process";
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs";
import { marked } from "marked";
import { compile } from "tailwindcss";

const read = (file) => readFileSync(file, "utf8");
const site = "docs/product";
const out = `${site}/dist`;
const repo = "https://github.com/Jambo2018/openfootmanager-web";
const sha = execFileSync("git", ["rev-parse", "HEAD"], {
	encoding: "utf8",
}).trim();
const version = JSON.parse(read("package.json")).version;
const font = `${site}/node_modules/@fontsource/barlow-condensed`;
mkdirSync(`${out}/media`, { recursive: true });
copyFileSync(
	`${font}/files/barlow-condensed-latin-700-normal.woff2`,
	`${out}/media/barlow.woff2`,
);
copyFileSync(`${font}/LICENSE`, `${out}/media/OFL.txt`);
copyFileSync("public/openfootlogo.svg", `${out}/media/logo.svg`);

const mediaPattern =
	/^docs\/product\/media\/((?:web|cycle|history|banner)(?:-zh)?\.svg|(?:home|tactics|training|squad)\.jpg)$/;
function render(md) {
	const renderer = new marked.Renderer();
	renderer.html = () => {
		throw Error("Raw HTML is not supported");
	};
	renderer.image = ({ href, text }) => {
		const file = mediaPattern.exec(href)?.[1];
		if (!file) throw Error(`Unknown image ${href}`);
		copyFileSync(href, `${out}/media/${file}`);
		return `<a href="media/${file}"><img class="w-full rounded-xl" loading="lazy" src="media/${file}" alt="${text.replaceAll('"', "&quot;")}"></a>`;
	};
	renderer.link = ({ href, tokens }) => {
		if (!/^https:\/\/|^http:\/\/127\.0\.0\.1:8080\//.test(href)) {
			if (
				!/^[\w./-]+\.md$/.test(href) ||
				href.includes("..") ||
				!existsSync(href)
			)
				throw Error(`Invalid link ${href}`);
			href = `${repo}/blob/master/${href}`;
		}
		return `<a class="underline underline-offset-4 decoration-primary-500 hover:text-primary-300" href="${href}">${renderer.parser.parseInline(tokens)}</a>`;
	};
	return marked.parse(md, { renderer });
}

const ids = ["club", "web", "start", "origins", "engine", "community"];
const labels = ["01", "02", "03", "04", "05", "06"];
function build(zh) {
	const t = (en, cn) => (zh ? cn : en);
	const md = read(t("README.md", "README.zh-CN.md"));
	const [intro, ...sections] = md.trim().split(/^## /m);
	if (sections.length !== ids.length)
		throw Error("Check the order of the README sections");
	const summary = intro.trim().split("\n\n").slice(-2);
	const nav = t(
		["Game", "Why Web", "Install", "Origins", "Research", "Community"],
		["玩法", "Web 版", "部署", "起源", "研究", "社区"],
	);
	const prose =
		"space-y-5 leading-relaxed text-slate-300 [&_strong]:text-white [&_li]:mb-4 [&_pre]:overflow-x-auto [&_pre]:bg-navy-900 [&_pre]:p-5 [&_pre]:text-primary-300 [&_pre]:rounded-xl [&_pre]:text-sm";
	const content = sections
		.map((part, i) => {
			const [heading, ...lines] = part.split("\n");
			let body = lines.join("\n");
			if (i === 0) {
				const shots = body.match(/^!\[.+?\]\(.+?jpg\)$/gm);
				if (shots?.length !== 4) throw Error("Expected four screenshots");
				body = body
					.replace(shots[0], "")
					.replace(shots.slice(1).join("\n"), "GALLERY");
				body = render(body).replace(
					"<p>GALLERY</p>",
					`<div class="grid gap-4 md:grid-cols-3">${shots.slice(1).map(render).join("")}</div>`,
				);
			} else body = render(body);
			return `<section id="${ids[i]}" class="scroll-mt-20 border-t border-white/10 py-12 lg:py-16 grid gap-6 lg:grid-cols-3">
   <div><p class="text-primary-300 font-mono text-sm">/ ${labels[i]}</p>
   <h2 class="mt-3 font-heading text-4xl font-bold text-balance">${heading}</h2></div>
   <div class="min-w-0 lg:col-span-2 ${prose}">${body}</div></section>`;
		})
		.join("");
	const html = `<!doctype html>
<html lang="${t("en", "zh-CN")}"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>OpenFoot Manager Web · ${t("Self-hosted football management", "自托管足球经理游戏")}</title>
<meta name="description" content="${summary[0]}">
<link rel="icon" href="media/logo.svg"><link href="style.css" rel="stylesheet"></head>
<body class="bg-navy-900 text-white font-sans">
<header class="sticky top-0 z-10 border-b border-white/10 bg-navy-900/95">
<nav class="flex items-center gap-5 max-w-7xl mx-auto px-5 lg:px-10 h-18">
<a href="#top" class="flex items-center gap-2 font-heading uppercase font-bold text-xl mr-auto"><img src="media/logo.svg" width="36" alt="">OpenFoot Manager Web</a>
${ids.map((id, i) => `<a class="hidden lg:block hover:text-primary-300 text-sm" href="#${id}">${nav[i]}</a>`).join("")}
<a class="text-primary-300 text-sm whitespace-nowrap" href="${t("zh-CN.html", "index.html")}">${t("简体中文", "English")}</a>
</nav></header>
<main id="top" class="scroll-mt-20">
<div class="bg-linear-to-br from-navy-900 via-navy-800 to-primary-900">
<div class="max-w-7xl mx-auto px-5 lg:px-10 py-14 lg:py-22 grid lg:grid-cols-5 items-center gap-10">
<div class="lg:col-span-2"><p class="text-primary-300 text-xs tracking-widest font-mono">OPENFOOT MANAGER WEB &nbsp; / &nbsp; v${version}</p>
<h1 class="font-heading font-bold mt-6 ${t("text-6xl xl:text-7xl", "text-5xl xl:text-6xl")} leading-none tracking-tight">${t("Your club.<br>Your decisions.<br>", "你的俱乐部。<br>你的决策。<br>")}<span class="text-accent-400">${t("Anywhere.", "随处开赛。")}</span></h1>
<p class="text-slate-300 mt-6 leading-relaxed">${summary[0]}</p>
<div class="mt-8 flex gap-3 flex-wrap font-bold text-sm"><a href="#start" class="bg-primary-300 hover:bg-primary-200 text-navy-900 px-5 py-3 rounded-lg">${t("Host your game", "部署游戏")} ↓</a><a href="${repo}" class="border border-white/30 hover:border-primary-300 px-5 py-3 rounded-lg">GitHub ↗</a></div></div>
<figure class="lg:col-span-3"><a href="media/tactics.jpg"><img src="media/tactics.jpg" width="1536" height="960" class="rounded-xl shadow-2xl ring-1 ring-white/20" alt="${t("London FC tactics", "伦敦队战术板")}"></a>
<figcaption class="text-xs mt-4 text-primary-300 font-mono tracking-widest">LONDON FC &nbsp; / &nbsp; 4–4–2 &nbsp; / &nbsp; ${t("TACTICS", "战术")}</figcaption></figure>
</div></div>
<div class="max-w-7xl mx-auto px-5 lg:px-10"><div class="text-sm text-slate-300 py-7">${render(summary[1])}</div>${content}</div>
</main><footer class="border-t border-white/10 text-slate-300 text-sm flex justify-between gap-5 flex-wrap max-w-7xl mx-auto px-5 lg:px-10 py-8"><a href="${repo}/commit/${sha}">OpenFoot Manager Web · ${sha.slice(0, 9)}</a><a href="media/OFL.txt">Barlow Condensed · OFL</a></footer></body></html>`;
	writeFileSync(`${out}/${t("index.html", "zh-CN.html")}`, html);
	return html;
}
copyFileSync(`${site}/media/tactics.jpg`, `${out}/media/tactics.jpg`);
const pages = build(false) + build(true);
const theme = read("src/App.css").match(/@theme\s*\{[^}]+\}/)[0];
const css = await compile(
	read(`${site}/node_modules/tailwindcss/index.css`) +
		theme +
		'@font-face{font-family:"Barlow Condensed";font-weight:700;font-display:swap;src:url("media/barlow.woff2") format("woff2")}',
);
const classes = [...pages.matchAll(/class="([^"]+)"/g)].flatMap((match) =>
	match[1].split(/\s+/),
);
writeFileSync(`${out}/style.css`, css.build(classes));
