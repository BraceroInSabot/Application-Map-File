## [US-03] Produtos aplicados

### Descrição
Registrar cada produto pulverizado, com os cinco campos obrigatórios.

### User Story
Como preenchedor, quero adicionar os produtos aplicados, para manter o registro do que foi pulverizado.

### Usuários relacionados
Preenchedor e operador (informa o que aplicou).

### Caminho do usuário
1. Na lista de produtos, toca em "Adicionar produto".
2. Informa nome comercial, princípio ativo, dosagem e unidade, data e nº de bombas.
3. Salva e volta à lista.
4. Repete, edita ou remove conforme necessário.

### Telas
T04, T05.

### Critérios de aceite
* Cenário 1: Adicionar produto
  * Dado que preenchi os cinco campos
  * Quando salvo
  * Então o produto aparece na lista da ficha
* Cenário 2: Limite de produtos
  * Dado que a ficha tem 10 produtos
  * Quando tento adicionar outro
  * Então o sistema informa o limite e não adiciona
* Cenário 3: Sugestão
  * Dado que já registrei um produto antes
  * Quando começo a digitar o nome dele
  * Então o sistema sugere o nome e o princípio ativo, deixando a dosagem vazia
* Cenário 4: Valor inválido
  * Dado que estou informando um produto
  * Quando coloco dosagem ou nº de bombas igual ou menor que zero
  * Então o sistema recusa o valor

### Regras de negócio
* Cada ficha tem de 1 a 10 produtos.
* A data de aplicação deve estar entre o início e o término da ficha, incluídos os dois dias.
* A dosagem é sempre digitada pelo usuário. O app não calcula nem recomenda dosagem.
* Nº de bombas aceita decimais, para bombas parciais.

### Definition of Ready (DoR)
* [ ] Unidades e base da dosagem confirmadas
* [ ] Esboços da T04 e da T05 aprovados

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Documentação e Wiki atualizadas
