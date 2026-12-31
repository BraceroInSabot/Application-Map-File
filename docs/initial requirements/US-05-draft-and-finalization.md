## [US-05] Rascunho e finalização

### Descrição
Salvar o preenchimento automaticamente e finalizar só fichas completas.

### User Story
Como preenchedor, quero que a ficha em andamento seja salva sozinha, para não perder dados no campo.

### Usuários relacionados
Preenchedor.

### Caminho do usuário
1. Preenche a ficha, podendo sair a qualquer momento.
2. Reabre o rascunho pela tela inicial.
3. Na revisão, corrige as pendências.
4. Toca em "Finalizar".

### Telas
T01, T03, T04, T06.

### Critérios de aceite
* Cenário 1: Retomar rascunho
  * Dado que fechei o app no meio do preenchimento
  * Quando o abro novamente
  * Então o rascunho está no histórico com os dados digitados
* Cenário 2: Pendências
  * Dado que falta a data de término
  * Quando tento finalizar
  * Então o sistema lista a pendência e leva ao campo
* Cenário 3: Data fora do período
  * Dado que um produto tem data fora do período
  * Quando abro a revisão
  * Então vejo um aviso e ainda posso finalizar

### Regras de negócio
* Situações da ficha: Rascunho e Finalizada.
* Só finaliza com os obrigatórios preenchidos e pelo menos um produto.
* Assinatura não é exigida para finalizar.

### Definition of Ready (DoR)
* [ ] US-02 e US-03 concluídas
* [ ] Premissas 1 e 5 confirmadas

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Documentação e Wiki atualizadas
