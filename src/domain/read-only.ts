/**
 * Modo somente leitura: usado na instância pública, que não tem login.
 * Com `NEXT_PUBLIC_READ_ONLY=true` as rotas de escrita da API respondem 403
 * (ver `src/proxy.ts`) e a interface esconde Gerenciar, favoritos, status de
 * domínio e notas. Em desenvolvimento local a variável fica ausente e tudo
 * continua editável.
 */
export const IS_READ_ONLY = process.env.NEXT_PUBLIC_READ_ONLY === "true";
