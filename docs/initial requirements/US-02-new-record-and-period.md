## [US-02] Nova ficha preenchida e período

### Descrição
Criar uma ficha a partir dos padrões e informar o período da pulverização.

### User Story
Como preenchedor, quero abrir uma nova ficha já preenchida, para registrar a pulverização com poucos toques.

### Usuários relacionados
Preenchedor.

### Caminho do usuário
1. Toca em "Nova ficha".
2. Confere produtor, propriedade, produção e operador.
3. Informa as datas de início e de término, ativa ou desativa os campos "Unilateral - um lado acionado"/"Bilateral - dois lados acionados" e, se quiser, pragas/doenças/alvos.
4. Toca em "Avançar" para os produtos.

### Telas
T01, T03, T04.

### Critérios de aceite
* Cenário 1: Preenchimento pelos padrões
  * Dado que há padrões cadastrados
  * Quando crio uma nova ficha
  * Então os campos correspondentes já vêm preenchidos
* Cenário 2: Alterar só nesta ficha
  * Dado que a ficha veio preenchida
  * Quando troco a propriedade
  * Então o padrão do cadastro não muda
* Cenário 3: Período inválido
  * Dado que informei o início em 31/01/2026
  * Quando informo o término em 01/01/2026
  * Então o sistema recusa o término e explica o motivo
* Cenário 4: Sem cadastros
  * Dado que não há nenhum produtor cadastrado
  * Quando crio uma ficha
  * Então posso cadastrá-lo sem sair do preenchimento

### Regras de negócio
* Produtor, propriedade, produção, início e término são obrigatórios para finalizar.
* Operador e pragas/alvos são opcionais.
* O término pode ser igual ao início.
* Datas são exibidas em dd/mm/aaaa.

### Definition of Ready (DoR)
* [ ] US-01 concluída
* [ ] Esboço da T03 aprovado

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Documentação e Wiki atualizadas
