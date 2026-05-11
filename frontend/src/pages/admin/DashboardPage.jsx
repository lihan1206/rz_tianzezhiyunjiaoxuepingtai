import React from 'react';
import { Card, Col, Row, Statistic, Table, Tag, Typography } from 'antd';
import { api } from '../../api';
import { LoadingBlock } from '../../components/LoadingBlock';
import { SectionTitle } from '../../components/SectionTitle';
import { formatMoney, statusColor } from '../../utils';

export function DashboardPage() {
  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState(null);
  const premiumIncome = data?.metrics?.find((item) => item.label === '保费收入')?.value ?? 0;

  React.useEffect(() => {
    const load = async () => {
      try {
        const result = await api.overview();
        setData(result);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <LoadingBlock rows={8} />;
  }

  return (
    <div className="page-stack">
      <SectionTitle title="后台概览" subtitle="业务指标全部来自数据库实时汇总" />
      <Row gutter={[16, 16]}>
        {data.metrics.map((item) => (
          <Col xs={12} md={8} xl={6} key={item.label}>
            <Card className="glass-card">
              <Statistic title={item.label} value={item.value} valueStyle={{ color: item.color }} />
            </Card>
          </Col>
        ))}
      </Row>
      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <Card className="glass-card">
            <Typography.Title level={4}>最近保单</Typography.Title>
            <Table
              size="small"
              rowKey="id"
              pagination={false}
              dataSource={data.recentPolicies}
              columns={[
                { title: '保单号', dataIndex: 'policyNo' },
                { title: '客户', dataIndex: 'customerName' },
                { title: '状态', dataIndex: 'statusLabel', render: (value) => <Tag color={statusColor(value)}>{value}</Tag> },
                { title: '保费', dataIndex: 'premium', render: (value) => `¥${value}` },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24} xl={12}>
          <Card className="glass-card">
            <Typography.Title level={4}>最近理赔</Typography.Title>
            <Table
              size="small"
              rowKey="id"
              pagination={false}
              dataSource={data.recentClaims}
              columns={[
                { title: '理赔号', dataIndex: 'claimNo' },
                { title: '客户', dataIndex: 'customerName' },
                { title: '状态', dataIndex: 'statusLabel', render: (value) => <Tag color={statusColor(value)}>{value}</Tag> },
                { title: '损失', dataIndex: 'estimatedLoss', render: (value) => `¥${value}` },
              ]}
            />
          </Card>
        </Col>
      </Row>
      <Card className="glass-card">
        <Typography.Text type="secondary">保费收入合计</Typography.Text>
        <Typography.Title level={2} style={{ marginTop: 8 }}>{formatMoney(premiumIncome)}</Typography.Title>
      </Card>
    </div>
  );
}
