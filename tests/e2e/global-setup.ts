import { execSync } from "child_process";
import path from "path";

export default async function globalSetup() {
  const e2eDbUrl = `file:${path.resolve(process.cwd(), "prisma/e2e.db").replace(/\\/g, "/")}`;
  const npxBin = process.platform === "win32" ? "npx.cmd" : "npx";
  execSync(`${npxBin} prisma db push --force-reset --skip-generate`, {
    env: { ...process.env, DATABASE_URL: e2eDbUrl },
    stdio: "inherit",
  });
}
