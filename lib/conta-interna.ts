// Regras das contas da equipe e do admin. Usado na tela, no servidor e no comando do terminal

export const USUARIO_VALIDO = /^(?=.*[a-z])[a-z0-9._-]{4,30}$/

// undefined quando a senha serve
export function problemaNaSenha(senha: string, usuario: string) {
  if (senha.length < 10 || senha.length > 150) return "Use pelo menos 10 caracteres."
  if (!/\p{L}/u.test(senha) || !/\d/.test(senha)) return "Misture letras e números."
  if (senha.toLowerCase().includes(usuario)) return "A senha não pode ter o nome do usuário."
}
