import React from 'react';
import { Button, Card, Col, Form, Input, Row, Select, Table, Tag, Typography, message } from 'antd';
import { api } from '../api';
import { LoadingBlock } from '../components/LoadingBlock';
import { SectionTitle } from '../components/SectionTitle';
import { statusColor } from '../utils';

export function ClaimPage() {
  const [loading, setLoading] = React.useState(false);
  const [policies, setPolicies] = React.useState([]);
  const [claims, setClaims] = React.useState([]);
  const [form] = Form.useForm();

  const load = async (phone) => {
    setLoading(true);
    try {
      const [policyList, claimList] = await Promise.all([api.customerPolicies(phone), api.customerClaims(phone)]);
      setPolicies(policyList);
      setClaims(claimList);
    } catch (error) {
      message.error(error.message);
      setPolicies([]);
      setClaims([]);
    } finally {
      setLoading(false);
    }
  };

  const submitClaim = async (values) => {
    try {
      await api.claim(values);
      message.success('理赔申请已提交');
      form.resetFields(['accidentDate', 'location', 'description', 'estimatedLoss']);
      await load(values.phone);
    } catch (error) {
      message.error(error.message);
    }
  };

  return (
    <div className="page-stack">
      <SectionTitle title="理赔服务" subtitle="先查询保单，再提交事故信息与预计损失" />
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={10}>
          <Card className="glass-card">
            <Typography.Title level={4}>查询保单</Typography.Title>
            <Form layout="vertical" onFinish={({ phone }) => load(phone)}>
              <Form.Item name="phone" label="手机号" rules={[{ required: true, message: '请输入手机号' }]}>
                <Input placeholder="请输入手机号" />
              </Form.Item>
              <Button type="primary" htmlType="submit">加载保单</Button>
            </Form>
          </Card>
          <Card className="glass-card" style={{ marginTop: 16 }}>
            <Typography.Title level={4}>提交理赔</Typography.Title>
            <Form layout="vertical" form={form} onFinish={submitClaim} initialValues={{ phone: '', policyNo: '' }}>
              <Row gutter={16}>
                <Col span={12}><Form.Item name="phone" label="手机号" rules={[{ required: true, message: '请输入手机号' }]}><Input /></Form.Item></Col>
                <Col span={12}><Form.Item name="policyNo" label="保单号" rules={[{ required: true, message: '请输入保单号' }]}><Input /></Form.Item></Col>
                <Col span={12}><Form.Item name="accidentDate" label="事故日期" rules={[{ required: true, message: '请选择事故日期' }]}><Input type="date" /></Form.Item></Col>
                <Col span={12}><Form.Item name="estimatedLoss" label="预计损失" rules={[{ required: true, message: '请输入预计损失' }]}><Input type="number" min={0} /></Form.Item></Col>
                <Col span={24}><Form.Item name="location" label="事故地点" rules={[{ required: true, message: '请输入事故地点' }]}><Input /></Form.Item></Col>
                <Col span={24}><Form.Item name="description" label="事故说明" rules={[{ required: true, message: '请输入事故说明' }]}><Input.TextArea rows={4} /></Form.Item></Col>
              </Row>
              <Button type="primary" htmlType="submit">提交理赔</Button>
            </Form>
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          {loading ? (
            <LoadingBlock rows={8} />
          ) : (
            <>
              <Card className="glass-card">
                <Typography.Title level={4}>可理赔保单</Typography.Title>
                <Table
                  size="small"
                  rowKey="id"
                  pagination={false}
                  dataSource={policies}
                  columns={[
                    { title: '保单号', dataIndex: 'policyNo' },
                    { title: '产品', dataIndex: 'productName' },
                    { title: '状态', dataIndex: 'statusLabel', render: (value) => <Tag color={statusColor(value)}>{value}</Tag> },
                    { title: '保费', dataIndex: 'premium', render: (value) => `¥${value}` },
                  ]}
                />
              </Card>
              <Card className="glass-card" style={{ marginTop: 16 }}>
                <Typography.Title level={4}>理赔记录</Typography.Title>
                <Table
                  size="small"
                  rowKey="id"
                  pagination={false}
                  dataSource={claims}
                  columns={[
                    { title: '理赔号', dataIndex: 'claimNo' },
                    { title: '保单号', dataIndex: 'policyNo' },
                    { title: '状态', dataIndex: 'statusLabel', render: (value) => <Tag color={statusColor(value)}>{value}</Tag> },
                    { title: '预计损失', dataIndex: 'estimatedLoss', render: (value) => `¥${value}` },
                  ]}
                />
              </Card>
            </>
          )}
        </Col>
      </Row>
    </div>
  );
}

