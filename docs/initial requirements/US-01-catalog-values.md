## [US-01] Cadastro de valores fixos

### Descrição
Manter os valores que se repetem entre fichas, para não digitá-los a cada registro.

### User Story
Como preenchedor, quero cadastrar valores fixos e escolher o padrão de cada um, para que novas fichas já venham preenchidas.

### Usuários relacionados
Preenchedor. Produtor e operador aparecem como dados cadastrados.

### Caminho do usuário
1. Na tela inicial, toca em "Cadastros".
2. Escolhe o tipo: produtor, propriedade, produção ou operador.
3. Adiciona ou edita o nome.
4. Marca o item como padrão e salva.

### Telas
T01, T02.

### Critérios de aceite
* Cenário 1: Cadastrar um valor
  * Dado que estou em Cadastros
  * Quando informo um nome e salvo
  * Então o valor aparece na lista do seu tipo
* Cenário 2: Trocar o padrão
  * Dado que já existe um produtor padrão
  * Quando marco outro produtor como padrão
  * Então só o novo fica marcado
* Cenário 3: Nome vazio ou repetido
  * Dado que estou cadastrando um valor
  * Quando salvo sem nome, ou com um nome já existente no mesmo tipo
  * Então o sistema não salva e explica o motivo
* Cenário 4: Excluir valor já usado
  * Dado que existe uma ficha com a propriedade "Estância Primavera"
  * Quando excluo essa propriedade do cadastro e confirmo
  * Então a ficha salva continua mostrando "Estância Primavera"

### Regras de negócio
* Há no máximo um padrão por tipo.
* A ficha guarda uma cópia do nome escolhido, não só a referência ao cadastro.
* A comparação de nomes repetidos ignora maiúsculas e espaços nas pontas.

### Definition of Ready (DoR)
* [ ] Tipos de cadastro confirmados
* [ ] Esboço da T02 aprovado
* [ ] Modelo de dados do cadastro definido

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Documentação e Wiki atualizadas
