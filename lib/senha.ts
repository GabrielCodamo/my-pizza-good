import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto"

const TAMANHO = 64
const OPCOES: ScryptOptions = { N: 2 ** 16, r: 8, p: 2, maxmem: 128 * 1024 * 1024 }

function derivar(senha: string, sal: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(senha.normalize("NFKC"), sal, TAMANHO, OPCOES, (erro, chave) => (erro ? reject(erro) : resolve(chave)))
  })
}

export async function gerarHash(senha: string) {
  const sal = randomBytes(16)
  return `${sal.toString("hex")}:${(await derivar(senha, sal)).toString("hex")}`
}

// Sem hash (e-mail não cadastrado) faz a mesma conta, para o tempo de resposta
// não revelar quais e-mails existem
export async function conferirSenha(senha: string, hash?: string) {
  const [sal, chave] = (hash ?? "").split(":")
  const calculada = await derivar(senha, sal ? Buffer.from(sal, "hex") : randomBytes(16))
  return Boolean(chave) && timingSafeEqual(calculada, Buffer.from(chave, "hex"))
}
