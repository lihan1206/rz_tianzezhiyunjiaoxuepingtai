import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const adminPassword = await bcrypt.hash('123456', 10);

const customers = [
  {
    name: '张海峰',
    phone: '13800000001',
    idNumber: '310101198801010011',
    customerType: '个人客户',
    labels: '新客,高频咨询',
  },
  {
    name: '李静',
    phone: '13800000002',
    idNumber: '310101198910223322',
    customerType: '个人客户',
    labels: '续保客户,家庭用车',
  },
  {
    name: '王志远',
    phone: '13800000003',
    idNumber: '310101197912120045',
    customerType: '个人客户',
    labels: '高价值客户,商务用车',
  },
  {
    name: '晨光物流有限公司',
    phone: '13800000004',
    idNumber: '91310110MA1K8KQ21A',
    customerType: '企业客户',
    labels: '车队客户,批量投保',
  },
  {
    name: '上海天澜贸易有限公司',
    phone: '13800000005',
    idNumber: '91310115MA1KN3Q11B',
    customerType: '企业客户',
    labels: '老客,理赔记录良好',
  },
];

const products = [
  {
    name: '智行尊享版',
    category: '商业险',
    coverageAmount: '5000000.00',
    premiumRate: '0.0280',
    deductible: '500.00',
    status: 'ACTIVE',
    description: '适合家庭私家车，提供更完整的商业保障和增值服务。',
    sortOrder: 1,
  },
  {
    name: '城市安心版',
    category: '交强险+商业险',
    coverageAmount: '3000000.00',
    premiumRate: '0.0245',
    deductible: '1000.00',
    status: 'ACTIVE',
    description: '适合通勤车辆，兼顾价格与基础保障。',
    sortOrder: 2,
  },
  {
    name: '轻享经济版',
    category: '商业险',
    coverageAmount: '2000000.00',
    premiumRate: '0.0195',
    deductible: '1500.00',
    status: 'ACTIVE',
    description: '适合高龄车辆和预算敏感用户，投保成本更低。',
    sortOrder: 3,
  },
];

const faqs = [
  ['投保', '多久可以完成投保？', '资料齐全后，一般 5 到 10 分钟即可完成线上投保申请。'],
  ['投保', '如何查看保单详情？', '在保单中心输入手机号或车牌号即可查询保单详情和到期时间。'],
  ['理赔', '理赔需要哪些材料？', '通常需要报案信息、事故照片、驾驶证、行驶证和相关损失证明。'],
  ['理赔', '理赔进度多久能更新？', '理赔受理后会根据审核状态实时更新，您可在理赔服务页查看。'],
  ['保单', '可以批改联系地址吗？', '可以，管理员审核通过后即可完成保单批改。'],
  ['产品', '商业险保额可以自定义吗？', '部分产品支持自定义保额，系统会同步更新报价。'],
];

async function upsertCustomer(customer) {
  return prisma.customer.upsert({
    where: { phone: customer.phone },
    update: customer,
    create: customer,
  });
}

async function main() {
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: { passwordHash: adminPassword, name: '系统管理员', role: 'ADMIN' },
    create: {
      username: 'admin',
      passwordHash: adminPassword,
      name: '系统管理员',
      role: 'ADMIN',
    },
  });

  const customerRows = [];
  for (const customer of customers) {
    customerRows.push(await upsertCustomer(customer));
  }

  const vehicleRows = [];
  for (let index = 0; index < customerRows.length; index += 1) {
    const customer = customerRows[index];
    const vehicle = await prisma.vehicle.upsert({
      where: { plateNumber: `沪A${String(2000 + index).padStart(4, '0')}` },
      update: {
        customerId: customer.id,
        brand: ['特斯拉', '比亚迪', '宝马', '东风', '丰田'][index],
        model: ['Model 3', '汉', '5系', '天龙', '凯美瑞'][index],
        usageYears: [2, 4, 6, 3, 5][index],
        annualMileage: [18000, 12000, 25000, 40000, 16000][index],
      },
      create: {
        customerId: customer.id,
        plateNumber: `沪A${String(2000 + index).padStart(4, '0')}`,
        vin: `VIN202600000${index + 1}`,
        brand: ['特斯拉', '比亚迪', '宝马', '东风', '丰田'][index],
        model: ['Model 3', '汉', '5系', '天龙', '凯美瑞'][index],
        usageYears: [2, 4, 6, 3, 5][index],
        annualMileage: [18000, 12000, 25000, 40000, 16000][index],
      },
    });
    vehicleRows.push(vehicle);
  }

  const productRows = [];
  for (const product of products) {
    productRows.push(
      await prisma.product.upsert({
        where: { name: product.name },
        update: product,
        create: product,
      }),
    );
  }

  const quoteSamples = [
    {
      customerId: customerRows[0].id,
      customerName: customerRows[0].name,
      phone: customerRows[0].phone,
      plateNumber: vehicleRows[0].plateNumber,
      vehicleBrand: vehicleRows[0].brand,
      vehicleModel: vehicleRows[0].model,
      usageYears: vehicleRows[0].usageYears,
      city: '上海',
      productId: productRows[0].id,
      productName: productRows[0].name,
    estimatePremium: '8260.00',
      status: 'ORDERED',
    },
    {
      customerId: customerRows[1].id,
      customerName: customerRows[1].name,
      phone: customerRows[1].phone,
      plateNumber: vehicleRows[1].plateNumber,
      vehicleBrand: vehicleRows[1].brand,
      vehicleModel: vehicleRows[1].model,
      usageYears: vehicleRows[1].usageYears,
      city: '杭州',
      productId: productRows[1].id,
      productName: productRows[1].name,
    estimatePremium: '5120.00',
      status: 'PENDING',
    },
  ];

  for (const quote of quoteSamples) {
    const exists = await prisma.quote.findFirst({
      where: {
        phone: quote.phone,
        plateNumber: quote.plateNumber,
        productId: quote.productId,
      },
    });
    if (!exists) {
      await prisma.quote.create({ data: quote });
    }
  }

  const policySamples = [
    {
      policyNo: 'POL20260001',
      customerId: customerRows[0].id,
      vehicleId: vehicleRows[0].id,
      productId: productRows[0].id,
      premium: '8260.00',
      coverageAmount: '5000000.00',
      startDate: new Date('2026-01-02T00:00:00.000Z'),
      endDate: new Date('2027-01-01T23:59:59.000Z'),
      status: 'ACTIVE',
      salesperson: '陈经理',
      note: '自动续保客户',
    },
    {
      policyNo: 'POL20260002',
      customerId: customerRows[1].id,
      vehicleId: vehicleRows[1].id,
      productId: productRows[1].id,
      premium: '5120.00',
      coverageAmount: '3000000.00',
      startDate: new Date('2026-02-01T00:00:00.000Z'),
      endDate: new Date('2027-01-31T23:59:59.000Z'),
      status: 'ACTIVE',
      salesperson: '周顾问',
      note: '家庭用车',
    },
    {
      policyNo: 'POL20260003',
      customerId: customerRows[2].id,
      vehicleId: vehicleRows[2].id,
      productId: productRows[0].id,
      premium: '10880.00',
      coverageAmount: '5000000.00',
      startDate: new Date('2025-12-10T00:00:00.000Z'),
      endDate: new Date('2026-12-09T23:59:59.000Z'),
      status: 'ACTIVE',
      salesperson: '王主管',
      note: '商务用车',
    },
    {
      policyNo: 'POL20260004',
      customerId: customerRows[3].id,
      vehicleId: vehicleRows[3].id,
      productId: productRows[2].id,
      premium: '19800.00',
      coverageAmount: '2000000.00',
      startDate: new Date('2026-03-01T00:00:00.000Z'),
      endDate: new Date('2027-02-28T23:59:59.000Z'),
      status: 'PENDING',
      salesperson: '刘经理',
      note: '车队批量保单',
    },
    {
      policyNo: 'POL20260005',
      customerId: customerRows[4].id,
      vehicleId: vehicleRows[4].id,
      productId: productRows[1].id,
      premium: '7480.00',
      coverageAmount: '3000000.00',
      startDate: new Date('2025-05-01T00:00:00.000Z'),
      endDate: new Date('2026-04-30T23:59:59.000Z'),
      status: 'EXPIRED',
      salesperson: '赵顾问',
      note: '历史保单',
    },
  ];

  for (const policy of policySamples) {
    await prisma.policy.upsert({
      where: { policyNo: policy.policyNo },
      update: policy,
      create: policy,
    });
  }

  const policyRows = await prisma.policy.findMany({ orderBy: { id: 'asc' } });

  const claims = [
    {
      claimNo: 'CLM20260001',
      customerId: customerRows[0].id,
      policyId: policyRows[0].id,
      accidentDate: new Date('2026-04-18T00:00:00.000Z'),
      location: '上海市浦东新区',
      description: '右前门轻微剐蹭，已拍照留存。',
      estimatedLoss: '1800.00',
      status: 'PROCESSING',
      handler: '孙理赔员',
      result: null,
    },
    {
      claimNo: 'CLM20260002',
      customerId: customerRows[1].id,
      policyId: policyRows[1].id,
      accidentDate: new Date('2026-04-03T00:00:00.000Z'),
      location: '杭州市滨江区',
      description: '后杠碰擦，双方协商一致。',
      estimatedLoss: '3200.00',
      status: 'APPROVED',
      handler: '孙理赔员',
      result: '已完成定损，等待赔付。',
    },
    {
      claimNo: 'CLM20260003',
      customerId: customerRows[3].id,
      policyId: policyRows[3].id,
      accidentDate: new Date('2026-03-21T00:00:00.000Z'),
      location: '苏州市工业园区',
      description: '车队车辆发生追尾，责任清晰。',
      estimatedLoss: '12800.00',
      status: 'PENDING',
      handler: '赵理赔员',
      result: null,
    },
  ];

  for (const claim of claims) {
    await prisma.claim.upsert({
      where: { claimNo: claim.claimNo },
      update: claim,
      create: claim,
    });
  }

  for (const faq of faqs) {
    const [category, question, answer] = faq;
    await prisma.faq.upsert({
      where: { question },
      update: { category, question, answer },
      create: { category, question, answer },
    });
  }
}

main()
  .catch((error) => {
    console.error('种子数据初始化失败:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
