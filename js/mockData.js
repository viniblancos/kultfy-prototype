(() => {
  'use strict';

  window.Kultfy = window.Kultfy || {};

  const STORAGE_KEY = 'kultfy_mvp_state_v1';

  const DEFAULT_USER = {
    id: 'usr_lucas',
    name: 'Lucas Mendes',
    email: 'lucas.mendes@techcorp.com.br',
    role: 'Analista de Sistemas',
    company: 'TechCorp Brasil',
    benefitPlan: 'Benefício Cultural Corporativo',
    monthlyAllowance: 150,
    creditsBalance: 150,
    screenFreeMinutes: 120,
    hobbiesTested: ['Música', 'Cerâmica'],
    interests: ['Música', 'Cerâmica', 'Culinária', 'Board Games']
  };

  const CATEGORIES = [
    'Todas',
    'Música',
    'Artesanato & Cerâmica',
    'Culinária',
    'Jogos & RPG'
  ];

  const INTEREST_OPTIONS = [
    'Música',
    'Cerâmica',
    'Culinária',
    'Board Games',
    'Tufting & Têxtil',
    'Pintura & Aquarela',
    'Fotografia',
    'Marcenaria'
  ];

  const FEEDBACK_TAGS = [
    'Desconectei das telas',
    'Professor acolhedor',
    'Ótima estrutura',
    'Quero repetir'
  ];

  const TOPUP_OPTIONS = [30, 50, 100];

  const EXPERIENCES = [
    {
      id: 'exp_01',
      title: 'Iniciação ao Contrabaixo (Turma)',
      partner: 'Escola Spotlight',
      category: 'Música',
      neighborhood: 'Gonzaga',
      distance: '1,2 km',
      creditsCost: 45,
      durationMinutes: 60,
      format: 'Turma Coletiva (até 4)',
      equipmentIncluded: true,
      includedItems: [
        'Contrabaixo elétrico',
        'Amplificador e cabo',
        'Palhetas e estante',
        'Acompanhamento de professor'
      ],
      level: 'Iniciante — não precisa de experiência',
      rating: 4.9,
      reviewsCount: 128,
      description: 'Aprenda seus primeiros grooves em turma reduzida, com todos os instrumentos prontos no estúdio e zero taxa de matrícula.',
      coverGradient: 'linear-gradient(135deg, #4A0072 0%, #8E00C8 58%, #C026D3 100%)',
      iconKey: 'music',
      slots: [
        { id: 'exp01_qui_1230', label: 'Qui · 12:30 (Almoço)', isOffPeak: true },
        { id: 'exp01_qui_2100', label: 'Qui · 21:00', isOffPeak: true },
        { id: 'exp01_sab_1000', label: 'Sáb · 10:00', isOffPeak: false }
      ]
    },
    {
      id: 'exp_02',
      title: 'Cerâmica no Torno — Bancada Livre',
      partner: 'Ateliê Barro Vivo',
      category: 'Artesanato & Cerâmica',
      neighborhood: 'Pinheiros',
      distance: '1,8 km',
      creditsCost: 55,
      durationMinutes: 90,
      format: 'Bancada Compartilhada',
      equipmentIncluded: true,
      includedItems: [
        'Argila preparada (1,5 kg)',
        'Torno elétrico individual',
        'Avental e kit de estecas',
        'Primeira queima inclusa'
      ],
      level: 'Iniciante — não precisa de experiência',
      rating: 4.9,
      reviewsCount: 94,
      description: 'Coloque a mão na argila com supervisão técnica e desconecte das notificações em um ateliê iluminado e acolhedor.',
      coverGradient: 'linear-gradient(135deg, #7C2D12 0%, #C2410C 55%, #F97316 100%)',
      iconKey: 'craft',
      slots: [
        { id: 'exp02_qua_1900', label: 'Qua · 19:00', isOffPeak: false },
        { id: 'exp02_qui_1830', label: 'Qui · 18:30', isOffPeak: false },
        { id: 'exp02_sab_1400', label: 'Sáb · 14:00', isOffPeak: false }
      ]
    },
    {
      id: 'exp_03',
      title: 'Prática de Violão & Canto Coletivo',
      partner: 'Escola Spotlight',
      category: 'Música',
      neighborhood: 'Gonzaga',
      distance: '1,2 km',
      creditsCost: 40,
      durationMinutes: 60,
      format: 'Turma Coletiva (até 6)',
      equipmentIncluded: true,
      includedItems: [
        'Violão acústico regulado',
        'Capotraste e palhetas',
        'Cifras e repertório impresso',
        'Condução vocal em grupo'
      ],
      level: 'Iniciante — não precisa de experiência',
      rating: 4.8,
      reviewsCount: 76,
      description: 'Roda musical leve para destravar acordes básicos e cantar repertório brasileiro no intervalo do almoço ou fim do expediente.',
      coverGradient: 'linear-gradient(135deg, #3B0764 0%, #6D009B 55%, #A855F7 100%)',
      iconKey: 'music',
      slots: [
        { id: 'exp03_ter_1215', label: 'Ter · 12:15 (Almoço)', isOffPeak: true },
        { id: 'exp03_sex_2030', label: 'Sex · 20:30', isOffPeak: true }
      ]
    },
    {
      id: 'exp_04',
      title: 'Workshop de Tufting (Tapete Criativo)',
      partner: 'Casa Trama Studio',
      category: 'Artesanato & Cerâmica',
      neighborhood: 'Vila Madalena',
      distance: '2,5 km',
      creditsCost: 65,
      durationMinutes: 120,
      format: 'Workshop Avulso',
      equipmentIncluded: true,
      includedItems: [
        'Pistola elétrica (Tufting Gun)',
        'Bastidor 40x40 cm com tela',
        'Lãs coloridas variadas',
        'Resina e acabamento final'
      ],
      level: 'Iniciante — não precisa de experiência',
      rating: 5.0,
      reviewsCount: 62,
      description: 'Desenhe e produza seu próprio mini tapete decorativo usando tufting gun em uma experiência criativa super terapêutica.',
      coverGradient: 'linear-gradient(135deg, #831843 0%, #BE185D 55%, #F43F5E 100%)',
      iconKey: 'craft',
      slots: [
        { id: 'exp04_sex_1900', label: 'Sex · 19:00', isOffPeak: false },
        { id: 'exp04_sab_1500', label: 'Sáb · 15:00', isOffPeak: false }
      ]
    },
    {
      id: 'exp_05',
      title: 'Massas Frescas Artesanais',
      partner: 'Cozinha Aberta Lab',
      category: 'Culinária',
      neighborhood: 'Itaim Bibi',
      distance: '2,1 km',
      creditsCost: 60,
      durationMinutes: 90,
      format: 'Turma Coletiva',
      equipmentIncluded: true,
      includedItems: [
        'Farinha italiana 00 e ovos',
        'Cilindro e bancada inox',
        'Avental e utensílios de chef',
        'Degustação com molho rústico'
      ],
      level: 'Iniciante — não precisa de experiência',
      rating: 4.9,
      reviewsCount: 112,
      description: 'Sove, abra e corte massas frescas artesanais em grupo e encerre a noite degustando o prato preparado por você.',
      coverGradient: 'linear-gradient(135deg, #14532D 0%, #15803D 55%, #22C55E 100%)',
      iconKey: 'culinary',
      slots: [
        { id: 'exp05_qua_1930', label: 'Qua · 19:30', isOffPeak: false },
        { id: 'exp05_qui_2000', label: 'Qui · 20:00', isOffPeak: true }
      ]
    },
    {
      id: 'exp_06',
      title: 'Noite de Board Games & Estratégia',
      partner: 'Taverna Meeple',
      category: 'Jogos & RPG',
      neighborhood: 'Vila Mariana',
      distance: '3,0 km',
      creditsCost: 30,
      durationMinutes: 120,
      format: 'Mesa Guiada (Monitor)',
      equipmentIncluded: true,
      includedItems: [
        'Acervo com +350 jogos modernos',
        'Monitor ensinando as regras',
        'Mesa reservada para a turma',
        'Welcome drink sem álcool'
      ],
      level: 'Iniciante — não precisa de experiência',
      rating: 4.9,
      reviewsCount: 145,
      description: 'Socialize fora das telas em partidas guiadas: o monitor seleciona o jogo ideal para a mesa e explica cada regra sem pressa.',
      coverGradient: 'linear-gradient(135deg, #1E3A8A 0%, #2563EB 55%, #0EA5E9 100%)',
      iconKey: 'games',
      slots: [
        { id: 'exp06_qui_1930', label: 'Qui · 19:30', isOffPeak: true },
        { id: 'exp06_sex_2000', label: 'Sex · 20:00', isOffPeak: false },
        { id: 'exp06_dom_1600', label: 'Dom · 16:00', isOffPeak: false }
      ]
    }
  ];

  const INITIAL_TRANSACTIONS = [
    {
      id: 'tx_subsidy_initial',
      type: 'SUBSIDY',
      title: 'Subsídio Mensal — TechCorp Brasil',
      dateLabel: 'Crédito Benefício RH',
      amount: 150
    }
  ];

  window.Kultfy.data = {
    STORAGE_KEY,
    DEFAULT_USER,
    CATEGORIES,
    INTEREST_OPTIONS,
    FEEDBACK_TAGS,
    TOPUP_OPTIONS,
    EXPERIENCES,
    INITIAL_TRANSACTIONS
  };
})();
