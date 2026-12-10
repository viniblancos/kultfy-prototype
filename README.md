# Kultfy — Protótipo Mobile (MVP)

Protótipo funcional e interativo do aplicativo **Kultfy**, plataforma B2B2C (*Atelier-as-a-Service*) que conecta colaboradores a estúdios, ateliês e escolas criativas por meio de créditos de benefício corporativo, sem mensalidade e com materiais inclusos.

## Como executar

Não há dependências, frameworks ou etapa de *build*.

1. Abra o arquivo `index.html` diretamente no navegador (duplo clique); **ou**
2. Sirva a pasta localmente (opcional), por exemplo:
   ```bash
   python -m http.server 8080
   ```
   e acesse `http://localhost:8080`.

> Em telas desktop, o aplicativo é exibido automaticamente dentro de uma moldura simulando um smartphone (`max-width: 430px`).

## Fluxo rápido de demonstração

1. **Login Corporativo:** Entre com o e-mail pré-preenchido (`lucas.mendes@techcorp.com.br` — 150 créditos).
2. **Explorar:** Busque ou filtre experiências por categoria e horários ociosos (`Almoço / Noite`).
3. **Agendar:** Abra uma experiência, escolha um horário e clique em **Confirmar Reserva**.
4. **Check-in & Avaliação:** Na aba **Agenda**, abra o **QR Code**, clique em **Simular Validação na Recepção** e envie a avaliação.
5. **Carteira & Perfil:** Consulte saldo, extrato, recarga avulsa (*Pay-per-use*) e métricas de bem-estar (`Horas longe das telas`).
6. **Reset da Demo:** Na aba **Perfil**, use o botão **Resetar Dados da Demo** para restaurar o estado original (`150` créditos).

## Estrutura do projeto

```text
├── index.html                 # Estrutura principal (App Shell mobile)
├── img/kultfy-logo.png       # Logotipo oficial Kultfy
├── css/
│   ├── tokens.css             # Variáveis visuais (cores, fontes, raios e sombras)
│   └── styles.css             # Layout responsivo e componentes
└── js/
    ├── mockData.js            # Usuário padrão e catálogo inicial de experiências
    ├── state.js               # Regras de negócio e persistência (localStorage)
    ├── ui.js                  # Renderização das telas, modais e QR Code SVG
    └── app.js                 # Inicialização, navegação e eventos
```

## Tecnologias

* HTML5 semântico
* CSS3 (Custom Properties, Flexbox e Grid)
* JavaScript Vanilla (ES6+) + `localStorage`
