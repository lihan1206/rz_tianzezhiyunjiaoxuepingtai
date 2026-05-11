import React from 'react';
import { Button, Card, Col, Form, Input, Row, Select, Space, Table, Typography, message } from 'antd';
import { api } from '../api';
import { LoadingBlock } from '../components/LoadingBlock';
import { SectionTitle } from '../components/SectionTitle';
import { formatDateTime } from '../utils';

export function QuotePage() {
  const [loading, setLoading] = React.useState(true);
  const [products, setProducts] = React.useState([]);
  const [quotes, setQuotes] = React.useState([]);
  const [submitting, setSubmitting] = React.useState(false);
  const [form] = Form.useForm();

  React.useEffect(() => {
    const load = async () => {
      try {
        const [productList, overview] = await Promise.all([api.products(), api.overview()]);
        setProducts(productList);
        setQuotes(overview.recentPolicies || []);
        form.setFieldValue('productId', productList[0]?.id);
      } catch (error) {
        message.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [form]);

  const onFinish = async (values) => {
    setSubmitting(true);
    try {
      await api.quote(values);
      message.success('报价已提交，系统已生成报价单');
      form.resetFields(['customerName', 'phone', 'plateNumber', 'vehicleBrand', 'vehicleModel', 'usageYears', 'city']);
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
      <SectionTitle title="在线报价" subtitle="填写车辆与客户信息，系统将根据产品规则计算预估保费" />
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card className="glass-card">
            <Form layout="vertical" form={form} onFinish={onFinish}>
              <Row gutter={16}>
                <Col xs={24} md={12}><Form.Item name="customerName" label="客户姓名" rules={[{ required: true, message: '请输入客户姓名' }]}><Input /></Form.Item></Col>
                <Col xs={24} md={12}><Form.Item name="phone" label="手机号" rules={[{ required: true, message: '请输入手机号' }]}><Input /></Form.Item></Col>
                <Col xs={24} md={12}><Form.Item name="plateNumber" label="车牌号" rules={[{ required: true, message: '请输入车牌号' }]}><Input /></Form.Item></Col>
                <Col xs={24} md={12}><Form.Item name="city" label="城市" rules={[{ required: true, message: '请输入城市' }]}><Input /></Form.Item></Col>
                <Col xs={24} md={8}><Form.Item name="vehicleBrand" label="品牌" rules={[{ required: true, message: '请输入品牌' }]}><Input /></Form.Item></Col>
                <Col xs={24} md={8}><Form.Item name="vehicleModel" label="车型" rules={[{ required: true, message: '请输入车型' }]}><Input /></Form.Item></Col>
                <Col xs={24} md={8}><Form.Item name="usageYears" label="使用年限" rules={[{ required: true, message: '请输入使用年限' }]}><Input type="number" min={0} /></Form.Item></Col>
                <Col xs={24} md={12}>
                  <Form.Item name="productId" label="投保产品" rules={[{ required: true, message: '请选择产品' }]}>
                    <Select options={products.map((item) => ({ label: `${item.name} - ¥${item.coverageAmount}`, value: item.id }))} />
                  </Form.Item>
                </Col>
              </Row>
              <Space>
                <Button type="primary" htmlType="submit" loading={submitting}>生成报价</Button>
                <Button onClick={() => form.resetFields()}>清空</Button>
              </Space>
            </Form>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card className="glass-card">
            <Typography.Title level={4}>最新保单记录</Typography.Title>
            <Table
              size="small"
              pagination={false}
              rowKey="policyNo"
              columns={[
                { title: '保单号', dataIndex: 'policyNo' },
                { title: '客户', dataIndex: 'customerName' },
                { title: '时间', dataIndex: 'createdAt', render: formatDateTime },
              ]}
              dataSource={quotes}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}

