import React from 'react';
import { Button, Card, Col, Descriptions, Form, Input, Row, Table, Tag, Typography, message } from 'antd';
import { api } from '../api';
import { LoadingBlock } from '../components/LoadingBlock';
import { SectionTitle } from '../components/SectionTitle';
import { statusColor } from '../utils';

export function PolicyPage() {
  const [loading, setLoading] = React.useState(false);
  const [policies, setPolicies] = React.useState([]);
  const [customer, setCustomer] = React.useState(null);
  const [form] = Form.useForm();

  const search = async ({ phone }) => {
    setLoading(true);
    try {
      const result = await api.lookupCustomer(phone);
      setCustomer(result.customer);
      setPolicies(result.policies);
      message.success('已加载客户保单');
    } catch (error) {
      setCustomer(null);
      setPolicies([]);
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-stack">
      <SectionTitle title="保单中心" subtitle="输入手机号即可查看该客户名下的保单与车辆信息" />
      <Card className="glass-card">
        <Form form={form} layout="inline" onFinish={search}>
          <Form.Item name="phone" rules={[{ required: true, message: '请输入手机号' }]}>
            <Input placeholder="请输入手机号，例如 13800000001" style={{ width: 280 }} />
          </Form.Item>
          <Button type="primary" htmlType="submit">查询保单</Button>
        </Form>
      </Card>

      {loading ? (
        <LoadingBlock rows={6} />
      ) : customer ? (
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={8}>
            <Card className="glass-card">
              <Typography.Title level={4}>{customer.name}</Typography.Title>
              <Descriptions column={1} size="small" items={[
                { key: 'phone', label: '手机号', children: customer.phone },
                { key: 'type', label: '客户类型', children: customer.customerType },
                { key: 'labels', label: '客户标签', children: customer.labels },
              ]} />
            </Card>
          </Col>
          <Col xs={24} lg={16}>
            <Card className="glass-card">
              <Table
                rowKey="id"
                columns={[
                  { title: '保单号', dataIndex: 'policyNo' },
                  { title: '车牌号', dataIndex: 'plateNumber' },
                  { title: '产品', dataIndex: 'productName' },
                  { title: '保费', dataIndex: 'premium', render: (value) => `¥${value}` },
                  { title: '状态', dataIndex: 'statusLabel', render: (value) => <Tag color={statusColor(value)}>{value}</Tag> },
                  { title: '到期时间', dataIndex: 'endDate' },
                ]}
                dataSource={policies}
                pagination={false}
              />
            </Card>
          </Col>
        </Row>
      ) : (
        <Card className="glass-card">
          <Typography.Paragraph>请输入手机号查询，系统会从真实数据库返回客户与保单数据。</Typography.Paragraph>
        </Card>
      )}
    </div>
  );
}

