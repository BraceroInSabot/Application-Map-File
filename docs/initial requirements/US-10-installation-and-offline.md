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
  * Dado que abri o app em um navegador compatível
  * Quando sigo a instalação
  * Então o ícone aparece na tela inicial
* Cenário 2: Sem internet
  * Dado que já abri o app uma vez
  * Quando o uso em modo avião
  * Então cadastro, ficha, histórico e PDF funcionam
* Cenário 3: Atualização
  * Dado que há uma versão nova
  * Quando atualizo o app
  * Então os dados salvos são mantidos

### Regras de negócio
* A publicação usa HTTPS.
* O app pede armazenamento persistente ao navegador.
* No iPhone, o app orienta a instalar por "Adicionar à Tela de Início".

### Definition of Ready (DoR)
* [ ] Hospedagem escolhida
* [ ] Nome e ícone do app definidos

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Instalação e modo avião testados em Android e iOS
* [ ] Documentação e Wiki atualizadas
