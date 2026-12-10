---
name: kultfy-prototyping-flows
description: >-
  Use this skill when implementing, reviewing, or validating the Kultfy MVP user
  journey, screen flows (Screens 0 to 5), mock catalog data, credit rules,
  QR Code check-in simulation, post-experience rating, or demo reset behavior.
---

# Fluxos de Prototipação e Jornada — Kultfy MVP

Guia funcional para garantir que o protótipo demonstre de forma convincente e sem fricção a proposta de valor B2B2C da **Kultfy** na validação, banca avaliadora e vídeo pitch.

## 1. Pilares de Valor Visíveis na Interface

Toda tela de descoberta e reserva deve evidenciar os 4 diferenciais do modelo *Atelier-as-a-Service*:

1. **Material Incluso:** Badge verde (`Material Incluso`) no card e bloco dedicado em `--color-success-soft` na tela de detalhes (*"Tudo incluso no local — você não precisa comprar nada"*).
2. **Sem Mensalidade:** Tagline inicial e modelo por créditos avulsos/subsídio corporativo (`1 crédito = R$ 1,00`).
3. **Turma Coletiva / Bancada:** Indicação clara do formato em cada card (`Turma Coletiva (até 4)`, `Bancada Compartilhada`, `Mesa Guiada`).
4. **Horários Flexíveis / Ociosos:** Filtro rápido `🕒 Horário de Almoço / Noite` e selo âmbar `Horário Ocioso` nos slots *off-peak* (ex: Qui 12:30, Ter 12:15).

## 2. Catálogo Inicial Obrigatório (`js/mockData.js`)

Incluir pelo menos as 6 experiências definidas na especificação:

* `exp_01`: *Iniciação ao Contrabaixo (Turma)* · Escola Spotlight · `Música` · Gonzaga · 1,2 km · `45` créditos · `60 min` · `Turma Coletiva (até 4)` · Qui 12:30 *(Almoço / off-peak)*, Qui 21:00, Sáb 10:00.
* `exp_02`: *Cerâmica no Torno — Bancada Livre* · Ateliê Barro Vivo · `Artesanato & Cerâmica` · Pinheiros · 1,8 km · `55` créditos · `90 min` · `Bancada Compartilhada` · Qua 19:00, Qui 18:30, Sáb 14:00.
* `exp_03`: *Prática de Violão & Canto Coletivo* · Escola Spotlight · `Música` · Gonzaga · 1,2 km · `40` créditos · `60 min` · `Turma Coletiva (até 6)` · Ter 12:15 *(Almoço / off-peak)*, Sex 20:30.
* `exp_04`: *Workshop de Tufting (Tapete Criativo)* · Casa Trama Studio · `Artesanato & Cerâmica` · Vila Madalena · 2,5 km · `65` créditos · `120 min` · `Workshop Avulso` · Sex 19:00, Sáb 15:00.
* `exp_05`: *Massas Frescas Artesanais* · Cozinha Aberta Lab · `Culinária` · Itaim Bibi · 2,1 km · `60` créditos · `90 min` · `Turma Coletiva` · Qua 19:30, Qui 20:00.
* `exp_06`: *Noite de Board Games & Estratégia* · Taverna Meeple · `Jogos & RPG` · Vila Mariana · 3,0 km · `30` créditos · `120 min` · `Mesa Guiada (Monitor)` · Qui 19:30, Sex 20:00, Dom 16:00.

**Campos obrigatórios por item:** `id`, `title`, `partner`, `category`, `neighborhood`, `distanceKm`, `creditsCost`, `durationMinutes`, `format`, `equipmentIncluded: true`, `includedItems` (array), `level` (`"Iniciante — não precisa de experiência"`), `rating` (`4.8`–`5.0`), `reviewsCount`, `coverGradient` e `slots` (cada slot com `id`, `label`, `isOffPeak`).

## 3. Especificação das Telas (0 a 5)

### Tela 0: Onboarding / Login Corporativo
* Logo Kultfy em destaque + tagline: *"Desconecte das telas. Experimente novos hobbies sem mensalidade."*
* Campo de e-mail pré-preenchido com `lucas.mendes@techcorp.com.br`.
* Botão primário **"Entrar com Benefício Corporativo"** → exibe feedback breve (*"Benefício TechCorp Brasil ativo — 150 créditos disponíveis"*) e abre a aba **Explorar**.

### Tela 1: Explorar (Home)
* Header com logo reduzido à esquerda e pílula clicável `⚡ <saldo> créditos` à direita (navega para **Carteira**).
* Banner de saudação: *"Olá, Lucas 👋 — Que tal sair das telas hoje?"* com resumo do subsídio corporativo.
* Busca em tempo real (título, parceiro ou bairro), carrossel horizontal de categorias (`Todas`, `Música`, `Artesanato & Cerâmica`, `Culinária`, `Jogos & RPG`) e chip `🕒 Horário de Almoço / Noite` (filtra experiências com ao menos 1 slot `isOffPeak: true`).
* Cards clicáveis exibindo badges (`Material Incluso` verde + categoria), título, parceiro, distância, nota (`★ 4.9`), formato, duração e preço em créditos.

### Tela 2: Detalhes da Experiência & Agendamento (Bottom Sheet / View)
* Botão voltar, banner visual, título, parceiro e nota média.
* Bloco verde (`--color-success-soft`): **"Tudo incluso no local — você não precisa comprar nada"** + lista de `includedItems`.
* Seletor de horários: chips selecionáveis; slots `isOffPeak` exibem selo âmbar `Horário Ocioso`.
* Barra inferior fixa exibindo custo (`45 créditos`), saldo restante estimado (`Restam 105 créditos`) e botão **"Confirmar Reserva"** (habilitado só após selecionar horário).
* Caso o saldo seja insuficiente, exibir alerta claro com atalho **"Adicionar créditos avulsos (Pay-per-use)"** levando à Carteira ou abrindo recarga rápida.

### Tela 3: Minha Agenda & Check-in
* Sub-abas `Próximas` (reservas `CONFIRMADO`) e `Histórico` (`CONCLUIDO` / `CANCELADO`).
* Card confirmado com botão primário **"Fazer Check-in (QR Code)"** e secundário **"Cancelar reserva"** (estorno 100%).
* **Modal de Check-in:** QR Code SVG gerado em JS + código alfanumérico (ex: `KTF-8492`) + instrução *"Apresente na recepção do estúdio"* + botão **"Simular Validação na Recepção"**.
* Ao validar recepção: reserva vira `CONCLUIDO`, soma `durationMinutes` em `screenFreeMinutes`, atualiza `hobbiesTested` e abre o **Modal de Avaliação** (1 a 5 estrelas + chips `Desconectei das telas`, `Professor acolhedor`, `Ótima estrutura`, `Quero repetir`).

### Tela 4: Carteira & Benefício Corporativo
* Digital Card roxo (`#8E00C8`) com `TechCorp Brasil`, saldo grande e barra de progresso (`X de 150 créditos usados`).
* Recarga Pay-per-use (`+30 créditos`, `+50 créditos`, `+100 créditos`) com confirmação instantânea e registro no extrato.
* Extrato cronológico com ícone, descrição, data e valor formatado (verde para entradas/estornos, neutro/vermelho para débitos).

### Tela 5: Perfil & Impacto de Bem-Estar
* Avatar `LM`, nome, cargo (`Analista de Sistemas`), e-mail e badge `Benefício Corporativo Ativo`.
* Métricas dinâmicas: `Horas longe das telas` (convertido de `screenFreeMinutes`) e `Hobbies experimentados` (contagem de categorias distintas).
* Chips interativos em **Meus Interesses**.
* Botão discreto no rodapé: **"Resetar Dados da Demo"**.

## 4. Roteiro de Validação da Demo (< 60 segundos)

Antes de encerrar qualquer tarefa de prototipação, percorrer o fluxo completo:
1. Clicar em **Entrar com Benefício Corporativo**.
2. Filtrar por `Música` ou ativar `🕒 Horário de Almoço / Noite`.
3. Abrir `Iniciação ao Contrabaixo (Turma)`, selecionar `Qui 12:30` e confirmar reserva (saldo cai de `150` para `105`).
4. Na **Agenda**, abrir **Fazer Check-in (QR Code)** e clicar em **Simular Validação na Recepção**.
5. Selecionar estrelas/chips e enviar avaliação.
6. Recarregar a página (`F5`) e confirmar que saldo (`105`), histórico concluído e aumento em `Horas longe das telas` persistiram.
7. Testar cancelamento de outra reserva (estorno integral) e finalizar clicando em **Resetar Dados da Demo** para restaurar os `150` créditos iniciais.
