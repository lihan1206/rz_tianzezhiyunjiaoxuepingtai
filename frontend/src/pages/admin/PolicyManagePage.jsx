import React from 'react';
import { Button, Card, Col, Form, Input, Modal, Row, Select, Space, Table, Tag, message } from 'antd';
import { api } from '../../api';
import { confirmDelete } from '../../components/DeleteConfirm';
import { LoadingBlock } from '../../components/LoadingBlock';
import { SectionTitle } from '../../components/SectionTitle';
import { statusColor } from '../../utils';

const statusOptions = [
  { label: '生效中', value: 'ACTIVE' },
  { label: '待生效', value: 'PENDING' },
  { label: '已过期', value: 'EXPIRED' },
  { label: '已退保', value: 'SURRENDERED' },
];

export function PolicyManagePage() {
  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState({ items: [], summary: [], total: 0 });
  const [params, setParams] = React.useState({ page: 1, pageSize: 10, status: '', keyword: '' });
  const [form] = Form.useForm();

  const load = async (nextParams = params) => {
    setLoading(true);
    try {
      const query = `?page=${nextParams.page}&pageSize=${nextParams.pageSize}&status=${encodeURIComponent(nextParams.status || '')}&keyword=${encodeURIComponent(nextParams.keyword || '')}`;
      const result = await api.adminPolicies(query);
      setData(result);
      setParams(nextParams);
    } catch (error) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => { load(); }, []);

  const openForm = (record = null) => {
    form.resetFields();
    form.setFieldsValue(record || { status: 'ACTIVE' });
    Modal.confirm({
      title: record ? '编辑保单' : '新增保单',
      width: 720,
      centered: true,
      okText: '保存',
      cancelText: '取消',
      content: (
        <Form layout="vertical" form={form} style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="customerPhone" label="客户手机号" rules={[{ required: true, message: '请输入手机号' }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="plateNumber" label="车牌号" rules={[{ required: true, message: '请输入车牌号' }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="productId" label="产品编号" rules={[{ required: true, message: '请输入产品编号' }]}><Input type="number" /></Form.Item></Col>
            <Col span={12}><Form.Item name="status" label="状态"><Select options={statusOptions} /></Form.Item></Col>
            <Col span={12}><Form.Item name="premium" label="保费" rules={[{ required: true, message: '请输入保费' }]}><Input type="number" /></Form.Item></Col>
            <Col span={12}><Form.Item name="coverageAmount" label="保额" rules={[{ required: true, message: '请输入保额' }]}><Input type="number" /></Form.Item></Col>
            <Col span={12}><Form.Item name="startDate" label="起保日期" rules={[{ required: true, message: '请输入起保日期' }]}><Input type="date" /></Form.Item></Col>
            <Col span={12}><Form.Item name="endDate" label="终保日期" rules={[{ required: true, message: '请输入终保日期' }]}><Input type="date" /></Form.Item></Col>
            <Col span={24}><Form.Item name="salesperson" label="业务员" rules={[{ required: true, message: '请输入业务员' }]}><Input /></Form.Item></Col>
            <Col span={24}><Form.Item name="note" label="备注"><Input.TextArea rows={3} /></Form.Item></Col>
          </Row>
        </Form>
      ),
      onOk: async () => {
        const values = await form.validateFields();
        if (record) {
          await api.updatePolicy(record.id, values);
        } else {
          await api.createPolicy(values);
        }
        message.success('保存成功');
        await load();
      },
    });
  };

  if (loading) {
    return <LoadingBlock rows={8} />;
  }

  return (
    <div className="page-stack">
      <SectionTitle title="保单管理" subtitle="支持筛选、编辑、新增和删除，删除前会弹出中文确认弹窗" extra={<Button type="primary" onClick={() => openForm()}>新增保单</Button>} />
      <Card className="glass-card">
        <Form layout="inline" onFinish={(values) => load({ ...params, ...values, page: 1 })}>
          <Form.Item name="status" label="状态">
            <Select style={{ width: 180 }} allowClear options={statusOptions} placeholder="全部状态" />
          </Form.Item>
          <Form.Item name="keyword" label="关键字">
            <Input placeholder="保单号 / 客户 / 车牌" style={{ width: 240 }} />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">筛选</Button>
            <Button onClick={() => load({ ...params, page: 1, status: '', keyword: '' })}>重置</Button>
          </Space>
        </Form>
      </Card>
      <Card className="glass-card">
        <Space wrap style={{ marginBottom: 16 }}>
          {data.summary.map((item) => (
            <Tag key={item.status} color={statusColor(item.statusLabel)}>{item.statusLabel}：{item.count}</Tag>
          ))}
        </Space>
        <Table
          rowKey="id"
          dataSource={data.items}
          pagination={{
            current: params.page,
            pageSize: params.pageSize,
            total: data.total,
            onChange: (page, pageSize) => load({ ...params, page, pageSize }),
          }}
          columns={[
            { title: '保单号', dataIndex: 'policyNo' },
            { title: '客户', dataIndex: 'customerName' },
            { title: '车牌', dataIndex: 'plateNumber' },
            { title: '产品', dataIndex: 'productName' },
            { title: '状态', dataIndex: 'statusLabel', render: (value) => <Tag color={statusColor(value)}>{value}</Tag> },
            { title: '保费', dataIndex: 'premium', render: (value) => `¥${value}` },
            {
              title: '操作',
              render: (_, record) => (
                <Space>
                  <Button type="link" onClick={() => openForm(record)}>编辑</Button>
                  <Button
                    type="link"
                    danger
                    onClick={() =>
                      confirmDelete({
                        title: '确认删除保单',
                        description: `你正在删除保单 ${record.policyNo}，该操作会同步移除关联数据。`,
                        onOk: async () => {
                          await api.deletePolicy(record.id);
                          message.success('已删除');
                          await load();
                        },
                      })
                    }
                  >
                    删除
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
