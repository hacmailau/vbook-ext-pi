const { spawnSync } = require("node:child_process");
const path = require("node:path");

const python = process.platform === "win32" ? "python" : "python3";
const checker = path.join(__dirname, "check_repo.py");
const result = spawnSync(python, [checker], { stdio: "inherit" });

if (result.error) {
    console.error(`Could not run ${python}: ${result.error.message}`);
}
process.exitCode = result.status ?? 1;
