// O Neon entrega a URL com "sslmode=require", que hoje já confere o certificado do
// servidor, mas vai deixar de conferir numa versão futura do pacote "pg".
// "verify-full" mantém a conferência e evita o aviso no terminal
export function conexaoSegura(url: string) {
  return url.replace(/([?&]sslmode=)(?:prefer|require|verify-ca)(?=&|$)/, "$1verify-full")
}
