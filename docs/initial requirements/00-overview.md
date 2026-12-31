# App Ficha de Pulverização: User Stories

PWA em React e TypeScript para registrar fichas de pulverização em citricultura, offline e sem login.

## Índice

| ID | História | Requisitos |
|---|---|---|
| US-01 | Cadastro de valores fixos | RF01, RF11 |
| US-02 | Nova ficha preenchida e período | RF02, RF03 |
| US-03 | Produtos aplicados | RF04, RF06 |
| US-04 | Campos opcionais | RF05 |
| US-05 | Rascunho e finalização | RF07, RF08 |
| US-06 | Assinaturas | RF09 |
| US-07 | Histórico de fichas | RF10, RF11 |
| US-08 | PDF e compartilhamento | RF12, RF13 |
| US-09 | Cópia de segurança | RF14 |
| US-10 | Instalação e uso offline | RNF01, RNF07 |

Ordem sugerida: US-10 (base do PWA), US-01, US-02, US-03, US-04, US-05, US-07, US-08, US-06, US-09.

## Usuários

| Usuário | Papel | Usa o app? |
|---|---|---|
| Preenchedor | Cadastra valores, preenche, consulta e compartilha fichas | Sim |
| Operador (aplicador) | Faz a pulverização e pode assinar a ficha | Só para assinar |
| Responsável técnico | Confere a ficha e pode assinar | Só para assinar |
| Produtor | Recebe o PDF | Não |

Uma mesma pessoa pode exercer mais de um papel. Não há perfis de acesso.

## Telas

| ID | Tela | Conteúdo |
|---|---|---|
| T01 | Início / Histórico | Lista, busca, botão "Nova ficha" e acesso aos cadastros |
| T02 | Cadastros | Produtores, propriedades, produções e operadores |
| T03 | Ficha: cabeçalho | Cadastros escolhidos, período, pragas/alvos |
| T04 | Ficha: produtos | Lista de aplicações da ficha |
| T05 | Produto aplicado | Campos obrigatórios e opcionais de um produto |
| T06 | Revisão | Resumo, pendências e botão "Finalizar" |
| T07 | Assinatura | Área de desenho |
| T08 | PDF | Pré-visualização, baixar e compartilhar |
| T09 | Cópia de segurança | Exportar e importar |

## Premissas a validar

Estas regras não vieram das anotações nem das respostas anteriores. Confirme antes do desenvolvimento.

1. Uma ficha finalizada pode ser editada, voltando a rascunho e perdendo as assinaturas.
2. Duplicar uma ficha copia cabeçalho e produtos, mas não copia período, datas de aplicação e assinaturas.
3. A importação substitui todos os dados do aparelho, após confirmação.
4. Unidades de dosagem iniciais: L, mL, kg e g. A base da dosagem (por bomba, hectare ou volume de calda) ainda precisa ser definida.
5. Confirmada como bloqueio: o produto só aceita data de aplicação dentro do período da ficha.
