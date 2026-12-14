// Editable source for the diagrams shared by GitHub and Pages. Run from the repo root.
import { writeFileSync } from "node:fs";
const navy = "#0a1128",
	green = "#34d399",
	gold = "#ffd60a",
	white = "#f8fafc";
const text = (x, y, value, size, color = white, align = "start", bold = 700) =>
	`<text x="${x}" y="${y}" fill="${color}" text-anchor="${align}" font-size="${size}" font-weight="${bold}">${value}</text>`;
const dot = (x, y, r, c) =>
	`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line = (path, c = green) =>
	`<path d="${path}" fill="none" stroke="${c}" stroke-width="3"/>`;
function save(name, h, body) {
	writeFileSync(
		`docs/product/media/${name}.svg`,
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${h}" font-family="Arial, PingFang SC, Microsoft YaHei, sans-serif">
<rect width="1200" height="${h}" rx="24" fill="${navy}"/>
${body}
</svg>\n`,
	);
}
const pitch = `<g transform="translate(740 45) rotate(-12 220 155)">
<rect width="442" height="310" fill="#065f46" rx="8"/>
${[0, 2, 4, 6, 8].map((i) => `<rect x="${i * 44 + 1}" width="44" height="310" fill="#047857"/>`).join("")}
${line("M12 12H430V298H12Z M221 12V298 M12 78H82V232H12 M430 78H360V232H430 M12 122H38V188H12 M430 122H404V188H430", "#a7f3d0")}
<circle cx="221" cy="155" r="45" fill="none" stroke="#a7f3d0" stroke-width="3"/>
<path d="M91 222Q162 110 235 204L316 94L385 153" stroke-dasharray="9 7" stroke="white" fill="none" stroke-width="4"/>
${[
	[91, 222],
	[235, 204],
	[316, 94],
	[127, 68],
	[199, 93],
	[298, 244],
]
	.map(([x, y]) => dot(x, y, 14, navy) + dot(x, y, 9, gold))
	.join("")}
${line("M363 151L387 155L381 132", gold)}
</g>`;
for (const zh of [false, true]) {
	const t = (en, cn) => (zh ? cn : en);
	const art = (id, h, body) => save(id + (zh ? "-zh" : ""), h, body);
	art(
		"banner",
		400,
		pitch +
			text(54, 78, "OPENFOOT   /   MANAGER WEB", 25, green) +
			text(52, 181, t("Your club.", "你的俱乐部。"), 68) +
			text(52, 259, t("Your decisions.", "你的决策。"), 68) +
			text(52, 338, t("Anywhere.", "随处开赛。"), 68, gold),
	);
	function strip(id, labels, sub, loop = false) {
		const w = 1200 / labels.length;
		art(
			id,
			loop ? 232 : 188,
			labels
				.map((label, i) => {
					const x = w * (i + 0.5);
					return (
						(i
							? line(`M${x - w + 18} 44h${w - 36}l-9 -7m9 7l-9 7`, "#475569")
							: "") +
						dot(x, 44, 13, i === labels.length - 1 ? gold : green) +
						text(x, 106, label, 27, white, "middle") +
						text(x, 148, sub[i], 21, green, "middle", 400)
					);
				})
				.join("") +
				(loop ? line("M1050 166V199H150V166l-8 10m8 -10l8 10", gold) : ""),
		);
	}
	strip(
		"history",
		["2020.03", "2026.02", "2026.08", "2026.12"],
		t(
			["Python", "Rust + Tauri", "Axum + Docker", "Independent Web fork"],
			["Python 起点", "Rust 桌面重写", "浏览器与容器", "独立 Web 仓库"],
		),
	);
	strip(
		"cycle",
		t(["Scout", "Prepare", "Play", "Review"], ["考察", "备战", "比赛", "复盘"]),
		t(
			[
				"Choose a signing",
				"Train the squad",
				"Adapt tactics",
				"Revisit the budget",
			],
			["寻找引援目标", "安排训练", "调整临场战术", "重新分配预算"],
		),
		true,
	);
	strip(
		"web",
		t(
			["Install once", "Open a browser", "Resume your career"],
			["部署一次", "打开浏览器", "继续执教"],
		),
		t(
			[
				"Self-host the service",
				"Use a trusted connection",
				"Load the server save",
			],
			["自托管游戏服务", "通过受信任的网络访问", "读取服务器存档"],
		),
	);
	strip(
		"stack",
		["React", "Axum", "ofm_app", "ofm_core"],
		t(
			[
				"Manager actions",
				"HTTP routes",
				"Session and saves",
				"World and match engine",
			],
			["经理操作", "HTTP 路由", "会话与存档", "世界与比赛引擎"],
		),
	);
	strip(
		"deploy",
		t(
			["Browsers", "Access control", "Container", "Local disk"],
			["浏览器", "访问控制", "容器", "本机磁盘"],
		),
		["Desktop / Laptop", "HTTPS + Auth", "ofm-web :8080", "/data · SQLite"],
	);
	strip(
		"model",
		t(
			["Club", "Contract", "Player", "Match"],
			["俱乐部", "合同", "球员", "比赛"],
		),
		t(
			[
				"Offers terms",
				"Sets wages and term",
				"Takes the field",
				"Records events",
			],
			["提出签约条件", "约定工资与期限", "代表球队出场", "记录场上事件"],
		),
	);
	art(
		"fork",
		300,
		text(48, 143, "Rust", 42) +
			text(48, 181, "+ React", 27, green) +
			line("M182 150H238V73H314 M238 150V227H314") +
			[
				t(
					["Desktop", "Tauri IPC", "Local files"],
					["桌面版", "Tauri 命令", "本机文件"],
				),
				t(
					["Web", "HTTP API", "Server storage"],
					["Web 版", "HTTP 接口", "服务器存储"],
				),
			]
				.map((row, j) =>
					row
						.map(
							(v, i) =>
								text(
									342 + i * 277,
									82 + j * 154,
									v,
									29,
									i ? white : j ? gold : green,
								) +
								(i < 2
									? text(543 + i * 277, 82 + j * 154, "→", 29, green)
									: ""),
						)
						.join(""),
				)
				.join(""),
	);
}
