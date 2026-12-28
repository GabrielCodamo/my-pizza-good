// O mesmo projeto roda como dois servidores: "npm run dev" é o site do cliente
// e "npm run dev:equipe" é a área da equipe. Cada um só aceita o seu tipo de conta
export const servidorDaEquipe = process.env.AREA === "equipe"
