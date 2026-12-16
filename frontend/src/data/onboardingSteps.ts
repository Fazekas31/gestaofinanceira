export interface OnboardingStep {
  target: string;
  title: string;
  description: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    target: 'nav-dashboard',
    title: 'Visão geral no Dashboard',
    description:
      'Aqui você acompanha seu saldo atual, total de entradas, total de saídas e o top 3 categorias com maior gasto — tudo calculado diretamente pela API.',
  },
  {
    target: 'dashboard-period',
    title: 'Filtre por período',
    description:
      'Escolha uma data inicial e final para recalcular os indicadores do Dashboard dentro do intervalo desejado.',
  },
  {
    target: 'dashboard-new-tx',
    title: 'Registre movimentações',
    description:
      'Lance novas entradas ou saídas rapidamente por aqui. O Dashboard e a lista de transações são atualizados automaticamente.',
  },
  {
    target: 'nav-transactions',
    title: 'Filtros e paginação',
    description:
      'Na aba Transações, filtre por tipo, categoria e período, navegue entre páginas e edite ou exclua lançamentos.',
  },
  {
    target: 'nav-categories',
    title: 'Gerencie categorias',
    description:
      'Crie, edite ou remova suas próprias categorias. Cada colaborador vê apenas seus próprios dados com isolamento total.',
  },
];
