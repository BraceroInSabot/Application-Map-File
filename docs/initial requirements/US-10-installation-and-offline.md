## [US-10] Instalação e uso offline

### Descrição
Instalar o app no celular e usá-lo sem sinal no campo.

### User Story
Como preenchedor, quero usar o app sem internet, para registrar a pulverização na propriedade.

### Usuários relacionados
Preenchedor.

### Caminho do usuário
1. Abre o endereço do app com internet.
2. Instala na tela inicial do celular.
3. Abre pelo ícone, mesmo sem internet.

### Telas
T01.

### Critérios de aceite
* Cenário 1: Instalar
  * Dado que instalei o app
  * Quando eu aceito instalar
  * Então o ícone aparece na tela inicial
* Cenário 2: Sem internet
  * Dado que já instalei o app
  * Quando o uso em modo avião
  * Então cadastro, ficha, histórico e PDF funcionam
* Cenário 3: Atualização
  * Dado que há uma versão nova
  * Quando instalo o app novamente
  * Então os dados salvos são mantidos

### Regras de negócio
* O app pede armazenamento persistente ao navegador.

### Definition of Ready (DoR)
* [x] Nome e ícone do app definidos (Ficheiro do Produtor)

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Instalação e modo avião testados em Android e iOS
* [ ] Documentação e Wiki atualizadas
