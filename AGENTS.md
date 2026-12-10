# Kultfy MVP — Diretrizes do Projeto (`AGENTS.md`)

Regras permanentes para desenvolvimento e manutenção do protótipo mobile funcional (**Kultfy MVP**), conforme especificado em [kultfy-prototipo-spec.md](kultfy-prototipo-spec.md).

## 1. Contexto e Objetivo

* **Produto:** **Kultfy** — plataforma B2B2C de economia do acesso (*Atelier-as-a-Service*) que conecta colaboradores urbanos a estúdios, ateliês e escolas criativas com capacidade ociosa.
* **Persona principal:** **Lucas Mendes** (`usr_lucas`, `lucas.mendes@techcorp.com.br`, `TechCorp Brasil`, subsídio mensal de `150` créditos; regra exibida: `1 crédito = R$ 1,00`).
* **Finalidade:** Protótipo clicável e interativo (*clickable MVP*) para validação, banca avaliadora e gravação de vídeo pitch, demonstrando o fluxo completo de descoberta, agendamento sem fricção, check-in presencial via QR Code e avaliação pós-experiência.

## 2. Stack Obrigatória e Restrições

* **Permitido apenas:** HTML5 semântico, CSS3 (variáveis CSS, Flexbox e Grid) e JavaScript Vanilla (ES6+).
* **Proibido:** Qualquer framework ou biblioteca externa (React, Vue, Tailwind, Bootstrap, jQuery, bibliotecas de QR Code ou ícones externos), *build steps* (Vite, Webpack, Babel), pré-processadores CSS ou dependências de backend.
* **Funcionamento offline:** O protótipo deve abrir e operar integralmente sem servidor ou rede (inclusive via `file://`), com exceção opcional do carregamento das fontes `Plus Jakarta Sans` e `Inter` via Google Fonts, sempre com fallback `system-ui, sans-serif`.
* **Capas visuais:** Usar `coverGradient` CSS ou SVG inline local para não depender de imagens externas que possam quebrar offline.

## 3. Arquitetura de Arquivos e Assets

```text
kultfy-prototype/
├── index.html              # Shell mobile, views, modais/bottom sheets e bottom nav
├── img/
│   └── kultfy-logo.png    # Logotipo oficial já existente no repositório
├── css/
│   ├── tokens.css          # Variáveis de cor, tipografia, raios e sombras
│   └── styles.css          # App Shell, componentes, cards, modais e animações
└── js/
    ├── mockData.js         # Usuário padrão, categorias, catálogo (6+ itens) e extrato inicial
    ├── state.js            # Estado global, regras de negócio e persistência localStorage
    ├── ui.js               # Renderização declarativa, modais, toasts e QR Code SVG
    └── app.js              # Bootstrap, roteamento de abas e delegação de eventos
```

> **Atenção ao asset do logotipo:** A especificação menciona `assets/logo-kultfy.jpg`, mas o logotipo oficial já está presente no repositório em `img/kultfy-logo.png`. Referencie `img/kultfy-logo.png` diretamente (ou mantenha compatibilidade explícita caso o diretório `assets/` seja criado) para evitar imagens quebradas.

## 4. Identidade Visual e Layout Mobile (Resumo)

* **Paleta principal:** `--color-primary: #8E00C8`, `--color-primary-dark: #6D009B`, `--color-primary-soft: #F5E6FA`.
* **Neutros e semânticas:** `--color-bg: #F8F7FA`, `--color-surface: #FFFFFF`, `--color-border: #E8E4EE`, `--color-text-primary: #1B1523`, `--color-text-secondary: #625B6B`, `--color-success: #16A34A` (`#DCFCE7`), `--color-warning: #D97706` (`#FEF3C7`), `--color-danger: #DC2626`.
* **App Shell:** Container centralizado com `max-width: 430px` e `height: 100dvh`; em viewports desktop (`> 480px`), exibir moldura simulando smartphone (`border-radius: 28px`, sombra sobre fundo neutro).
* **Estrutura fixa:** Top Bar (`56px`), área de conteúdo rolável (`overflow-y: auto`, `padding-bottom: 84px`) e Bottom Navigation Bar (`68px`) com 4 abas: **Explorar**, **Agenda**, **Carteira** e **Perfil**.
* **Ergonomia:** Alvos de toque mínimos de `48px` e zero *overflow* horizontal entre `360px` e `430px`.

## 5. Regras de Negócio Invioláveis (`js/state.js`)

1. **Persistência automática:** Salvar toda mutação de estado no `localStorage` sob a chave exata `kultfy_mvp_state_v1`.
2. **Reserva única ativa:** Impedir reserva duplicada para o mesmo `experienceId` + `slot` enquanto a reserva estiver ativa (`CONFIRMADO`).
3. **Integridade do saldo:** Toda reserva válida debita créditos imediatamente e registra no extrato; todo cancelamento estorna 100% dos créditos e registra o estorno no extrato.
4. **Check-in e bem-estar:** Ao simular validação na recepção (`CONCLUIDO`), incrementar `screenFreeMinutes` com a duração da experiência, atualizar `hobbiesTested` dinamicamente com categorias distintas concluídas e abrir o modal de avaliação (1–5 estrelas + chips rápidos).
5. **Reset da demonstração:** O botão **"Resetar Dados da Demo"** (na aba Perfil) deve limpar `kultfy_mvp_state_v1`, restaurar o estado inicial (150 créditos, catálogo limpo) e atualizar a interface sem erros no console.

## 6. Mapa de Skills Especializadas (`.agents/skills/`)

Ative a skill correspondente antes de executar tarefas específicas no projeto:

| Skill | Quando usar |
| :--- | :--- |
| `kultfy-code-organization` | Estruturar arquivos, definir fronteiras entre módulos, carregar scripts sem *build step* e gerenciar assets locais. |
| `kultfy-prototyping-flows` | Implementar ou validar telas (0 a 5), catálogo inicial, jornada de 60 segundos, check-in/avaliação, carteira e roteiro da banca. |
| `kultfy-css-design-system` | Criar ou ajustar `tokens.css`, `styles.css`, App Shell, moldura desktop, cards, badges, modais e responsividade mobile. |
| `kultfy-html-architecture` | Estruturar `index.html`, semântica HTML5, landmarks do App Shell, acessibilidade (`aria-*`, diálogos) e contêineres de view. |
| `kultfy-vanilla-js` | Implementar ou manter `mockData.js`, `state.js`, `ui.js`, `app.js`, regras de `localStorage`, QR Code SVG puro e eventos. |

## 7. Critérios de Aceite (Checklist da Banca)

* [ ] Abre em layout mobile responsivo (`360px`–`430px`) sem quebra ou rolagem horizontal.
* [ ] Logotipo Kultfy e paleta `#8E00C8` aplicados de forma consistente em headers, botões e estados ativos.
* [ ] Jornada ponta a ponta executável em menos de 60 segundos: **Login → Filtrar Categoria → Abrir Experiência → Selecionar Horário → Reservar → Check-in QR Code → Avaliar**.
* [ ] Saldo de créditos, extrato e métricas de bem-estar atualizam em tempo real e persistem após recarregar (`F5`).
* [ ] **"Resetar Dados da Demo"** restaura o estado original sem erros no console.
