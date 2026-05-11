import React from 'react';
import { Button, Card, Form, Input, Space, Table, Tag, message } from 'antd';
import { api } from '../../api';
import { confirmDelete } from '../../components/DeleteConfirm';
import { LoadingBlock } from '../../components/LoadingBlock';
import { SectionTitle } from '../../components/SectionTitle';

export function CustomerManagePage() {
  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState({ items: [], total: 0 });
  const [params, setParams] = React.useState({ page: 1, pageSize: 10, keyword: '' });

  const load = async (nextParams = params) => {
    setLoading(true);
    try {
      const query = `?page=${nextParams.page}&pageSize=${nextParams.pageSize}&keyword=${encodeURIComponent(nextParams.keyword || '')}`;
      const result = await api.adminCustomers(query);
      setData(result);
      setParams(nextParams);
    } catch (error) {
      message.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => { load(); }, []);

  if (loading) {
    return <LoadingBlock rows={8} />;
  }

  return (
    <div className="page-stack">
      <SectionTitle title="客户管理" subtitle="查看客户信息、标签和车辆数量" />
      <Card className="glass-card">
        <Form layout="inline" onFinish={(values) => load({ ...params, ...values, page: 1 })}>
          <Form.Item name="keyword" label="关键字">
            <Input placeholder="姓名 / 手机 / 标签" style={{ width: 260 }} />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit">筛选</Button>
            <Button onClick={() => load({ ...params, page: 1, keyword: '' })}>重置</Button>
          </Space>
        </Form>
      </Card>
      <Card className="glass-card">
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
            { title: '姓名', dataIndex: 'name' },
            { title: '手机号', dataIndex: 'phone' },
            { title: '证件号', dataIndex: 'idNumber' },
            { title: '客户类型', dataIndex: 'customerType' },
            { title: '标签', dataIndex: 'labels', render: (value) => <Tag>{value}</Tag> },
            { title: '车辆数量', dataIndex: 'vehicleCount' },
            {
              title: '操作',
              render: (_, record) => (
                <Button
                  type="link"
                  danger
                  onClick={() =>
                    confirmDelete({
                      title: '确认删除客户',
                      description: `你正在删除客户 ${record.name}，客户下的车辆、保单和理赔会同步受影响。`,
                      onOk: async () => {
                        await api.deleteCustomer(record.id);
                        message.success('已删除');
                        await load();
                      },
                    })
                  }
                >
                  删除
                </Button>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}

