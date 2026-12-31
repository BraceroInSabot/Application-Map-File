## [US-04] Campos opcionais

### Descrição
Permitir incluir talhões, área e receituário só quando o usuário quiser.

### User Story
Como preenchedor, quero incluir campos de rastreabilidade quando precisar, sem ser obrigado a preenchê-los.

### Usuários relacionados
Preenchedor e responsável técnico (informa o receituário).

### Caminho do usuário
1. No produto aplicado, toca em "Incluir mais campos".
2. Escolhe talhões, área (ha) ou nº do receituário.
3. Preenche e salva.

### Telas
T05.

### Critérios de aceite
* Cenário 1: Sem opcionais
  * Dado que não incluí campos opcionais
  * Quando salvo o produto
  * Então os três campos são salvos como nulos
* Cenário 2: Com opcionais
  * Dado que incluí o nº do receituário
  * Quando salvo e gero o PDF
  * Então o número aparece na linha do produto
* Cenário 3: Ocultar campo preenchido
  * Dado que um campo opcional está preenchido
  * Quando o oculto e confirmo
  * Então o valor volta a ser nulo

### Regras de negócio
* Os opcionais são talhões, área (ha), volume de calda, vazão, velocidade, nº do receituário e observações por produto aplicado.
* Campo opcional vazio é salvo como nulo.
* Área, quando informada, deve ser maior que zero.
* Sempre presentes no resultado final da ficha, sendo eles nulo ou informados.

### Definition of Ready (DoR)
* [ ] US-03 concluída
* [ ] Confirmado que os opcionais são por produto, e não por ficha

### Definition of Done (DoD)
* [ ] Código revisado via Pull Request
* [ ] Cenários de aceite cobertos por testes
* [ ] Documentação e Wiki atualizadas
