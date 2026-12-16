// Tests for bin/lib/mcp.js — pure translator functions + registration IO.

import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import {
	mkdir,
	mkdtemp,
	readFile,
	rm,
	writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, test } from "node:test";
import {
	buildResolvedServers,
	defaultClients,
	isLocalServer,
	mergeServers,
	registerPluginMcp,
	removeServers,
	serversForClient,
} from "../bin/lib/mcp.js";

describe("buildResolvedServers (pure)", () => {
	test("substitutes ${CLAUDE_PLUGIN_ROOT} in args", () => {
		const input = {
			sa: {
				command: "npm",
				args: ["run", "--prefix", "${CLAUDE_PLUGIN_ROOT}", "start"],
			},
		};
		const out = buildResolvedServers(input, "/abs/plugin");
		assert.deepEqual(out.sa.args, ["run", "--prefix", "/abs/plugin", "start"]);
	});

	test("substitutes within nested env objects", () => {
		const input = {
			sa: {
				command: "node",
				args: ["${CLAUDE_PLUGIN_ROOT}/bin/server.js"],
				env: { CONFIG_DIR: "${CLAUDE_PLUGIN_ROOT}/config" },
			},
		};
		const out = buildResolvedServers(input, "/abs/plugin");
		assert.equal(out.sa.args[0], "/abs/plugin/bin/server.js");
		assert.equal(out.sa.env.CONFIG_DIR, "/abs/plugin/config");
	});

	test("leaves non-template values untouched", () => {
		const input = {
			sa: { command: "node", args: ["/already/absolute"] },
		};
		const out = buildResolvedServers(input, "/abs/plugin");
		assert.equal(out.sa.args[0], "/already/absolute");
	});

	test("handles empty input", () => {
		assert.deepEqual(buildResolvedServers({}, "/abs"), {});
		assert.deepEqual(buildResolvedServers(undefined, "/abs"), {});
	});
});

describe("mergeServers (pure, idempotent)", () => {
	test("adds new server to empty config", () => {
		const { config, changed } = mergeServers({}, {
			sa: { command: "npm", args: ["start"] },
		});
		assert.equal(changed, true);
		assert.deepEqual(config.mcpServers.sa, { command: "npm", args: ["start"] });
	});

	test("preserves unrelated existing servers", () => {
		const existing = {
			mcpServers: {
				other: { command: "other-cmd", args: [] },
			},
		};
		const { config, changed } = mergeServers(existing, {
			sa: { command: "npm", args: ["start"] },
		});
		assert.equal(changed, true);
		assert.equal(config.mcpServers.other.command, "other-cmd");
		assert.equal(config.mcpServers.sa.command, "npm");
	});

	test("second identical merge is a no-op", () => {
		const existing = {
			mcpServers: { sa: { command: "npm", args: ["start"] } },
		};
		const { changed } = mergeServers(existing, {
			sa: { command: "npm", args: ["start"] },
		});
		assert.equal(changed, false);
	});

	test("changing args triggers update (when owned)", () => {
		const existing = {
			mcpServers: { sa: { command: "npm", args: ["start"] } },
		};
		const { config, changed } = mergeServers(
			existing,
			{ sa: { command: "npm", args: ["start", "--new-flag"] } },
			new Set(["sa"]),
		);
		assert.equal(changed, true);
		assert.deepEqual(config.mcpServers.sa.args, ["start", "--new-flag"]);
	});

	test("skips overwriting an existing entry the installer doesn't own", () => {
		// User added `sa` themselves with a different command — we must not
		// clobber it. Empty ownedNames = no claim of ownership.
		const existing = {
			mcpServers: { sa: { command: "their-custom", args: [] } },
		};
		const { config, changed, skipped, written } = mergeServers(
			existing,
			{ sa: { command: "npm", args: ["start"] } },
			new Set(),
		);
		assert.equal(changed, false);
		assert.deepEqual(skipped, ["sa"]);
		assert.deepEqual(written, []);
		assert.equal(config.mcpServers.sa.command, "their-custom");
	});

	test("identical existing value is a no-op even without ownership", () => {
		// If the user happens to have set the exact same entry we'd write,
		// adopt it silently — no skipped warning needed.
		const same = { command: "npm", args: ["start"] };
		const { changed, skipped, written } = mergeServers(
			{ mcpServers: { sa: same } },
			{ sa: same },
			new Set(),
		);
		assert.equal(changed, false);
		assert.deepEqual(skipped, []);
		assert.deepEqual(written, ["sa"]);
	});

	test("partial conflict: some owned, some user-set", () => {
		const existing = {
			mcpServers: {
				owned: { command: "old", args: [] },
				user: { command: "their-thing", args: [] },
			},
		};
		const { config, changed, skipped, written } = mergeServers(
			existing,
			{
				owned: { command: "new", args: [] },
				user: { command: "from-plugin", args: [] },
			},
			new Set(["owned"]),
		);
		assert.equal(changed, true);
		assert.deepEqual(skipped, ["user"]);
		assert.deepEqual(written, ["owned"]);
		assert.equal(config.mcpServers.owned.command, "new");
		assert.equal(config.mcpServers.user.command, "their-thing");
	});
});

describe("ownedNamesForClient", () => {
	test("unions writtenTo across all plugins for a given client", async () => {
		// import lazily to avoid circular-import warnings
		const { ownedNamesForClient } = await import("../bin/lib/mcp.js");
		const mcpRegistrations = {
			"mp/plugin-a": {
				writtenTo: { "Claude Desktop": ["sa"], Cursor: ["sa"] },
			},
			"mp/plugin-b": {
				writtenTo: { "Claude Desktop": ["productive"] },
			},
			"mp/legacy-no-writtenTo": {
				serverNames: ["legacy"], // old manifest, no writtenTo
			},
		};
		const cd = ownedNamesForClient(mcpRegistrations, "Claude Desktop");
		const cur = ownedNamesForClient(mcpRegistrations, "Cursor");
		assert.deepEqual([...cd].sort(), ["productive", "sa"]);
		assert.deepEqual([...cur].sort(), ["sa"]);
	});
});

describe("removeServers (pure)", () => {
	test("removes named servers, leaves others", () => {
		const existing = {
			mcpServers: {
				sa: { command: "npm", args: ["start"] },
				other: { command: "x", args: [] },
			},
		};
		const { config, changed } = removeServers(existing, ["sa"]);
		assert.equal(changed, true);
		assert.equal(config.mcpServers.sa, undefined);
		assert.equal(config.mcpServers.other.command, "x");
	});

	test("no-op when server is not present", () => {
		const existing = { mcpServers: { other: { command: "x", args: [] } } };
		const { changed } = removeServers(existing, ["sa"]);
		assert.equal(changed, false);
	});
});

const LOCAL = { command: "npm", args: ["start"] };
const REMOTE = { type: "http", url: "https://mcp.example.com/mcp" };

describe("local-only clients (pure)", () => {
	test("isLocalServer: a command makes a server local", () => {
		assert.equal(isLocalServer(LOCAL), true);
		assert.equal(isLocalServer(REMOTE), false);
		assert.equal(isLocalServer({ url: "https://x" }), false);
		assert.equal(isLocalServer({ command: "" }), false);
		assert.equal(isLocalServer(undefined), false);
	});

	test("serversForClient drops remote servers for a localOnly client", () => {
		const { supported, unsupported } = serversForClient(
			{ sa: LOCAL, productive: REMOTE },
			{ name: "Desktop", localOnly: true },
		);
		assert.deepEqual(Object.keys(supported), ["sa"]);
		assert.deepEqual(unsupported, ["productive"]);
	});

	test("serversForClient keeps every server for other clients", () => {
		const { supported, unsupported } = serversForClient(
			{ sa: LOCAL, productive: REMOTE },
			{ name: "Cursor" },
		);
		assert.deepEqual(Object.keys(supported), ["sa", "productive"]);
		assert.deepEqual(unsupported, []);
	});

	test("Claude Desktop is the only localOnly default client", () => {
		const local = defaultClients({}, "darwin")
			.filter((c) => c.localOnly)
			.map((c) => c.name);
		assert.deepEqual(local, ["Claude Desktop"]);
	});
});

describe("registerPluginMcp (IO)", () => {
	let workDir;

	beforeEach(async () => {
		workDir = await mkdtemp(join(tmpdir(), "infinum-mcp-test-"));
	});
	afterEach(async () => {
		await rm(workDir, { recursive: true, force: true });
	});

	async function setupFakePlugin({ mcpServers } = {}) {
		// Lay out a fake plugin under ~/.claude/plugins/marketplaces/<m>/plugins/<p>
		// by overriding HOME for this test process. plugin-path.js resolves
		// against os.homedir(), so we set HOME to workDir and mirror the layout.
		const pluginsBase = join(workDir, ".claude", "plugins");
		const marketplaceDir = join(pluginsBase, "marketplaces", "test-marketplace");
		const pluginDir = join(marketplaceDir, "plugins", "test-plugin");
		await mkdir(join(pluginDir, ".claude-plugin"), { recursive: true });

		await writeFile(
			join(pluginDir, ".claude-plugin", "plugin.json"),
			JSON.stringify({
				name: "test-plugin",
				version: "1.0.0",
				description: "test",
			}),
		);
		// .mcp.json presence is the implicit opt-in signal — plugins without it
		// are treated as non-MCP plugins and skipped by registerPluginMcp.
		if (mcpServers) {
			await writeFile(
				join(pluginDir, ".mcp.json"),
				JSON.stringify({ mcpServers }),
			);
		}
		return pluginDir;
	}

	test("registers servers into a scratch client config", async () => {
		const origHome = process.env.HOME;
		process.env.HOME = workDir;
		try {
			await setupFakePlugin({
				mcpServers: {
					demo: {
						command: "npm",
						args: ["run", "--prefix", "${CLAUDE_PLUGIN_ROOT}", "start"],
					},
				},
			});

			const scratchClientPath = join(workDir, "client-config.json");
			await writeFile(scratchClientPath, JSON.stringify({}));

			const result = await registerPluginMcp({
				marketplaceName: "test-marketplace",
				pluginName: "test-plugin",
				clients: [{ name: "Scratch", configPath: scratchClientPath }],
			});

			assert.equal(result.ok, true);
			assert.deepEqual(result.serverNames, ["demo"]);
			assert.equal(result.results[0].status, "registered");

			const written = JSON.parse(await readFile(scratchClientPath, "utf8"));
			assert.equal(written.mcpServers.demo.command, "npm");
			// Template variable must be substituted with the absolute plugin path.
			const args = written.mcpServers.demo.args;
			assert.equal(args.includes("${CLAUDE_PLUGIN_ROOT}"), false);
			assert.ok(args.some((a) => a.endsWith("/plugins/test-plugin")));
		} finally {
			process.env.HOME = origHome;
		}
	});

	test("second call is up-to-date (idempotency)", async () => {
		const origHome = process.env.HOME;
		process.env.HOME = workDir;
		try {
			await setupFakePlugin({
				mcpServers: {
					demo: {
						command: "node",
						args: ["${CLAUDE_PLUGIN_ROOT}/server.js"],
					},
				},
			});

			const scratchClientPath = join(workDir, "client-config.json");
			await writeFile(scratchClientPath, JSON.stringify({}));
			const opts = {
				marketplaceName: "test-marketplace",
				pluginName: "test-plugin",
				clients: [{ name: "Scratch", configPath: scratchClientPath }],
			};

			const first = await registerPluginMcp(opts);
			assert.equal(first.results[0].status, "registered");

			const second = await registerPluginMcp(opts);
			assert.equal(second.results[0].status, "up-to-date");
		} finally {
			process.env.HOME = origHome;
		}
	});

	test("skips clients whose config file is absent", async () => {
		const origHome = process.env.HOME;
		process.env.HOME = workDir;
		try {
			await setupFakePlugin({
				mcpServers: { demo: { command: "node", args: [] } },
			});

			const result = await registerPluginMcp({
				marketplaceName: "test-marketplace",
				pluginName: "test-plugin",
				clients: [{ name: "Missing", configPath: join(workDir, "nope.json") }],
			});

			assert.equal(result.ok, true);
			assert.equal(result.results[0].status, "client-absent");
		} finally {
			process.env.HOME = origHome;
		}
	});

	test("returns ok:false when plugin ships no .mcp.json", async () => {
		const origHome = process.env.HOME;
		process.env.HOME = workDir;
		try {
			// Plugin exists on disk (plugin.json present) but no .mcp.json —
			// the implicit opt-in signal is absent.
			await setupFakePlugin();

			const result = await registerPluginMcp({
				marketplaceName: "test-marketplace",
				pluginName: "test-plugin",
				clients: [],
			});
			assert.equal(result.ok, false);
			assert.match(result.reason, /no \.mcp\.json/);
		} finally {
			process.env.HOME = origHome;
		}
	});

	test("preserves a user-set entry with the same name", async () => {
		// User has `demo` already in their client config (set themselves);
		// installer's manifest has no record of writing it. We must leave
		// the existing entry alone and report skipped-conflict.
		const origHome = process.env.HOME;
		process.env.HOME = workDir;
		try {
			await setupFakePlugin({
				mcpServers: {
					demo: { command: "node", args: ["plugin-version.js"] },
				},
			});
			const scratchClientPath = join(workDir, "client-config.json");
			await writeFile(
				scratchClientPath,
				JSON.stringify({
					mcpServers: {
						demo: { command: "user-tool", args: ["--user-flag"] },
					},
				}),
			);

			const result = await registerPluginMcp({
				marketplaceName: "test-marketplace",
				pluginName: "test-plugin",
				clients: [{ name: "Scratch", configPath: scratchClientPath }],
				mcpRegistrations: {}, // we don't own anything
			});
			assert.equal(result.ok, true);
			assert.equal(result.results[0].status, "skipped-conflict");
			assert.deepEqual(result.results[0].skipped, ["demo"]);
			assert.deepEqual(result.writtenTo, { Scratch: [] });

			// User's entry untouched on disk.
			const written = JSON.parse(await readFile(scratchClientPath, "utf8"));
			assert.equal(written.mcpServers.demo.command, "user-tool");
			assert.deepEqual(written.mcpServers.demo.args, ["--user-flag"]);
		} finally {
			process.env.HOME = origHome;
		}
	});

	test("updates an existing entry the installer owns from a prior run", async () => {
		const origHome = process.env.HOME;
		process.env.HOME = workDir;
		try {
			await setupFakePlugin({
				mcpServers: {
					demo: { command: "node", args: ["v2.js"] },
				},
			});
			const scratchClientPath = join(workDir, "client-config.json");
			await writeFile(
				scratchClientPath,
				JSON.stringify({
					mcpServers: {
						demo: { command: "node", args: ["v1.js"] },
					},
				}),
			);

			const result = await registerPluginMcp({
				marketplaceName: "test-marketplace",
				pluginName: "test-plugin",
				clients: [{ name: "Scratch", configPath: scratchClientPath }],
				mcpRegistrations: {
					"test-marketplace/test-plugin": {
						serverNames: ["demo"],
						writtenTo: { Scratch: ["demo"] },
					},
				},
			});
			assert.equal(result.ok, true);
			assert.equal(result.results[0].status, "registered");
			assert.deepEqual(result.results[0].skipped, []);
			assert.deepEqual(result.writtenTo.Scratch, ["demo"]);

			const written = JSON.parse(await readFile(scratchClientPath, "utf8"));
			assert.deepEqual(written.mcpServers.demo.args, ["v2.js"]);
		} finally {
			process.env.HOME = origHome;
		}
	});

	test("returns ok:false when plugin is missing on disk", async () => {
		const origHome = process.env.HOME;
		process.env.HOME = workDir;
		try {
			const result = await registerPluginMcp({
				marketplaceName: "nope-marketplace",
				pluginName: "nope-plugin",
				clients: [],
			});
			assert.equal(result.ok, false);
			assert.match(result.reason, /not found/);
		} finally {
			process.env.HOME = origHome;
		}
	});

	describe("local-only client", () => {
		const opts = (configPath, mcpRegistrations = {}) => ({
			marketplaceName: "test-marketplace",
			pluginName: "test-plugin",
			clients: [{ name: "Desktop", configPath, localOnly: true }],
			mcpRegistrations,
		});

		test("writes only local servers and reports the remote ones", async () => {
			const origHome = process.env.HOME;
			process.env.HOME = workDir;
			try {
				await setupFakePlugin({ mcpServers: { sa: LOCAL, productive: REMOTE } });
				const configPath = join(workDir, "client-config.json");
				await writeFile(configPath, JSON.stringify({ preferences: { a: 1 } }));

				const result = await registerPluginMcp(opts(configPath));
				assert.equal(result.results[0].status, "registered");
				assert.deepEqual(result.results[0].unsupported, ["productive"]);
				assert.deepEqual(result.writtenTo.Desktop, ["sa"]);

				const written = JSON.parse(await readFile(configPath, "utf8"));
				assert.deepEqual(Object.keys(written.mcpServers), ["sa"]);
				assert.deepEqual(written.preferences, { a: 1 });
			} finally {
				process.env.HOME = origHome;
			}
		});

		test("removes a remote entry an earlier run wrote", async () => {
			const origHome = process.env.HOME;
			process.env.HOME = workDir;
			try {
				await setupFakePlugin({ mcpServers: { sa: LOCAL, productive: REMOTE } });
				const configPath = join(workDir, "client-config.json");
				await writeFile(
					configPath,
					JSON.stringify({ mcpServers: { sa: LOCAL, productive: REMOTE } }),
				);

				const result = await registerPluginMcp(
					opts(configPath, {
						"test-marketplace/test-plugin": {
							serverNames: ["sa", "productive"],
							writtenTo: { Desktop: ["sa", "productive"] },
						},
					}),
				);
				// `sa` was already current, so the merge is up to date; the
				// removal is reported separately.
				assert.equal(result.results[0].status, "up-to-date");
				assert.deepEqual(result.results[0].removed, ["productive"]);
				assert.deepEqual(result.writtenTo.Desktop, ["sa"]);

				const written = JSON.parse(await readFile(configPath, "utf8"));
				assert.deepEqual(Object.keys(written.mcpServers), ["sa"]);

				const again = await registerPluginMcp(
					opts(configPath, {
						"test-marketplace/test-plugin": {
							serverNames: ["sa", "productive"],
							writtenTo: result.writtenTo,
						},
					}),
				);
				assert.equal(again.results[0].status, "up-to-date");
			} finally {
				process.env.HOME = origHome;
			}
		});

		test("keeps a same-named entry the installer doesn't own", async () => {
			const origHome = process.env.HOME;
			process.env.HOME = workDir;
			try {
				await setupFakePlugin({ mcpServers: { productive: REMOTE } });
				const configPath = join(workDir, "client-config.json");
				const userEntry = { command: "npx", args: ["mcp-remote", REMOTE.url] };
				await writeFile(
					configPath,
					JSON.stringify({ mcpServers: { productive: userEntry } }),
				);
				const before = await readFile(configPath, "utf8");

				const result = await registerPluginMcp(opts(configPath));
				assert.equal(result.results[0].status, "unsupported");
				assert.deepEqual(result.results[0].removed, []);
				assert.deepEqual(result.writtenTo.Desktop, []);
				assert.equal(await readFile(configPath, "utf8"), before);
			} finally {
				process.env.HOME = origHome;
			}
		});

		test("keeps an owned entry the user rewrote into a local bridge", async () => {
			const origHome = process.env.HOME;
			process.env.HOME = workDir;
			try {
				await setupFakePlugin({ mcpServers: { sa: LOCAL, productive: REMOTE } });
				const configPath = join(workDir, "client-config.json");
				const bridge = { command: "npx", args: ["mcp-remote", REMOTE.url] };
				await writeFile(
					configPath,
					JSON.stringify({ mcpServers: { sa: LOCAL, productive: bridge } }),
				);

				const result = await registerPluginMcp(
					opts(configPath, {
						"test-marketplace/test-plugin": {
							serverNames: ["sa", "productive"],
							writtenTo: { Desktop: ["sa", "productive"] },
						},
					}),
				);
				assert.deepEqual(result.results[0].removed, []);
				// No longer claimed, so later runs treat it as the user's.
				assert.deepEqual(result.writtenTo.Desktop, ["sa"]);

				const written = JSON.parse(await readFile(configPath, "utf8"));
				assert.deepEqual(written.mcpServers.productive, bridge);
			} finally {
				process.env.HOME = origHome;
			}
		});

		test("keeps a same-named entry another plugin wrote", async () => {
			const origHome = process.env.HOME;
			process.env.HOME = workDir;
			try {
				await setupFakePlugin({ mcpServers: { search: REMOTE } });
				const configPath = join(workDir, "client-config.json");
				// A remote value, so only the ownership check keeps it.
				const otherEntry = { type: "http", url: "https://other.example.com/mcp" };
				await writeFile(
					configPath,
					JSON.stringify({ mcpServers: { search: otherEntry } }),
				);
				const before = await readFile(configPath, "utf8");

				const result = await registerPluginMcp(
					opts(configPath, {
						"test-marketplace/other-plugin": {
							serverNames: ["search"],
							writtenTo: { Desktop: ["search"] },
						},
					}),
				);
				assert.deepEqual(result.results[0].removed, []);
				assert.equal(await readFile(configPath, "utf8"), before);
			} finally {
				process.env.HOME = origHome;
			}
		});

		test("removal alone does not hide a skipped conflict", async () => {
			const origHome = process.env.HOME;
			process.env.HOME = workDir;
			try {
				await setupFakePlugin({ mcpServers: { sa: LOCAL, productive: REMOTE } });
				const configPath = join(workDir, "client-config.json");
				const userSa = { command: "node", args: ["my-own-sa.js"] };
				await writeFile(
					configPath,
					JSON.stringify({ mcpServers: { sa: userSa, productive: REMOTE } }),
				);

				const result = await registerPluginMcp(
					opts(configPath, {
						"test-marketplace/test-plugin": {
							serverNames: ["sa", "productive"],
							writtenTo: { Desktop: ["productive"] },
						},
					}),
				);
				assert.equal(result.results[0].status, "skipped-conflict");
				assert.deepEqual(result.results[0].skipped, ["sa"]);
				assert.deepEqual(result.results[0].removed, ["productive"]);

				const written = JSON.parse(await readFile(configPath, "utf8"));
				assert.deepEqual(written.mcpServers, { sa: userSa });
			} finally {
				process.env.HOME = origHome;
			}
		});

		test("other clients still get remote servers", async () => {
			const origHome = process.env.HOME;
			process.env.HOME = workDir;
			try {
				await setupFakePlugin({ mcpServers: { sa: LOCAL, productive: REMOTE } });
				const configPath = join(workDir, "client-config.json");
				await writeFile(configPath, JSON.stringify({}));

				const result = await registerPluginMcp({
					marketplaceName: "test-marketplace",
					pluginName: "test-plugin",
					clients: [{ name: "Cursor", configPath }],
				});
				assert.deepEqual(result.results[0].unsupported, []);
				const written = JSON.parse(await readFile(configPath, "utf8"));
				assert.deepEqual(Object.keys(written.mcpServers), ["sa", "productive"]);
			} finally {
				process.env.HOME = origHome;
			}
		});
	});
});
