import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
const root = resolve("docs/product/dist");
for (const name of ["index.html", "zh-CN.html"])
	test(name, () => {
		const html = readFileSync(join(root, name), "utf8");
		assert.match(html, /OpenFoot Manager Web/);
		assert.ok(
			html.includes(name === "index.html" ? "Your club" : "你的俱乐部"),
		);
		assert.ok(
			html.includes(name === "index.html" ? "zh-CN.html" : "index.html"),
		);
		assert.ok(html.includes(JSON.parse(readFileSync("package.json")).version));
		assert.match(html, /openfootmanager\/openfootmanager/);
		assert.doesNotMatch(
			html,
			/docs\/(memory|pitfalls)|file:|localhost:18347|\/Users\//,
		);
		for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
			if (url.startsWith("https://") || url.startsWith("http://127.0.0.1"))
				continue;
			if (url.startsWith("#"))
				assert.ok(html.includes(`id="${url.slice(1)}"`), url);
			else
				assert.ok(
					!url.startsWith("/") &&
						resolve(root, url).startsWith(`${root}/`) &&
						existsSync(join(root, url)),
					url,
				);
		}
	});
test("publish only public assets", () => {
	const paths = readdirSync(root, { recursive: true });
	for (const file of paths)
		assert.match(
			file,
			/^(index\.html|zh-CN\.html|style\.css|media|media\/[\w-]+\.(svg|jpg|woff2|txt))$/,
		);
	assert.equal(paths.filter((path) => path.endsWith(".jpg")).length, 4);
});

test("both editions direct Web feedback to the fork", () => {
	for (const file of ["index.html", "zh-CN.html"]) {
		const html = readFileSync(join(root, file), "utf8");
		assert.match(
			html,
			/href="https:\/\/github.com\/Jambo2018\/openfootmanager-web\/issues\/new\/choose"/,
		);
		assert.doesNotMatch(
			html,
			/discord\.gg|openfootmanager\/openfootmanager\/issues/,
		);
	}
});
