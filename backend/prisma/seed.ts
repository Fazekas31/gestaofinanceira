import { PrismaClient, TransactionType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const email = 'demo@tecksolucoes.com.br';
  const passwordHash = await bcrypt.hash('Senha@123', 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      name: 'Colaborador Demo',
      email,
      passwordHash,
    },
  });

  const categorySpecs = [
    {
      name: 'Receita de Cliente',
      description: 'Pagamentos e faturas recebidas de clientes',
    },
    {
      name: 'Fornecedor',
      description: 'Infraestrutura em nuvem, licenças e parceiros',
    },
    {
      name: 'Alimentação',
      description: 'Refeições corporativas e reuniões com clientes',
    },
    {
      name: 'Transporte',
      description: 'Deslocamentos urbanos, passagens e combustível',
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const spec of categorySpecs) {
    const category = await prisma.category.upsert({
      where: {
        userId_name: {
          userId: user.id,
          name: spec.name,
        },
      },
      update: {},
      create: {
        name: spec.name,
        description: spec.description,
        userId: user.id,
      },
    });
    categoryMap.set(spec.name, category.id);
  }

  const existingTransactions = await prisma.transaction.count({
    where: { userId: user.id },
  });

  if (existingTransactions === 0) {
    const now = new Date();
    const currentYear = now.getUTCFullYear();
    const currentMonth = now.getUTCMonth();

    const makeDate = (monthOffset: number, day: number): Date =>
      new Date(Date.UTC(currentYear, currentMonth + monthOffset, day, 12, 0, 0));

    const transactions = [
      {
        description: 'Mensalidade Contrato Enterprise — Cliente Alpha',
        amount: 14500.0,
        type: TransactionType.INCOME,
        categoryName: 'Receita de Cliente',
        date: makeDate(0, 2),
      },
      {
        description: 'Consultoria Arquitetura Cloud — Cliente Beta',
        amount: 6800.0,
        type: TransactionType.INCOME,
        categoryName: 'Receita de Cliente',
        date: makeDate(0, 10),
      },
      {
        description: 'AWS & Banco de Dados Produção',
        amount: 3250.75,
        type: TransactionType.EXPENSE,
        categoryName: 'Fornecedor',
        date: makeDate(0, 4),
      },
      {
        description: 'Licenças SaaS de Observabilidade',
        amount: 1180.0,
        type: TransactionType.EXPENSE,
        categoryName: 'Fornecedor',
        date: makeDate(0, 9),
      },
      {
        description: 'Almoço de alinhamento com cliente',
        amount: 420.5,
        type: TransactionType.EXPENSE,
        categoryName: 'Alimentação',
        date: makeDate(0, 6),
      },
      {
        description: 'Café e lanches para sprint review',
        amount: 195.0,
        type: TransactionType.EXPENSE,
        categoryName: 'Alimentação',
        date: makeDate(0, 12),
      },
      {
        description: 'Passagem aérea visita técnica',
        amount: 980.0,
        type: TransactionType.EXPENSE,
        categoryName: 'Transporte',
        date: makeDate(0, 7),
      },
      {
        description: 'Traslados corporativos',
        amount: 210.4,
        type: TransactionType.EXPENSE,
        categoryName: 'Transporte',
        date: makeDate(0, 14),
      },
      {
        description: 'Fatura Mensal — Cliente Gamma (mês anterior)',
        amount: 11200.0,
        type: TransactionType.INCOME,
        categoryName: 'Receita de Cliente',
        date: makeDate(-1, 5),
      },
      {
        description: 'Fornecedor Infraestrutura (mês anterior)',
        amount: 2890.0,
        type: TransactionType.EXPENSE,
        categoryName: 'Fornecedor',
        date: makeDate(-1, 11),
      },
      {
        description: 'Jantar corporativo equipe (mês anterior)',
        amount: 540.0,
        type: TransactionType.EXPENSE,
        categoryName: 'Alimentação',
        date: makeDate(-1, 18),
      },
      {
        description: 'Deslocamento regional (mês anterior)',
        amount: 310.0,
        type: TransactionType.EXPENSE,
        categoryName: 'Transporte',
        date: makeDate(-1, 22),
      },
    ];

    for (const tx of transactions) {
      const categoryId = categoryMap.get(tx.categoryName);
      if (!categoryId) {
        continue;
      }
      await prisma.transaction.create({
        data: {
          description: tx.description,
          amount: tx.amount,
          type: tx.type,
          date: tx.date,
          categoryId,
          userId: user.id,
        },
      });
    }
  }
}

main()
  .catch((error: unknown) => {
    process.stderr.write(`Seed error: ${String(error)}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
