import React from 'react';
import { Button, Card, Col, Descriptions, Divider, Form, Input, Result, Row, Select, Space, Statistic, Tag, Typography, message } from 'antd';
import { ArrowRightOutlined, ThunderboltOutlined, SafetyCertificateOutlined, FormOutlined } from '@ant-design/icons';
import { api } from '../api';
import { formatMoney, statusColor } from '../utils';
import { LoadingBlock } from '../components/LoadingBlock';
import { SectionTitle } from '../components/SectionTitle';
import { Link } from 'react-router-dom';

export function HomePage() {
  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState(null);
  const [form] = Form.useForm();
  const [quoteResult, setQuoteResult] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [products, setProducts] = React.useState([]);
  const premiumIncome = data?.metrics?.find((item) => item.label === '保费收入')?.value ?? 0;

  React.useEffect(() => {
    const load = async () => {
      try {
        const [overview, productList] = await Promise.all([api.overview(), api.products()]);
        setData(overview);
        setProducts(productList);
      } catch (error) {
        message.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const onQuote = async (values) => {
    setSubmitting(true);
    try {
      const result = await api.quote(values);
      setQuoteResult(result);
      message.success('报价结果已生成');
    } catch (error) {
      message.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingBlock rows={8} />;
  }

  return (
    <div className="page-stack">
      <section className="hero-card">
        <Row gutter={[24, 24]} align="middle">
          <Col xs={24} lg={14}>
            <Space direction="vertical" size={20} style={{ width: '100%' }}>
              <Tag color="blue" style={{ width: 'fit-content' }}>车险业务教学与管理平台</Tag>
              <Typography.Title style={{ margin: 0, color: '#fff' }}>
                让投保、保单、理赔和统计管理在一个页面体系里流转
              </Typography.Title>
              <Typography.Paragraph style={{ color: 'rgba(255,255,255,0.82)', fontSize: 16, maxWidth: 760 }}>
                首页、报价、保单中心、理赔服务和后台管理全部接入真实数据库。你可以直接查询数据、创建报价、提交理赔，并在管理端完成审核与统计查看。
              </Typography.Paragraph>
              <Space wrap>
                <Link to="/quote">
                  <Button type="primary" size="large" icon={<ThunderboltOutlined />}>立即报价</Button>
                </Link>
                <Link to="/policies">
                  <Button size="large" icon={<SafetyCertificateOutlined />}>查询保单</Button>
                </Link>
                <Link to="/claims">
                  <Button size="large" icon={<FormOutlined />}>提交理赔</Button>
                </Link>
              </Space>
            </Space>
          </Col>
          <Col xs={24} lg={10}>
            <Card className="glass-card hero-side">
              <Row gutter={[16, 16]}>
                {data.metrics.slice(0, 4).map((item) => (
                  <Col span={12} key={item.label}>
                    <Statistic title={item.label} value={item.value} valueStyle={{ color: item.color }} />
                  </Col>
                ))}
              </Row>
              <Divider style={{ margin: '20px 0' }} />
              <Typography.Text type="secondary">系统当前保费收入</Typography.Text>
              <div className="hero-money">{formatMoney(premiumIncome)}</div>
            </Card>
          </Col>
        </Row>
      </section>

      <section>
        <SectionTitle title="热门产品" subtitle="全部来自数据库的真实产品记录" />
        <Row gutter={[16, 16]}>
          {products.map((product) => (
            <Col xs={24} md={8} key={product.id}>
              <Card
                className="glass-card product-card"
                title={product.name}
                extra={<Tag color={statusColor(product.statusLabel)}>{product.statusLabel}</Tag>}
              >
                <Typography.Paragraph>{product.description}</Typography.Paragraph>
                <Descriptions size="small" column={1} items={[
                  { key: 'category', label: '产品类型', children: product.category },
                  { key: 'coverage', label: '参考保额', children: `¥${product.coverageAmount}` },
                  { key: 'rate', label: '费率', children: product.premiumRate },
                  { key: 'deductible', label: '免赔额', children: `¥${product.deductible}` },
                ]} />
              </Card>
            </Col>
          ))}
        </Row>
      </section>

      <section>
        <SectionTitle title="快速报价" subtitle="填写信息后，系统会从数据库中的产品与规则生成报价结果" />
        <Card className="glass-card">
          <Form layout="vertical" form={form} onFinish={onQuote} initialValues={{ productId: products[0]?.id }}>
            <Row gutter={16}>
              <Col xs={24} md={8}>
                <Form.Item label="客户姓名" name="customerName" rules={[{ required: true, message: '请输入客户姓名' }]}>
                  <Input placeholder="请输入客户姓名" />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="手机号" name="phone" rules={[{ required: true, message: '请输入手机号' }]}>
                  <Input placeholder="请输入手机号" />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="车牌号" name="plateNumber" rules={[{ required: true, message: '请输入车牌号' }]}>
                  <Input placeholder="请输入车牌号" />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="品牌" name="vehicleBrand" rules={[{ required: true, message: '请输入品牌' }]}>
                  <Input placeholder="例如：特斯拉" />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="车型" name="vehicleModel" rules={[{ required: true, message: '请输入车型' }]}>
                  <Input placeholder="例如：Model 3" />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="使用年限" name="usageYears" rules={[{ required: true, message: '请输入使用年限' }]}>
                  <Input type="number" min={0} />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="城市" name="city" rules={[{ required: true, message: '请输入城市' }]}>
                  <Input placeholder="例如：上海" />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="投保产品" name="productId" rules={[{ required: true, message: '请选择产品' }]}>
                  <Select
                    options={products.map((item) => ({ label: `${item.name} / ¥${item.coverageAmount}`, value: item.id }))}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Space>
              <Button type="primary" htmlType="submit" loading={submitting}>
                生成报价
              </Button>
              <Button onClick={() => form.resetFields()}>重置</Button>
            </Space>
          </Form>
          {quoteResult ? (
            <Card style={{ marginTop: 24 }} bordered>
              <Result
                status="success"
                title="报价已生成"
                subTitle={`报价编号：${quoteResult.quote.id}，状态：${quoteResult.quote.statusLabel}`}
              />
              <Descriptions column={2} bordered size="small" items={[
                { key: 'name', label: '客户姓名', children: quoteResult.quote.customerName },
                { key: 'phone', label: '手机号', children: quoteResult.quote.phone },
                { key: 'plate', label: '车牌号', children: quoteResult.quote.plateNumber },
                { key: 'product', label: '投保产品', children: quoteResult.product.name },
                { key: 'premium', label: '预估保费', children: `¥${quoteResult.quote.estimatePremium}` },
                { key: 'city', label: '投保城市', children: quoteResult.quote.city },
              ]} />
            </Card>
          ) : null}
        </Card>
      </section>

      <section>
        <SectionTitle title="帮助入口" subtitle="常见问题、保单查询和理赔入口都可以直达" />
        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card className="glass-card action-card">
              <SafetyCertificateOutlined className="action-icon" />
              <Typography.Title level={4}>保单中心</Typography.Title>
              <Typography.Paragraph>输入手机号即可查询当前保单与到期时间。</Typography.Paragraph>
              <Link to="/policies">前往保单中心</Link>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="glass-card action-card">
              <SafetyCertificateOutlined className="action-icon" />
              <Typography.Title level={4}>理赔服务</Typography.Title>
              <Typography.Paragraph>提交事故信息后，系统会生成真实理赔记录。</Typography.Paragraph>
              <Link to="/claims">前往理赔服务</Link>
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="glass-card action-card">
              <ArrowRightOutlined className="action-icon" />
              <Typography.Title level={4}>后台管理</Typography.Title>
              <Typography.Paragraph>管理员可登录查看保单、理赔和统计数据。</Typography.Paragraph>
              <Link to="/admin/login">前往后台登录</Link>
            </Card>
          </Col>
        </Row>
      </section>
    </div>
  );
}
