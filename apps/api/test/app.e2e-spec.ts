import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import type { Server } from 'node:http';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

type Session = {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string };
};
type RecordId = { id: string };

describe('Pooliva API (e2e)', () => {
  let app: INestApplication<Server>;
  let db: PrismaService;
  let session: Session;
  let second: Session;
  const ids: string[] = [];
  const register = async (preferredCurrency: 'TOMAN' | 'RIAL' = 'TOMAN') => {
    const result = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: randomUUID() + '@example.com',
        fullName: 'کاربر آزمایشی',
        password: randomUUID(),
        preferredCurrency,
      })
      .expect(201);
    const data = result.body as Session;
    ids.push(data.user.id);
    return data;
  };
  const http = () => request(app.getHttpServer());
  const auth = (active = session) => 'Bearer ' + active.accessToken;
  const create = async (path: string, body: object, active = session) => {
    const res = await http()
      .post('/api/' + path)
      .set('Authorization', auth(active))
      .send(body)
      .expect(201);
    return (res.body as RecordId).id;
  };
  const account = (active = session) =>
    create(
      'accounts',
      { name: 'نقدی', type: 'WALLET', initialBalance: '1000' },
      active,
    );
  const balance = async (id: string) =>
    (
      await db.account.findUniqueOrThrow({ where: { id } })
    ).currentBalance.toString();

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    db = app.get(PrismaService);
    session = await register();
    second = await register();
  }, 20000);

  afterAll(async () => {
    try {
      if (ids.length) await db.user.deleteMany({ where: { id: { in: ids } } });
    } finally {
      await app?.close();
    }
  });

  it('serves the localized readiness message', () =>
    http().get('/api').expect(200).expect('API پولیوا آماده است'));

  it('keeps support private and lets only admins manage tickets and view usage', async () => {
    const admin = await register();
    await db.user.update({
      where: { id: admin.user.id },
      data: { isAdmin: true },
    });
    const id = await create('support/tickets', {
      category: 'BUG',
      subject: 'مشکل ثبت تراکنش',
      message: 'هنگام ثبت تراکنش خطا نمایش داده می‌شود',
    });
    const ticket = `/api/support/tickets/${id}`;
    const inbox = `/api/admin/support/${id}`;
    await http().get(ticket).set('Authorization', auth(second)).expect(404);
    await http()
      .get('/api/admin/users')
      .set('Authorization', auth())
      .expect(403);
    await http()
      .post(`${inbox}/replies`)
      .set('Authorization', auth(second))
      .send({ message: 'پاسخ غیرمجاز' })
      .expect(403);
    await http()
      .get('/api/admin/support?status=OPEN')
      .set('Authorization', auth(admin))
      .expect(200)
      .expect((response) =>
        expect(response.body).toMatchObject({ items: [{ id }] }),
      );
    await http()
      .post(`${inbox}/replies`)
      .set('Authorization', auth(admin))
      .send({ message: 'درخواست شما بررسی شد' })
      .expect(201)
      .expect((response) =>
        expect(response.body).toMatchObject({ status: 'WAITING_ON_USER' }),
      );
    await http()
      .get(ticket)
      .set('Authorization', auth())
      .expect(200)
      .expect((response) =>
        expect(response.body).toMatchObject({
          messages: [{ isStaff: false }, { isStaff: true }],
        }),
      );
    await http()
      .patch(`${ticket}/resolve`)
      .set('Authorization', auth())
      .expect(200)
      .expect((response) =>
        expect(response.body).toMatchObject({ status: 'RESOLVED' }),
      );
    await http()
      .post(`${ticket}/replies`)
      .set('Authorization', auth())
      .send({ message: 'مشکل دوباره تکرار شد' })
      .expect(201)
      .expect((response) =>
        expect(response.body).toMatchObject({ status: 'OPEN' }),
      );
    await http()
      .patch(inbox)
      .set('Authorization', auth(admin))
      .send({ status: 'CLOSED', priority: 'HIGH' })
      .expect(200);
    await http()
      .post(`${ticket}/replies`)
      .set('Authorization', auth())
      .send({ message: 'این درخواست بسته است' })
      .expect(409);

    await http()
      .post('/api/analytics/usage')
      .set('Authorization', auth())
      .send({ type: 'view', path: `/support/${id}` })
      .expect(204);
    await http()
      .post('/api/analytics/usage')
      .set('Authorization', auth())
      .send({ type: 'heartbeat' })
      .expect(204);
    await http()
      .get('/api/admin/overview')
      .set('Authorization', auth(admin))
      .expect(200)
      .expect((response) =>
        expect(response.body).toMatchObject({
          pageViews: 1,
          activeSeconds: 60,
          popularRoutes: [{ path: '/support/:id', views: 1 }],
        }),
      );
    await http()
      .get('/api/admin/users')
      .query({ q: session.user.email })
      .set('Authorization', auth(admin))
      .expect(200)
      .expect((response) =>
        expect(response.body).toMatchObject({
          items: [
            { id: session.user.id, totalPageViews: 1, totalActiveSeconds: 60 },
          ],
        }),
      );
  });

  it('registers and signs in with a one-character name and password', async () => {
    const email = randomUUID() + '@example.com';
    const password = 'x';
    const fullName = 'م';
    const registration = await http()
      .post('/api/auth/register')
      .send({ email, password, fullName })
      .expect(201);
    const { user } = registration.body as Session;
    ids.push(user.id);

    const login = await http()
      .post('/api/auth/login')
      .send({ email, password })
      .expect(201);
    expect((login.body as Session).user).toMatchObject({
      id: user.id,
      fullName,
    });
  });

  it('provisions starter categories and an empty wallet in the selected currency', async () => {
    const active = await register('RIAL');
    const [accounts, categories, transactions] = await Promise.all([
      http()
        .get('/api/accounts')
        .set('Authorization', auth(active))
        .expect(200),
      http()
        .get('/api/categories')
        .set('Authorization', auth(active))
        .expect(200),
      http()
        .get('/api/transactions')
        .set('Authorization', auth(active))
        .expect(200),
    ]);
    expect(accounts.body).toMatchObject([
      {
        name: 'کیف پول روزانه',
        type: 'WALLET',
        currency: 'RIAL',
        currentBalance: '0',
      },
    ]);
    expect(categories.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'حقوق', type: 'INCOME' }),
        expect.objectContaining({ name: 'خرید روزانه', type: 'EXPENSE' }),
      ]),
    );
    expect(transactions.body).toEqual([]);
  });

  it('adds missing starter categories to an existing account without duplicating presets or changing budgets', async () => {
    const active = await register();
    await db.category.deleteMany({ where: { userId: active.user.id } });
    const categoryId = await create(
      'categories',
      { name: 'خريد روزانه', type: 'EXPENSE', monthlyDefaultBudget: '4000' },
      active,
    );
    const add = () =>
      http()
        .post('/api/categories/starter')
        .set('Authorization', auth(active))
        .expect(201);
    const results = await Promise.all([add(), add()]);
    const repeat = await add();
    expect(repeat.body).toMatchObject({ added: 0 });
    const rows = await db.category.findMany({
      where: { userId: active.user.id },
    });
    expect(rows.filter((item) => item.name.endsWith('روزانه'))).toHaveLength(1);
    expect(
      rows
        .find((item) => item.id === categoryId)
        ?.monthlyDefaultBudget?.toString(),
    ).toBe('4000');
    expect(rows.some((item) => item.name === 'حقوق')).toBe(true);
    expect(
      results
        .map((result) => (result.body as { added: number }).added)
        .reduce((sum, count) => sum + count, 0),
    ).toBe(rows.length - 1);
  });

  it('handles Persian amounts and reports only matching currencies without losing precision', async () => {
    const active = await register();
    const id = await create(
      'accounts',
      {
        name: 'بانک',
        type: 'BANK_ACCOUNT',
        initialBalance: '۹٬۰۰۷٬۱۹۹٬۲۵۴٬۷۴۰٬۹۹۳',
      },
      active,
    );
    const other = await create(
      'accounts',
      { name: 'ریال', type: 'CASH', currency: 'RIAL', initialBalance: '500' },
      active,
    );
    const categoryId = await create(
      'categories',
      { name: 'خرید', type: 'EXPENSE' },
      active,
    );
    for (const value of ['۱۰', '٢٠']) {
      await create(
        'transactions',
        {
          accountId: id,
          type: 'EXPENSE',
          categoryId,
          date: '2026-03-01',
          amount: value,
        },
        active,
      );
    }
    await http()
      .post('/api/transactions')
      .set('Authorization', auth(active))
      .send({
        accountId: id,
        toAccountId: other,
        type: 'TRANSFER',
        date: '2026-03-01',
        amount: '1',
      })
      .expect(400);
    expect(await balance(id)).toBe('9007199254740963');
    const overview = await http()
      .get('/api/reports/overview')
      .set('Authorization', auth(active))
      .expect(200);
    expect(overview.body).toMatchObject({
      موجودی_کل: 9007199254740963,
      هزینه: 30,
    });
    const activity = await http()
      .get('/api/reports/activity')
      .set('Authorization', auth(active))
      .expect(200);
    expect(activity.body).toMatchObject({
      accounts: [
        { id, currentBalance: '9007199254740963' },
        { name: 'کیف پول روزانه', currentBalance: '0' },
      ],
      recent: [{ category: { name: 'خرید' } }, { category: { name: 'خرید' } }],
    });
    const categories = await http()
      .get('/api/reports/categories')
      .set('Authorization', auth(active))
      .expect(200);
    expect(categories.body).toEqual([
      { type: 'EXPENSE', category: 'خرید', amount: 30 },
    ]);
    await http()
      .delete('/api/accounts/' + id)
      .set('Authorization', auth(active))
      .expect(409);
  });

  it('preserves postings when editing opening balance and reverses transfers', async () => {
    const id = await account();
    const dest = await account();
    const transfer = await create('transactions', {
      type: 'TRANSFER',
      accountId: id,
      toAccountId: dest,
      amount: '150',
      date: '2026-03-01',
    });
    expect(await balance(dest)).toBe('1150');
    await http()
      .patch('/api/accounts/' + id)
      .set('Authorization', auth())
      .send({ initialBalance: '2000' })
      .expect(200);
    expect(await balance(id)).toBe('1850');
    await http()
      .patch('/api/transactions/' + transfer)
      .set('Authorization', auth())
      .send({ type: 'EXPENSE', amount: '200' })
      .expect(200);
    expect(await balance(dest)).toBe('1000');
    expect(await balance(id)).toBe('1800');
    await http()
      .delete('/api/transactions/' + transfer)
      .set('Authorization', auth())
      .expect(200);
    expect(await balance(id)).toBe('2000');
  });
  it('validates amounts, destination, category and person before posting', async () => {
    const id = await account();
    const categoryId = await create('categories', {
      name: 'درآمد',
      type: 'INCOME',
    });
    const personId = await create('people', { name: 'نمونه' }, second);
    for (const invalid of [
      { amount: '-10' },
      { amount: '1.2' },
      { amount: '0' },
      { type: 'TRANSFER', toAccountId: id },
      { categoryId },
      { personId },
    ]) {
      const res = await http()
        .post('/api/transactions')
        .set('Authorization', auth())
        .send({
          accountId: id,
          amount: '100',
          type: 'EXPENSE',
          date: '2026-01-01',
          ...invalid,
        });
      expect([400, 404]).toContain(res.status);
    }
    expect(await balance(id)).toBe('1000');
    await http()
      .post('/api/debts')
      .set('Authorization', auth())
      .send({ personId, amount: '20', type: 'I_OWE' })
      .expect(404);
    await http()
      .post('/api/goals')
      .set('Authorization', auth(second))
      .send({ name: 'هدف', linkedAccountId: id, targetAmount: '123' })
      .expect(404);
  });
  it('clips monthly installments to the last day and keeps them synchronized', async () => {
    const id = await create('loans', {
      name: 'وام',
      principalAmount: '300',
      installmentAmount: '100',
      numberOfInstallments: 3,
      startDate: '2024-01-31',
      monthlyDueDay: 31,
    });
    const rows = () =>
      db.loanInstallment.findMany({
        where: { loanId: id },
        orderBy: { installmentNumber: 'asc' },
      });
    expect(
      (await rows()).map((r) => r.dueDate.toISOString().slice(0, 10)),
    ).toEqual(['2024-01-31', '2024-02-29', '2024-03-31']);
    await http()
      .patch('/api/loans/' + id)
      .set('Authorization', auth())
      .send({ installmentAmount: '150', numberOfInstallments: 2 })
      .expect(200);
    expect((await rows()).map((r) => r.amount.toString())).toEqual([
      '150',
      '150',
    ]);
  });
  it('schedules Persian installments across Nowruz and clips short months', async () => {
    const active = await register();
    const id = await create(
      'loans',
      {
        name: 'وام شمسی',
        principalAmount: '400',
        installmentAmount: '100',
        numberOfInstallments: 3,
        startDate: '2025-03-19',
        monthlyDueDay: 31,
        installmentCalendar: 'PERSIAN',
      },
      active,
    );
    const dates = async () => {
      const rows = await db.loanInstallment.findMany({
        where: { loanId: id },
        orderBy: { installmentNumber: 'asc' },
      });
      return rows.map((row) => row.dueDate.toISOString().slice(0, 10));
    };
    expect(await dates()).toEqual(['2025-03-20', '2025-04-20', '2025-05-21']);
    await http()
      .patch('/api/loans/' + id)
      .set('Authorization', auth(active))
      .send({ numberOfInstallments: 4 })
      .expect(200);
    expect(await dates()).toEqual([
      '2025-03-20',
      '2025-04-20',
      '2025-05-21',
      '2025-06-21',
    ]);
  });

  it('derives asset values and validates shared reports', async () => {
    const id = await create(
      'assets',
      {
        name: 'نمونه',
        type: 'OTHER',
        quantity: '2.5',
        unit: 'عدد',
        unitValue: '100',
        totalValue: '12',
      },
      second,
    );
    expect(
      (
        await db.asset.findUniqueOrThrow({ where: { id } })
      ).totalValue.toString(),
    ).toBe('250');
    const result = await http()
      .get('/api/reports/overview')
      .set('Authorization', auth(second))
      .expect(200);
    expect(result.body).toMatchObject({ ارزش_دارایی: 250, موجودی_کل: 0 });
  });
  it('rotates a session only once and invalidates the replacement on logout', async () => {
    const active = await register();
    const rotate = (refreshToken: string) =>
      http().post('/api/auth/refresh').send({ refreshToken });
    const results = await Promise.all([
      rotate(active.refreshToken),
      rotate(active.refreshToken),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 401]);
    const replacement = results.find((r) => r.status === 201)!.body as Session;
    expect(replacement.refreshToken).not.toBe(active.refreshToken);
    await rotate(active.refreshToken).expect(401);
    await http()
      .post('/api/auth/logout')
      .send({ refreshToken: replacement.refreshToken })
      .expect(201);
    await rotate(replacement.refreshToken).expect(401);
  });
});
