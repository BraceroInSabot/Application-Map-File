## [US-06] Assinaturas

### Descrição
Coletar, se desejado, a assinatura na tela do aparelho.

### User Story
Como responsável pela aplicação ou responsável técnico, quero assinar na tela, para registrar minha conferência.

### Usuários relacionados
Operador, responsável técnico e preenchedor.

### Caminho do usuário
1. Na revisão, o preenchedor escolhe qual assinatura coletar.
2. A pessoa desenha a assinatura.
3. Confirma, limpa ou cancela.

### Telas
T06, T07.

### Critérios de aceite
* Cenário 1: Assinar
  * Dado que estou na tela de assinatura
  * Quando desenho e confirmo
  * Então a assinatura aparece na revisão e no PDF
* Cenário 2: Sem assinatura
  * Dado que a ficha está completa e sem assinaturas
  * Quando finalizo
  * Então o sistema finaliza e o PDF mostra as linhas em branco
* Cenário 3: Alterar ficha assinada
  * Dado que a ficha tem assinatura
  * Quando edito os dados e confirmo
  * Então as assinaturas são removidas

### Regras de negócio
* Há duas assinaturas independentes e opcionais: aplicação e responsável técnico.
* O desenho na tela é um registro simples, não uma assinatura digital certificada.

### Definition of Ready (DoR)
* [ ] Premissa 1 confirmada
* [ ] Esboço da T07 aprovado

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Documentação e Wiki atualizadas
