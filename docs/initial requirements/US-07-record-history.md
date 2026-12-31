## [US-07] Histórico de fichas

### Descrição
Localizar e reaproveitar fichas salvas.

### User Story
Como preenchedor, quero consultar fichas anteriores, para corrigir, repetir ou reenviar registros.

### Usuários relacionados
Preenchedor. Produtor e responsável técnico pedem as fichas.

### Caminho do usuário
1. Abre a tela inicial.
2. Busca por produtor, propriedade ou data.
3. Abre a ficha.
4. Escolhe editar, duplicar, excluir ou gerar PDF.

### Telas
T01, T06, T08.

### Critérios de aceite
* Cenário 1: Buscar
  * Dado que há fichas de várias propriedades
  * Quando busco por uma propriedade
  * Então vejo só as fichas dela
* Cenário 2: Buscar por data
  * Dado que há fichas salvas
  * Quando informo uma data
  * Então vejo as fichas cujo período contém essa data
* Cenário 3: Duplicar
  * Dado que abri uma ficha
  * Quando toco em "Duplicar"
  * Então surge um rascunho sem período, datas de aplicação e assinaturas
* Cenário 4: Excluir
  * Dado que abri uma ficha
  * Quando toco em "Excluir" e confirmo
  * Então ela sai do histórico

### Regras de negócio
* A lista mostra primeiro as fichas com período mais recente. Rascunhos sem data ficam no topo.
* A exclusão é definitiva e exige confirmação.
* Mudanças nos cadastros não alteram fichas salvas.

### Definition of Ready (DoR)
* [ ] US-05 concluída
* [ ] Premissa 2 confirmada

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Documentação e Wiki atualizadas
