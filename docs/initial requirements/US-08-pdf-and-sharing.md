## [US-08] PDF e compartilhamento

### Descrição
Gerar a ficha em PDF, no estilo do formulário em papel, e enviá-la.

### User Story
Como preenchedor, quero gerar e compartilhar o PDF, para entregar a ficha ao produtor ou ao responsável técnico.

### Usuários relacionados
Preenchedor, produtor e responsável técnico.

### Caminho do usuário
1. Abre uma ficha finalizada.
2. Toca em "Gerar PDF".
3. Confere a pré-visualização.
4. Baixa ou compartilha, por exemplo pelo WhatsApp.

### Telas
T06, T08.

### Critérios de aceite
* Cenário 1: Gerar
  * Dado que a ficha está finalizada
  * Quando gero o PDF sem internet
  * Então obtenho um A4 paisagem com os dados da ficha
* Cenário 2: Campos fora do app
  * Dado que o PDF foi gerado
  * Quando o confiro
  * Então ele não tem os campos excluídos da ficha em papel
* Cenário 3: Opcionais vazios
  * Dado que nenhum produto tem receituário
  * Quando gero o PDF
  * Então a coluna do receituário não aparece
* Cenário 4: Compartilhamento indisponível
  * Dado que o navegador não compartilha arquivos
  * Quando abro a tela do PDF
  * Então posso baixar o arquivo

### Regras de negócio
* Só fichas finalizadas geram PDF.
* Ficam fora: acionamento, modelo do pulverizador, modelo do trator, marcha, volume de calda, vazão, velocidade e observações.
* Nome do arquivo: ficha-propriedade-data de início (aaaa-mm-dd).

### Definition of Ready (DoR)
* [ ] Layout do PDF aprovado com base na ficha em papel
* [ ] US-05 concluída

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Compartilhamento testado em Android e iOS
* [ ] Documentação e Wiki atualizadas
