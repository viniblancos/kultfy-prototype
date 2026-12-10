# Especificação Funcional e Técnica — Protótipo Mobile Kultfy (MVP)

## 1. Visão Geral
Protótipo funcional (*clickable & interactive MVP*) do aplicativo mobile **Kultfy**, plataforma B2B2C de economia do acesso (*Atelier-as-a-Service*) que conecta colaboradores urbanos a estúdios, ateliês e escolas criativas com capacidade ociosa.

* **Objetivo do Protótipo:** Validar e demonstrar a jornada completa da persona **Lucas** (Demanda B2B2C) — da descoberta do benefício corporativo ao agendamento sem fricção, check-in presencial e avaliação — para uso na etapa de validação, banca avaliadora e vídeo pitch.
* **Stack Obrigatória:** HTML5 semântico, CSS3 (variáveis CSS, Flexbox/Grid) e JavaScript Vanilla (ES6+). Sem frameworks, sem *build step* e sem dependências de backend.
* **Persistência:** Dados iniciais mockados em memória com sincronização em `localStorage` para manter reservas, saldo de créditos e avaliações durante a navegação.

---

## 2. Identidade Visual & Design System

Baseado no logotipo oficial da **Kultfy** (símbolo circular roxo com "K" em traços orgânicos fluidos e *wordmark* geométrico sem serifa).

### 2.1 Paleta de Cores (CSS Tokens)
```css
:root {
  /* Marca (extraído do logo) */
  --color-primary: #8E00C8;         /* Roxo vibrante principal */
  --color-primary-dark: #6D009B;    /* Hover / estado pressionado */
  --color-primary-soft: #F5E6FA;    /* Fundo de badges e destaques */

  /* Neutros */
  --color-bg: #F8F7FA;              /* Fundo geral das telas */
  --color-surface: #FFFFFF;         /* Cards, modais e bottom bar */
  --color-border: #E8E4EE;          /* Bordas sutis */
  --color-text-primary: #1B1523;    /* Títulos e texto principal */
  --color-text-secondary: #625B6B;  /* Subtítulos e metadados */

  /* Semânticas */
  --color-success: #16A34A;         /* Check-in confirmado / Material incluso */
  --color-success-soft: #DCFCE7;
  --color-warning: #D97706;         /* Horário alternativo / Alerta de saldo */
  --color-warning-soft: #FEF3C7;
  --color-danger: #DC2626;          /* Cancelamento / Erro */
}
```

### 2.2 Tipografia e Espaçamento
* **Fonte:** `Plus Jakarta Sans` (títulos e números de créditos) e `Inter` (corpo de texto), carregadas via Google Fonts com fallback `system-ui, sans-serif`.
* **Raios de borda:** Cards `16px`, botões `12px`, pílulas/badges `999px`.
* **Alvos de toque:** Altura mínima de `48px` em botões primários e itens de menu.

### 2.3 Padrão de Layout Mobile (App Shell)
* **Viewport:** O aplicativo deve renderizar em um container centralizado de largura máxima `430px` e altura `100dvh`. Em telas desktop (`> 480px`), exibir sobre fundo neutro escuro/suave com borda arredondada (`28px`) e sombra, simulando um smartphone.
* **Estrutura fixa:**
  * **Top Bar:** Altura `56px` (Logo Kultfy + indicador rápido de créditos disponíveis).
  * **Área de Conteúdo:** Scroll vertical independente (`overflow-y: auto`), com `padding-bottom: 84px`.
  * **Bottom Navigation Bar:** Fixa na base (`height: 68px`), 4 abas com ícone + rótulo curto:
    1. **Explorar** (Home / Catálogo)
    2. **Agenda** (Reservas & Check-in)
    3. **Carteira** (Créditos & Benefício RH)
    4. **Perfil** (Dados & Bem-estar)

---

## 3. Arquitetura de Arquivos

```text
kultfy-mvp/
├── index.html              # Shell mobile, container de views, modais e bottom nav
├── assets/
│   └── logo-kultfy.jpg     # Logotipo oficial da marca
├── css/
│   ├── tokens.css          # Variáveis de cor, tipografia e sombras
│   └── styles.css          # Layout mobile, componentes, cards, modais e animações
└── js/
    ├── mockData.js         # Catálogo de estúdios, aulas, horários e usuário padrão
    ├── state.js            # Estado global, regras de negócio e localStorage
    ├── ui.js               # Renderização de telas, modais, toasts e QR Code SVG
    └── app.js              # Inicialização, roteamento entre abas e event listeners
```

---

## 4. Modelo de Dados Mockados (`js/mockData.js`)

### 4.1 Perfil do Usuário (Persona Demanda)
```json
{
  "id": "usr_lucas",
  "name": "Lucas Mendes",
  "email": "lucas.mendes@techcorp.com.br",
  "role": "Analista de Sistemas",
  "company": "TechCorp Brasil",
  "benefitPlan": "Benefício Cultural Corporativo",
  "monthlyAllowance": 150,
  "creditsBalance": 150,
  "screenFreeMinutes": 120,
  "hobbiesTested": ["Música", "Cerâmica"],
  "interests": ["Música", "Cerâmica", "Culinária", "Board Games"]
}
```
> **Regra de conversão exibida no protótipo:** `1 crédito = R$ 1,00` (facilitando a compreensão imediata na demonstração do subsídio mensal de R$ 150,00).

### 4.2 Categorias de Experiência
1. `Todas`
2. `Música`
3. `Artesanato & Cerâmica`
4. `Culinária`
5. `Jogos & RPG`

### 4.3 Catálogo Inicial de Experiências (Mínimo 6 itens)
Cada experiência deve reforçar os pilares da proposta de valor (**Material Incluso**, **Sem Mensalidade**, **Turma Coletiva / Bancada** e **Horários Flexíveis/Ociosos**):

| ID | Título da Experiência | Parceiro | Categoria | Bairro / Distância | Créditos | Duração | Formato | Horários Mockados (destaque ocioso) |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| `exp_01` | Iniciação ao Contrabaixo (Turma) | Escola Spotlight | Música | Gonzaga · 1,2 km | 45 | 60 min | Turma Coletiva (até 4) | Qui 12:30 *(Almoço)*, Qui 21:00, Sáb 10:00 |
| `exp_02` | Cerâmica no Torno — Bancada Livre | Ateliê Barro Vivo | Artesanato & Cerâmica | Pinheiros · 1,8 km | 55 | 90 min | Bancada Compartilhada | Qua 19:00, Qui 18:30, Sáb 14:00 |
| `exp_03` | Prática de Violão & Canto Coletivo | Escola Spotlight | Música | Gonzaga · 1,2 km | 40 | 60 min | Turma Coletiva (até 6) | Ter 12:15 *(Almoço)*, Sex 20:30 |
| `exp_04` | Workshop de Tufting (Tapete Criativo) | Casa Trama Studio | Artesanato & Cerâmica | Vila Madalena · 2,5 km | 65 | 120 min | Workshop Avulso | Sex 19:00, Sáb 15:00 |
| `exp_05` | Massas Frescas Artesanais | Cozinha Aberta Lab | Culinária | Itaim Bibi · 2,1 km | 60 | 90 min | Turma Coletiva | Qua 19:30, Qui 20:00 |
| `exp_06` | Noite de Board Games & Estratégia | Taverna Meeple | Jogos & RPG | Vila Mariana · 3,0 km | 30 | 120 min | Mesa Guiada (Monitor) | Qui 19:30, Sex 20:00, Dom 16:00 |

**Campos obrigatórios de cada objeto de experiência:**
* `equipmentIncluded`: `true`
* `includedItems`: array de strings (ex: `["Contrabaixo elétrico", "Amplificador e cabo", "Palhetas", "Acompanhamento de professor"]`)
* `level`: `"Iniciante — não precisa de experiência"`
* `rating`: número (`4.8` a `5.0`) e `reviewsCount`
* `isOffPeak`: booleano por slot de horário (para exibir badge `"Horário Alternativo"` com economia de créditos)
* `coverGradient` ou imagem temática (garantindo que funcione offline/sem links quebrados)

---

## 5. Especificação das Telas e Fluxos Funcionais

### Tela 0: Onboarding / Login Corporativo (Acesso Inicial)
* **Layout:** Logo **Kultfy** centralizado em destaque, tagline *"Desconecte das telas. Experimente novos hobbies sem mensalidade."*, campo de e-mail pré-preenchido (`lucas.mendes@techcorp.com.br`) e botão primário **"Entrar com Benefício Corporativo"**.
* **Comportamento:** Ao clicar, exibe breve feedback de validação do benefício ("Benefício TechCorp Brasil ativo — 150 créditos disponíveis") e redireciona para a aba **Explorar**.

### Tela 1: Explorar (Home)
* **Header:** Logo reduzido à esquerda; pílula clicável à direita exibindo `⚡ 150 créditos` (leva à Carteira).
* **Banner de Saudação:** *"Olá, Lucas 👋 — Que tal sair das telas hoje?"* com resumo do subsídio corporativo.
* **Busca e Filtros:**
  * Campo de busca em tempo real (filtra por título, parceiro ou bairro).
  * Carrossel horizontal de categorias (`Todas`, `Música`, `Artesanato & Cerâmica`, `Culinária`, `Jogos & RPG`).
  * Chip de filtro rápido: `🕒 Horário de Almoço / Noite` (filtra experiências com slots *off-peak*).
* **Feed de Cards:** Cada card exibe:
  * Imagem/banner com badges sobrepostos: `Material Incluso` (verde) e categoria.
  * Título, nome do parceiro, distância e nota (`★ 4.9`).
  * Rodapé do card: formato (`Turma Coletiva`), duração e preço em créditos (`45 créditos`).
  * Toque no card abre a **Tela/Modal de Detalhes da Experiência**.

### Tela 2: Detalhes da Experiência & Agendamento (Bottom Sheet / View)
* **Cabeçalho:** Botão voltar, banner da experiência e nota média.
* **Destaque de Valor (Aliviador de Dor):** Bloco visual com fundo `--color-success-soft` listando **"Tudo incluso no local — você não precisa comprar nada"** + lista de equipamentos/materiais fornecidos.
* **Seletor de Horários:** Botões selecionáveis com dia e hora. Slots em horários ociosos recebem selo `Horário Ocioso` (destaque sutil em âmbar).
* **Barra Inferior Fixa (CTA):**
  * Exibe custo (`45 créditos`) e saldo restante estimado (`Restam 105 créditos`).
  * Botão **"Confirmar Reserva"** (habilitado somente após selecionar um horário).
* **Regras de Negócio:**
  * Se `creditsBalance >= creditsCost`: deduz créditos, registra transação no extrato, cria agendamento com status `CONFIRMADO`, exibe Toast de sucesso e redireciona para a aba **Agenda**.
  * Se saldo insuficiente: exibe alerta amigável com atalho **"Adicionar créditos avulsos (Pay-per-use)"**.

### Tela 3: Minha Agenda & Check-in
* **Sub-abas:** `Próximas` (reservas confirmadas) e `Histórico` (concluídas/canceladas).
* **Card de Reserva Confirmada:**
  * Título, parceiro, data/horário selecionado e badge `Confirmado`.
  * Botão primário **"Fazer Check-in (QR Code)"**.
  * Botão secundário **"Cancelar reserva"** (estorna 100% dos créditos para a carteira e move para o histórico).
* **Modal de Check-in (Simulação Presencial):**
  * Exibe um QR Code vetorial (SVG gerado em JS), código alfanumérico (ex: `KTF-8492`) e instrução *"Apresente na recepção do estúdio"*.
  * Botão de demonstração **"Simular Validação na Recepção"**: altera o status da reserva para `CONCLUIDO`, incrementa `screenFreeMinutes` (+ duração da aula) e abre automaticamente o **Modal de Avaliação**.
* **Modal de Avaliação Pós-Experiência:**
  * Seletor interativo de 1 a 5 estrelas.
  * Chips de feedback rápido: `Desconectei das telas`, `Professor acolhedor`, `Ótima estrutura`, `Quero repetir`.
  * Ao enviar, salva a avaliação no histórico e exibe Toast de agradecimento.

### Tela 4: Carteira & Benefício Corporativo
* **Cartão Principal (Estilo Digital Card roxo `#8E00C8`):**
  * Nome da empresa (`TechCorp Brasil`), saldo atual em créditos em fonte grande e barra de progresso do mês (`X de 150 créditos usados`).
* **Recarga Pay-per-use (Simulação B2C complementar):**
  * Opções rápidas de recarga avulsa (`+30 créditos`, `+50 créditos`, `+100 créditos`) com confirmação instantânea via modal/toast (demonstrando flexibilidade além do subsídio RH).
* **Extrato de Movimentações:** Lista cronológica com ícone, descrição, data e valor (`+150` subsídio RH em verde, `-45` reserva em cinza/vermelho, `+45` estorno em verde).

### Tela 5: Perfil & Impacto de Bem-Estar
* **Cabeçalho:** Avatar com iniciais `LM`, nome, cargo, e-mail e badge `Benefício Corporativo Ativo`.
* **Métricas de Bem-Estar (Foco em Saúde Mental):**
  * `Horas longe das telas` (calculado dinamicamente a partir das aulas concluídas).
  * `Hobbies experimentados` (contador dinâmico de categorias distintas concluídas).
* **Meus Interesses:** Chips selecionáveis que permitem ao usuário marcar/desmarcar hobbies preferidos.
* **Controles de Demonstração (Rodapé discreto):**
  * Botão **"Resetar Dados da Demo"** — limpa o `localStorage` e restaura o estado inicial (150 créditos, catálogo limpo) para facilitar apresentações repetidas na banca.

---

## 6. Regras de Estado e Critérios de Aceite

### 6.1 Regras de Negócio no `state.js`
1. **Impedir reserva duplicada:** Não permitir reservar exatamente o mesmo `experienceId` + `slot` duas vezes seguidas enquanto estiver ativo.
2. **Integridade do saldo:** Toda reserva debita créditos imediatamente; todo cancelamento estorna integralmente e gera lançamento no extrato.
3. **Persistência automática:** Qualquer mutação no estado salva automaticamente no `localStorage` sob a chave `kultfy_mvp_state_v1`.

### 6.2 Critérios de Aceite (Checklist para Entrega 04 / Banca)
* [ ] O aplicativo abre diretamente em layout mobile responsivo (`360px`–`430px`) sem quebra horizontal (*no horizontal overflow*).
* [ ] O logotipo da Kultfy e a paleta roxa (`#8E00C8`) estão aplicados de forma consistente em headers, botões e estados ativos.
* [ ] É possível percorrer o fluxo completo ponta a ponta em menos de 60 segundos: **Login → Filtrar Categoria → Abrir Experiência → Selecionar Horário → Reservar → Fazer Check-in QR Code → Avaliar**.
* [ ] O saldo de créditos e as métricas de bem-estar atualizam em tempo real na interface e persistem após recarregar a página (`F5`).
* [ ] O botão **"Resetar Dados da Demo"** restaura o protótipo ao estado original sem erros no console.