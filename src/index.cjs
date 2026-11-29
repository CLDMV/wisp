/**
 *
 *	@Project: @cldmv/wisp
 *	@Filename: src/index.cjs
 *	@Date: 2025-10-30T15:06:33-07:00 (1761861993)
 *	@Author: Nate Corcoran <CLDMV>
 *	@Email: <Shinrai@users.noreply.github.com>
 *	-----
 *	@Last modified by: Nate Corcoran <CLDMV> (Shinrai@users.noreply.github.com)
 *	@Last modified time: 2026-11-28T09:53:26-08:00 (1795888406)
 *	-----
 *	@Copyright: Copyright (c) 2013-2026 Catalyzed Motivation Inc. All rights reserved.
 *
 */

/**
 * @fileoverview CJS entry point for @cldmv/wisp, providing version-agnostic JSON importing.
 * @module @cldmv/wisp
 * @public
 *
 * @description
 * Generic CLDMV CommonJS shim: it loads ./index.mjs through Node's synchronous require(esm) and
 * hands back the same exports as `import`. The ESM entry exports two distinct values (`wisp` and
 * `wispSync`; `default` is `wisp`), so require() returns the module object
 * `{ __esModule, default: wisp, wisp, wispSync }`, not a callable. It is not bundled: tsup copies it
 * verbatim to dist/index.cjs, where ./index.mjs is the ESM bundle; under the `wisp-dev` export
 * condition it is served from src/, where ./index.mjs is the source entry.
 *
 * @example
 * const { wisp, wispSync } = require('@cldmv/wisp');
 * const data = wispSync('./data.json');
 */

"use strict";

// Node.js versions without require(esm) would fail with a bare ERR_REQUIRE_ESM, so fail early with a
// message that says what to do instead. The floor is 22.13 rather than 22.12 because Node.js 22.12
// has require(esm) but prints an ExperimentalWarning on every use.
if (!process.features?.require_module) {
	const error = new Error(
		`@cldmv/wisp: require() needs Node.js ^20.19.0 or >=22.13.0 (this is ${process.version}). On older Node.js, load the package with import() instead.`
	);
	error.code = "ERR_REQUIRE_ESM";
	throw error;
}

// Same exports as `import`, in the usual CommonJS shape. When every export is one function or object
// (a default plus a named alias, or a single named export), require(x) is that value, so require(x)(...)
// works, and it carries .default and every exported name. Anything else is the module object
// ({ default, ...named }).
const esm = require("./index.mjs");
const keys = Object.keys(esm).filter((key) => key !== "__esModule");
const values = new Set(keys.map((key) => esm[key]));
let entry = esm;
if (values.size === 1) {
	const value = esm[keys[0]];
	if (value !== null && (typeof value === "function" || typeof value === "object")) {
		for (const key of new Set(["default", ...keys])) {
			if (!(key in value)) value[key] = value;
		}
		entry = value;
	}
}
module.exports = entry;
