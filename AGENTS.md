# Instrucoes para agentes

- Leia `README.md` antes de alterar o projeto.
- No inicio, confira `git status` e preserve todo trabalho local existente. Nao descarte, sobrescreva ou reformate mudancas fora do escopo solicitado.
- Nunca leia, imprima, copie ou registre valores de `.env.local` ou outros arquivos de ambiente. Use somente os nomes de variaveis documentados em `.env.example`.
- Mantenha segredos e configuracao local fora do Git. Nao adicione `.env.local`, chaves privadas ou credenciais a commits.
- Nao execute comandos destrutivos como `reset --hard`, `clean`, ou remocoes em massa.
- Solicite autorizacao explicita antes de instalar ou remover dependencias, editar arquivos, criar commits ou enviar alteracoes ao remoto. Siga o escopo aprovado pelo usuario.
- Para mudancas de dependencia, mantenha `package.json` e `package-lock.json` consistentes e explique o motivo.
- Prefira instrucoes reproduziveis em Windows e mantenha a documentacao em portugues.
