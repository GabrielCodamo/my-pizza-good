// Liga um segundo servidor, só da equipe, em http://localhost:3001
// Roda junto com o "npm run dev" do cliente e usa o mesmo banco
import { createRequire } from "node:module"

process.env.AREA = "equipe"
const next = createRequire(import.meta.url).resolve("next/dist/bin/next")
process.argv = [process.argv[0], next, "dev", "-p", "3001"]
await import("next/dist/bin/next")
