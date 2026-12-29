// O mesmo projeto roda como três servidores: "npm run dev" é o site do cliente,
// "npm run dev:equipe" é a área da equipe e "npm run dev:admin" é a administração.
// Cada um só aceita o seu tipo de conta
const areas = {
  cliente: { acesso: "CLIENTE", cookie: "sessao", pasta: ".next", inicio: "/", entrar: "/login" },
  equipe: { acesso: "EQUIPE", cookie: "sessao_equipe", pasta: ".next-equipe", inicio: "/painel", entrar: "/painel/entrar" },
  admin: { acesso: "ADMIN", cookie: "sessao_admin", pasta: ".next-admin", inicio: "/admin", entrar: "/admin/entrar" },
} as const

export type Area = keyof typeof areas

export const areaAtual: Area = process.env.AREA === "equipe" || process.env.AREA === "admin" ? process.env.AREA : "cliente"
export const dadosDaArea = areas[areaAtual]
