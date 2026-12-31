## [US-09] Cópia de segurança

### Descrição
Exportar e restaurar cadastros e fichas em um arquivo.

### User Story
Como preenchedor, quero fazer backup dos dados, para não perdê-los se trocar ou perder o celular.

### Usuários relacionados
Preenchedor.

### Caminho do usuário
1. Abre "Cópia de segurança".
2. Exporta e guarda o arquivo fora do aparelho.
3. No novo aparelho, escolhe "Importar" e seleciona o arquivo.
4. Confirma a substituição.

### Telas
T01, T09.

### Critérios de aceite
* Cenário 1: Exportar
  * Dado que há dados salvos
  * Quando exporto
  * Então recebo um arquivo com cadastros, fichas e assinaturas
* Cenário 2: Restaurar
  * Dado que tenho um arquivo válido
  * Quando o importo e confirmo
  * Então os dados ficam iguais aos do arquivo
* Cenário 3: Arquivo inválido
  * Dado que escolhi um arquivo corrompido ou de outro formato
  * Quando tento importar
  * Então o sistema recusa e mantém os dados atuais

### Regras de negócio
* O arquivo é JSON e informa a versão do formato.
* A importação é completa ou não acontece.
* O app lembra o usuário de fazer backup após 30 dias sem exportar (prazo proposto).

### Definition of Ready (DoR)
* [ ] Premissa 3 confirmada
* [ ] Formato do arquivo definido

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Documentação e Wiki atualizadas
