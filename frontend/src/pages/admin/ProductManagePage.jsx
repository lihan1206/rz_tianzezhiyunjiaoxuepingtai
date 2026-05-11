import React from 'react';
import { Button, Card, Col, Form, Input, Modal, Row, Select, Space, Table, Tag, message } from 'antd';
import { api } from '../../api';
import { confirmDelete } from '../../components/DeleteConfirm';
import { LoadingBlock } from '../../components/LoadingBlock';
import { SectionTitle } from '../../components/SectionTitle';
import { statusColor } from '../../utils';

const statusOptions = [
  { label: '上架', value: 'ACTIVE' },
  { label: '下架', value: 'INACTIVE' },
];

export function ProductManagePage() {
  const [loading, setLoading] = React.useState(true);
  const [items, setItems] = React.useState([]);
  const [form] = Form.useForm();

  const load = async () => {
    setLoading(true);
    try {
      setItems(await api.adminProducts());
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
      title: record ? '编辑产品' : '新增产品',
      width: 720,
      centered: true,
      okText: '保存',
      cancelText: '取消',
      content: (
        <Form layout="vertical" form={form} style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="name" label="产品名称" rules={[{ required: true, message: '请输入产品名称' }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="category" label="产品分类" rules={[{ required: true, message: '请输入产品分类' }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="coverageAmount" label="保额" rules={[{ required: true, message: '请输入保额' }]}><Input type="number" /></Form.Item></Col>
            <Col span={12}><Form.Item name="premiumRate" label="费率" rules={[{ required: true, message: '请输入费率' }]}><Input type="number" step="0.0001" /></Form.Item></Col>
            <Col span={12}><Form.Item name="deductible" label="免赔额" rules={[{ required: true, message: '请输入免赔额' }]}><Input type="number" /></Form.Item></Col>
            <Col span={12}><Form.Item name="status" label="状态"><Select options={statusOptions} /></Form.Item></Col>
            <Col span={12}><Form.Item name="sortOrder" label="排序" rules={[{ required: true, message: '请输入排序' }]}><Input type="number" /></Form.Item></Col>
            <Col span={24}><Form.Item name="description" label="描述" rules={[{ required: true, message: '请输入描述' }]}><Input.TextArea rows={4} /></Form.Item></Col>
          </Row>
        </Form>
      ),
      onOk: async () => {
        const values = await form.validateFields();
        if (record) {
          await api.updateProduct(record.id, values);
        } else {
          await api.createProduct(values);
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
      <SectionTitle title="产品管理" subtitle="管理车险产品、费率和展示顺序" extra={<Button type="primary" onClick={() => openForm()}>新增产品</Button>} />
      <Card className="glass-card">
        <Table
          rowKey="id"
          dataSource={items}
          columns={[
            { title: '产品名称', dataIndex: 'name' },
            { title: '分类', dataIndex: 'category' },
            { title: '保额', dataIndex: 'coverageAmount', render: (value) => `¥${value}` },
            { title: '费率', dataIndex: 'premiumRate' },
            { title: '免赔额', dataIndex: 'deductible', render: (value) => `¥${value}` },
            { title: '状态', dataIndex: 'statusLabel', render: (value) => <Tag color={statusColor(value)}>{value}</Tag> },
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
                        title: '确认删除产品',
                        description: `你正在删除产品 ${record.name}，该操作会影响后续报价和保单创建。`,
                        onOk: async () => {
                          await api.deleteProduct(record.id);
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
