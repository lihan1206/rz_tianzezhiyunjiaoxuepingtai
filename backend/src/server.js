import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import jwt from 'jsonwebtoken';
import dayjs from 'dayjs';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from './lib/prisma.js';
import { logger } from './lib/logger.js';
import { formatDate, formatDateTime, generateClaimNo, generatePolicyNo, statusLabel, toCurrency } from './lib/format.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 8000);
const jwtSecret = process.env.JWT_SECRET || 'rz-insurance-secret';
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json({ limit: '2mb' }));

app.use((req, _res, next) => {
  const start = Date.now();
  req.requestId = `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  logger.info({ requestId: req.requestId, method: req.method, path: req.path }, '收到请求');
  req.on('close', () => {
    logger.info(
      { requestId: req.requestId, method: req.method, path: req.path, duration: Date.now() - start },
      '请求完成',
    );
  });
  next();
});

function sendOk(res, data = null, message = '操作成功') {
  res.json({ success: true, message, data });
}

function sendError(res, status, message, details = null) {
  res.status(status).json({ success: false, message, details });
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return sendError(res, 401, '请先登录');
  }
  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch {
    return sendError(res, 401, '登录已过期，请重新登录');
  }
}

function mapProduct(product) {
  return {
    ...product,
    statusLabel: statusLabel('product', product.status),
    coverageAmount: toCurrency(product.coverageAmount),
    premiumRate: Number(product.premiumRate).toFixed(4),
    deductible: toCurrency(product.deductible),
  };
}

function mapPolicy(policy) {
  return {
    ...policy,
    statusLabel: statusLabel('policy', policy.status),
    premium: toCurrency(policy.premium),
    coverageAmount: toCurrency(policy.coverageAmount),
    startDate: formatDate(policy.startDate),
    endDate: formatDate(policy.endDate),
    createdAt: formatDateTime(policy.createdAt),
  };
}

function mapClaim(claim) {
  return {
    ...claim,
    statusLabel: statusLabel('claim', claim.status),
    estimatedLoss: toCurrency(claim.estimatedLoss),
    accidentDate: formatDate(claim.accidentDate),
    createdAt: formatDateTime(claim.createdAt),
  };
}

function mapQuote(quote) {
  return {
    ...quote,
    statusLabel: statusLabel('quote', quote.status),
    estimatePremium: toCurrency(quote.estimatePremium),
    createdAt: formatDateTime(quote.createdAt),
  };
}

function parsePagination(query) {
  const page = Math.max(Number(query.page || 1), 1);
  const pageSize = Math.min(Math.max(Number(query.pageSize || 10), 1), 100);
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
}

app.get('/api/health', async (_req, res) => {
  const customers = await prisma.customer.count();
  sendOk(res, { status: 'ok', time: dayjs().toISOString(), customers }, '服务正常');
});

app.post('/api/auth/login', async (req, res) => {
  const schema = z.object({
    username: z.string().min(1, '请输入账号'),
    password: z.string().min(1, '请输入密码'),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, '表单校验失败', parsed.error.flatten());
  }

  const user = await prisma.user.findUnique({ where: { username: parsed.data.username } });
  if (!user) {
    return sendError(res, 401, '账号或密码错误');
  }

  const matched = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!matched) {
    return sendError(res, 401, '账号或密码错误');
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, name: user.name, role: user.role },
    jwtSecret,
    { expiresIn: '8h' },
  );

  sendOk(res, { token, user: { id: user.id, name: user.name, username: user.username, role: user.role } }, '登录成功');
});

app.get('/api/me', authMiddleware, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) {
    return sendError(res, 404, '用户不存在');
  }
  sendOk(res, { id: user.id, username: user.username, name: user.name, role: user.role });
});

app.get('/api/overview', async (_req, res) => {
  const [customerCount, policyCount, quoteCount, claimCount, activePolicyCount, pendingClaimCount, premiumSum, products, faqs, recentPolicies, recentClaims] =
    await Promise.all([
      prisma.customer.count(),
      prisma.policy.count(),
      prisma.quote.count(),
      prisma.claim.count(),
      prisma.policy.count({ where: { status: 'ACTIVE' } }),
      prisma.claim.count({ where: { status: 'PENDING' } }),
      prisma.policy.aggregate({ _sum: { premium: true } }),
      prisma.product.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] }),
      prisma.faq.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }], take: 6 }),
      prisma.policy.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { customer: true, vehicle: true, product: true },
      }),
      prisma.claim.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { customer: true, policy: true },
      }),
    ]);

  const monthLabels = [];
  const policySeries = [];
  const premiumSeries = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const month = dayjs().subtract(offset, 'month').startOf('month');
    const nextMonth = month.add(1, 'month');
    monthLabels.push(month.format('YYYY-MM'));
    const policyMonthCount = await prisma.policy.count({
      where: {
        createdAt: { gte: month.toDate(), lt: nextMonth.toDate() },
      },
    });
    const premiumMonth = await prisma.policy.aggregate({
      where: {
        createdAt: { gte: month.toDate(), lt: nextMonth.toDate() },
      },
      _sum: { premium: true },
    });
    policySeries.push(policyMonthCount);
    premiumSeries.push(Number(premiumMonth._sum.premium || 0));
  }

  const claimStatusCounts = await prisma.claim.groupBy({
    by: ['status'],
    _count: { status: true },
  });

  sendOk(res, {
    metrics: [
      { label: '客户数量', value: customerCount, color: '#1677ff' },
      { label: '保单数量', value: policyCount, color: '#13c2c2' },
      { label: '报价数量', value: quoteCount, color: '#722ed1' },
      { label: '理赔数量', value: claimCount, color: '#fa8c16' },
      { label: '生效保单', value: activePolicyCount, color: '#52c41a' },
      { label: '待审核理赔', value: pendingClaimCount, color: '#f5222d' },
      { label: '保费收入', value: Number(premiumSum._sum.premium || 0), color: '#eb2f96' },
    ],
    chart: {
      months: monthLabels,
      policySeries,
      premiumSeries,
      claimStatus: claimStatusCounts.map((item) => ({
        name: statusLabel('claim', item.status),
        value: item._count.status,
      })),
    },
    products: products.map(mapProduct),
    faqs,
    recentPolicies: recentPolicies.map((item) => ({
      id: item.id,
      policyNo: item.policyNo,
      customerName: item.customer.name,
      plateNumber: item.vehicle.plateNumber,
      productName: item.product.name,
      status: item.status,
      statusLabel: statusLabel('policy', item.status),
      premium: toCurrency(item.premium),
      createdAt: formatDateTime(item.createdAt),
    })),
    recentClaims: recentClaims.map((item) => ({
      id: item.id,
      claimNo: item.claimNo,
      customerName: item.customer.name,
      policyNo: item.policy.policyNo,
      status: item.status,
      statusLabel: statusLabel('claim', item.status),
      estimatedLoss: toCurrency(item.estimatedLoss),
    })),
  });
});

app.get('/api/products', async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
  sendOk(res, products.map(mapProduct));
});

app.get('/api/faqs', async (_req, res) => {
  const faqs = await prisma.faq.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
  sendOk(res, faqs);
});

app.get('/api/customer/lookup', async (req, res) => {
  const schema = z.object({
    phone: z.string().min(5),
  });
  const parsed = schema.safeParse(req.query);
  if (!parsed.success) {
    return sendError(res, 400, '请输入正确的手机号');
  }

  const customer = await prisma.customer.findUnique({
    where: { phone: parsed.data.phone },
    include: {
      vehicles: true,
      policies: {
        orderBy: { createdAt: 'desc' },
        include: { product: true, vehicle: true },
      },
      claims: {
        orderBy: { createdAt: 'desc' },
        include: { policy: true },
      },
    },
  });

  if (!customer) {
    return sendError(res, 404, '未找到对应客户');
  }

  sendOk(res, {
    customer,
    vehicles: customer.vehicles,
    policies: customer.policies.map(mapPolicy),
    claims: customer.claims.map(mapClaim),
  });
});

app.get('/api/customer/policies', async (req, res) => {
  const schema = z.object({
    phone: z.string().min(5),
  });
  const parsed = schema.safeParse(req.query);
  if (!parsed.success) {
    return sendError(res, 400, '请输入正确的手机号');
  }

  const customer = await prisma.customer.findUnique({
    where: { phone: parsed.data.phone },
    include: {
      policies: {
        orderBy: { createdAt: 'desc' },
        include: { product: true, vehicle: true },
      },
    },
  });

  if (!customer) {
    return sendError(res, 404, '未找到对应客户');
  }

  sendOk(res, customer.policies.map(mapPolicy));
});

app.get('/api/customer/claims', async (req, res) => {
  const schema = z.object({
    phone: z.string().min(5),
  });
  const parsed = schema.safeParse(req.query);
  if (!parsed.success) {
    return sendError(res, 400, '请输入正确的手机号');
  }

  const customer = await prisma.customer.findUnique({
    where: { phone: parsed.data.phone },
    include: {
      claims: {
        orderBy: { createdAt: 'desc' },
        include: { policy: true },
      },
    },
  });

  if (!customer) {
    return sendError(res, 404, '未找到对应客户');
  }

  sendOk(res, customer.claims.map(mapClaim));
});

app.post('/api/quotes', async (req, res) => {
  const schema = z.object({
    customerName: z.string().min(2, '请输入客户姓名'),
    phone: z.string().min(11, '请输入手机号'),
    plateNumber: z.string().min(5, '请输入车牌号'),
    vehicleBrand: z.string().min(1, '请输入品牌'),
    vehicleModel: z.string().min(1, '请输入车型'),
    usageYears: z.coerce.number().int().min(0).max(50),
    city: z.string().min(1, '请输入城市'),
    productId: z.coerce.number().int().positive(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, '报价表单校验失败', parsed.error.flatten());
  }

  const product = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
  if (!product) {
    return sendError(res, 404, '未找到所选产品');
  }

  const customer = await prisma.customer.upsert({
    where: { phone: parsed.data.phone },
    update: {
      name: parsed.data.customerName,
      customerType: '个人客户',
      labels: '报价客户',
    },
    create: {
      name: parsed.data.customerName,
      phone: parsed.data.phone,
      idNumber: `TEMP-${parsed.data.phone}`,
      customerType: '个人客户',
      labels: '报价客户',
    },
  });

  const vehicle = await prisma.vehicle.upsert({
    where: { plateNumber: parsed.data.plateNumber },
    update: {
      customerId: customer.id,
      brand: parsed.data.vehicleBrand,
      model: parsed.data.vehicleModel,
      usageYears: parsed.data.usageYears,
      annualMileage: Math.max(6000, 12000 - parsed.data.usageYears * 500),
    },
    create: {
      customerId: customer.id,
      plateNumber: parsed.data.plateNumber,
      vin: `VIN-${parsed.data.plateNumber}-${Date.now()}`,
      brand: parsed.data.vehicleBrand,
      model: parsed.data.vehicleModel,
      usageYears: parsed.data.usageYears,
      annualMileage: Math.max(6000, 12000 - parsed.data.usageYears * 500),
    },
  });

  const baseRate = Number(product.premiumRate);
  const ageFactor = Math.max(0.85, 1 - parsed.data.usageYears * 0.02);
  const estimatePremium = Number(product.coverageAmount) * baseRate * ageFactor;

  const quote = await prisma.quote.create({
    data: {
      customerId: customer.id,
      customerName: parsed.data.customerName,
      phone: parsed.data.phone,
      plateNumber: parsed.data.plateNumber,
      vehicleBrand: vehicle.brand,
      vehicleModel: vehicle.model,
      usageYears: vehicle.usageYears,
      city: parsed.data.city,
      productId: product.id,
      productName: product.name,
      estimatePremium,
      status: 'PENDING',
    },
  });

  sendOk(res, {
    quote: mapQuote(quote),
    product: mapProduct(product),
  }, '报价已生成');
});

app.post('/api/claims', async (req, res) => {
  const schema = z.object({
    phone: z.string().min(11, '请输入手机号'),
    policyNo: z.string().min(5, '请输入保单号'),
    accidentDate: z.string().min(1, '请选择事故日期'),
    location: z.string().min(1, '请输入事故地点'),
    description: z.string().min(5, '请输入事故说明'),
    estimatedLoss: z.coerce.number().positive('请输入预计损失'),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, '理赔表单校验失败', parsed.error.flatten());
  }

  const customer = await prisma.customer.findUnique({ where: { phone: parsed.data.phone } });
  if (!customer) {
    return sendError(res, 404, '未找到对应客户');
  }

  const policy = await prisma.policy.findUnique({ where: { policyNo: parsed.data.policyNo } });
  if (!policy || policy.customerId !== customer.id) {
    return sendError(res, 404, '未找到对应保单');
  }

  const claim = await prisma.claim.create({
    data: {
      claimNo: generateClaimNo(),
      customerId: customer.id,
      policyId: policy.id,
      accidentDate: new Date(parsed.data.accidentDate),
      location: parsed.data.location,
      description: parsed.data.description,
      estimatedLoss: parsed.data.estimatedLoss,
      status: 'PENDING',
      handler: '待分配',
    },
  });

  sendOk(res, mapClaim(claim), '理赔申请已提交');
});

app.get('/api/admin/products', authMiddleware, async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] });
  sendOk(res, products.map(mapProduct));
});

app.post('/api/admin/products', authMiddleware, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    category: z.string().min(1),
    coverageAmount: z.coerce.number().positive(),
    premiumRate: z.coerce.number().positive(),
    deductible: z.coerce.number().min(0),
    status: z.enum(['ACTIVE', 'INACTIVE']),
    description: z.string().min(5),
    sortOrder: z.coerce.number().int().min(0),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, '产品表单校验失败', parsed.error.flatten());
  }

  const product = await prisma.product.create({ data: parsed.data });
  sendOk(res, mapProduct(product), '产品已新增');
});

app.patch('/api/admin/products/:id', authMiddleware, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    category: z.string().min(1),
    coverageAmount: z.coerce.number().positive(),
    premiumRate: z.coerce.number().positive(),
    deductible: z.coerce.number().min(0),
    status: z.enum(['ACTIVE', 'INACTIVE']),
    description: z.string().min(5),
    sortOrder: z.coerce.number().int().min(0),
  });
  const id = Number(req.params.id);
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, '产品表单校验失败', parsed.error.flatten());
  }

  const product = await prisma.product.update({ where: { id }, data: parsed.data });
  sendOk(res, mapProduct(product), '产品已更新');
});

app.delete('/api/admin/products/:id', authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.product.delete({ where: { id } });
  sendOk(res, null, '产品已删除');
});

app.get('/api/admin/customers', authMiddleware, async (req, res) => {
  const { page, pageSize, skip } = parsePagination(req.query);
  const keyword = String(req.query.keyword || '').trim();
  const where = keyword
    ? {
        OR: [
          { name: { contains: keyword } },
          { phone: { contains: keyword } },
          { labels: { contains: keyword } },
        ],
      }
    : {};
  const [items, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
      include: { vehicles: true },
    }),
    prisma.customer.count({ where }),
  ]);

  sendOk(res, {
    items: items.map((item) => ({
      ...item,
      vehicleCount: item.vehicles.length,
    })),
    page,
    pageSize,
    total,
  });
});

app.post('/api/admin/customers', authMiddleware, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    phone: z.string().min(11),
    idNumber: z.string().min(6),
    customerType: z.string().min(1),
    labels: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, '客户表单校验失败', parsed.error.flatten());
  }

  const customer = await prisma.customer.create({ data: parsed.data });
  sendOk(res, customer, '客户已新增');
});

app.patch('/api/admin/customers/:id', authMiddleware, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    phone: z.string().min(11),
    idNumber: z.string().min(6),
    customerType: z.string().min(1),
    labels: z.string().min(1),
  });
  const id = Number(req.params.id);
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, '客户表单校验失败', parsed.error.flatten());
  }

  const customer = await prisma.customer.update({ where: { id }, data: parsed.data });
  sendOk(res, customer, '客户已更新');
});

app.delete('/api/admin/customers/:id', authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.customer.delete({ where: { id } });
  sendOk(res, null, '客户已删除');
});

app.get('/api/admin/policies', authMiddleware, async (req, res) => {
  const { page, pageSize, skip } = parsePagination(req.query);
  const status = String(req.query.status || '').trim();
  const keyword = String(req.query.keyword || '').trim();
  const where = {
    ...(status ? { status } : {}),
    ...(keyword
      ? {
          OR: [
            { policyNo: { contains: keyword } },
            { salesperson: { contains: keyword } },
            { customer: { name: { contains: keyword } } },
            { vehicle: { plateNumber: { contains: keyword } } },
          ],
        }
      : {}),
  };

  const [items, total, summary] = await Promise.all([
    prisma.policy.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
      include: { customer: true, vehicle: true, product: true },
    }),
    prisma.policy.count({ where }),
    prisma.policy.groupBy({
      by: ['status'],
      _count: { status: true },
      where,
    }),
  ]);

  sendOk(res, {
    items: items.map((item) => ({
      ...mapPolicy(item),
      customerName: item.customer.name,
      phone: item.customer.phone,
      plateNumber: item.vehicle.plateNumber,
      productName: item.product.name,
    })),
    page,
    pageSize,
    total,
    summary: summary.map((item) => ({
      status: item.status,
      statusLabel: statusLabel('policy', item.status),
      count: item._count.status,
    })),
  });
});

app.post('/api/admin/policies', authMiddleware, async (req, res) => {
  const schema = z.object({
    customerPhone: z.string().min(11),
    plateNumber: z.string().min(5),
    productId: z.coerce.number().int().positive(),
    premium: z.coerce.number().positive(),
    coverageAmount: z.coerce.number().positive(),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
    status: z.enum(['ACTIVE', 'PENDING', 'EXPIRED', 'SURRENDERED']),
    salesperson: z.string().min(1),
    note: z.string().optional().default(''),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, '保单表单校验失败', parsed.error.flatten());
  }

  const customer = await prisma.customer.findUnique({ where: { phone: parsed.data.customerPhone } });
  const vehicle = await prisma.vehicle.findUnique({ where: { plateNumber: parsed.data.plateNumber } });
  const product = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
  if (!customer || !vehicle || !product) {
    return sendError(res, 404, '客户、车辆或产品不存在');
  }

  const policy = await prisma.policy.create({
    data: {
      policyNo: generatePolicyNo(),
      customerId: customer.id,
      vehicleId: vehicle.id,
      productId: product.id,
      premium: parsed.data.premium,
      coverageAmount: parsed.data.coverageAmount,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      status: parsed.data.status,
      salesperson: parsed.data.salesperson,
      note: parsed.data.note || null,
    },
  });

  sendOk(res, mapPolicy(policy), '保单已新增');
});

app.patch('/api/admin/policies/:id', authMiddleware, async (req, res) => {
  const schema = z.object({
    status: z.enum(['ACTIVE', 'PENDING', 'EXPIRED', 'SURRENDERED']),
    note: z.string().optional().default(''),
    salesperson: z.string().min(1),
    premium: z.coerce.number().positive(),
    coverageAmount: z.coerce.number().positive(),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
  });
  const id = Number(req.params.id);
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, '保单表单校验失败', parsed.error.flatten());
  }

  const policy = await prisma.policy.update({
    where: { id },
    data: {
      status: parsed.data.status,
      note: parsed.data.note || null,
      salesperson: parsed.data.salesperson,
      premium: parsed.data.premium,
      coverageAmount: parsed.data.coverageAmount,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
    },
  });

  sendOk(res, mapPolicy(policy), '保单已更新');
});

app.delete('/api/admin/policies/:id', authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.policy.delete({ where: { id } });
  sendOk(res, null, '保单已删除');
});

app.get('/api/admin/claims', authMiddleware, async (req, res) => {
  const { page, pageSize, skip } = parsePagination(req.query);
  const status = String(req.query.status || '').trim();
  const keyword = String(req.query.keyword || '').trim();
  const where = {
    ...(status ? { status } : {}),
    ...(keyword
      ? {
          OR: [
            { claimNo: { contains: keyword } },
            { location: { contains: keyword } },
            { customer: { name: { contains: keyword } } },
            { policy: { policyNo: { contains: keyword } } },
          ],
        }
      : {}),
  };

  const [items, total, summary] = await Promise.all([
    prisma.claim.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: pageSize,
      include: { customer: true, policy: true },
    }),
    prisma.claim.count({ where }),
    prisma.claim.groupBy({
      by: ['status'],
      _count: { status: true },
      where,
    }),
  ]);

  sendOk(res, {
    items: items.map((item) => ({
      ...mapClaim(item),
      customerName: item.customer.name,
      phone: item.customer.phone,
      policyNo: item.policy.policyNo,
      premium: toCurrency(item.policy.premium),
    })),
    page,
    pageSize,
    total,
    summary: summary.map((item) => ({
      status: item.status,
      statusLabel: statusLabel('claim', item.status),
      count: item._count.status,
    })),
  });
});

app.patch('/api/admin/claims/:id', authMiddleware, async (req, res) => {
  const schema = z.object({
    status: z.enum(['PENDING', 'PROCESSING', 'APPROVED', 'REJECTED', 'CLOSED']),
    handler: z.string().min(1),
    result: z.string().optional().default(''),
  });
  const id = Number(req.params.id);
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 400, '理赔表单校验失败', parsed.error.flatten());
  }

  const claim = await prisma.claim.update({
    where: { id },
    data: {
      status: parsed.data.status,
      handler: parsed.data.handler,
      result: parsed.data.result || null,
    },
  });

  sendOk(res, mapClaim(claim), '理赔状态已更新');
});

app.delete('/api/admin/claims/:id', authMiddleware, async (req, res) => {
  const id = Number(req.params.id);
  await prisma.claim.delete({ where: { id } });
  sendOk(res, null, '理赔记录已删除');
});

app.get('/api/admin/stats', authMiddleware, async (_req, res) => {
  const months = [];
  const policySeries = [];
  const premiumSeries = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const month = dayjs().subtract(offset, 'month').startOf('month');
    const nextMonth = month.add(1, 'month');
    months.push(month.format('YYYY-MM'));
    const policyMonthCount = await prisma.policy.count({
      where: { createdAt: { gte: month.toDate(), lt: nextMonth.toDate() } },
    });
    const premiumMonth = await prisma.policy.aggregate({
      where: { createdAt: { gte: month.toDate(), lt: nextMonth.toDate() } },
      _sum: { premium: true },
    });
    policySeries.push(policyMonthCount);
    premiumSeries.push(Number(premiumMonth._sum.premium || 0));
  }

  const claimStatusCounts = await prisma.claim.groupBy({
    by: ['status'],
    _count: { status: true },
  });

  const topProducts = await prisma.product.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    include: { policies: true },
  });

  sendOk(res, {
    months,
    policySeries,
    premiumSeries,
    claimStatus: claimStatusCounts.map((item) => ({
      name: statusLabel('claim', item.status),
      value: item._count.status,
    })),
    topProducts: topProducts.map((item) => ({
      name: item.name,
      value: item.policies.length,
    })),
  });
});

app.use((err, _req, res, _next) => {
  logger.error({ err }, '未捕获错误');
  sendError(res, 500, '服务器内部错误');
});

app.listen(port, () => {
  logger.info({ port }, '车险平台后端已启动');
});
