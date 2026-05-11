import React from 'react';
import { Button, Card, Form, Input, Select, Space, Table, Tag, message } from 'antd';
import { api } from '../../api';
import { confirmDelete } from '../../components/DeleteConfirm';
import { LoadingBlock } from '../../components/LoadingBlock';
import { SectionTitle } from '../../components/SectionTitle';
import { statusColor } from '../../utils';

const statusOptions = [
  { label: '待审核', value: 'PENDING' },
  { label: '处理中', value: 'PROCESSING' },
  { label: '已通过', value: 'APPROVED' },
  { label: '已拒绝', value: 'REJECTED' },
  { label: '已结案', value: 'CLOSED' },
];

export function ClaimManagePage() {
  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState({ items: [], summary: [], total: 0 });
  const [params, setParams] = React.useState({ page: 1, pageSize: 10, status: '', keyword: '' });

  const load = async (nextParams = params) => {
    setLoading(true);
    try {
      const query = `?page=${nextParams.page}&pageSize=${nextParams.pageSize}&status=${encodeURIComponent(nextParams.status || '')}&keyword=${encodeURIComponent(nextParams.keyword || '')}`;
      const result = await api.adminClaims(query);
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
      <SectionTitle title="理赔审核" subtitle="支持审核状态更新和删除，删除弹窗使用独立 UI 设计" />
      <Card className="glass-card">
        <Form layout="inline" onFinish={(values) => load({ ...params, ...values, page: 1 })}>
          <Form.Item name="status" label="状态">
            <Select style={{ width: 180 }} allowClear options={statusOptions} placeholder="全部状态" />
          </Form.Item>
          <Form.Item name="keyword" label="关键字">
            <Input placeholder="理赔号 / 客户 / 保单" style={{ width: 240 }} />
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
            { title: '理赔号', dataIndex: 'claimNo' },
            { title: '客户', dataIndex: 'customerName' },
            { title: '保单号', dataIndex: 'policyNo' },
            { title: '状态', dataIndex: 'statusLabel', render: (value) => <Tag color={statusColor(value)}>{value}</Tag> },
            { title: '损失', dataIndex: 'estimatedLoss', render: (value) => `¥${value}` },
            {
              title: '操作',
              render: (_, record) => (
                <Space>
                  <Button
                    type="link"
                    onClick={async () => {
                      const nextStatus = record.status === 'PENDING' ? 'PROCESSING' : 'APPROVED';
                      await api.updateClaim(record.id, { status: nextStatus, handler: '后台审核员', result: '已完成审核处理' });
                      message.success('状态已更新');
                      await load();
                    }}
                  >
                    快速处理
                  </Button>
                  <Button
                    type="link"
                    danger
                    onClick={() =>
                      confirmDelete({
                        title: '确认删除理赔记录',
                        description: `你正在删除理赔单 ${record.claimNo}，删除后不可恢复。`,
                        onOk: async () => {
                          await api.deleteClaim(record.id);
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

