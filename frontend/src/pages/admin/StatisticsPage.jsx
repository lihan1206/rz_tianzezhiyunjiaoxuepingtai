import React from 'react';
import { Card, Col, Row, Table, Typography } from 'antd';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from 'recharts';
import { api } from '../../api';
import { LoadingBlock } from '../../components/LoadingBlock';
import { SectionTitle } from '../../components/SectionTitle';

const COLORS = ['#1677ff', '#13c2c2', '#722ed1', '#fa8c16', '#52c41a', '#f5222d'];

export function StatisticsPage() {
  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState(null);

  React.useEffect(() => {
    const load = async () => {
      try {
        setData(await api.stats());
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <LoadingBlock rows={8} />;
  }

  const monthData = data.months.map((month, index) => ({
    month,
    保单数: data.policySeries[index],
    保费收入: data.premiumSeries[index],
  }));

  return (
    <div className="page-stack">
      <SectionTitle title="数据统计" subtitle="展示保单趋势、保费收入和理赔状态分布" />
      <Row gutter={[16, 16]}>
        <Col xs={24} xl={14}>
          <Card className="glass-card">
            <Typography.Title level={4}>月度趋势</Typography.Title>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={monthData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="保单数" fill="#1677ff" />
                <Bar dataKey="保费收入" fill="#13c2c2" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} xl={10}>
          <Card className="glass-card">
            <Typography.Title level={4}>理赔状态分布</Typography.Title>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie data={data.claimStatus} dataKey="value" nameKey="name" outerRadius={110} label>
                  {data.claimStatus.map((entry, index) => (
                    <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
      <Card className="glass-card">
        <Typography.Title level={4}>产品投保数量</Typography.Title>
        <Table
          rowKey="name"
          pagination={false}
          dataSource={data.topProducts}
          columns={[
            { title: '产品', dataIndex: 'name' },
            { title: '投保数量', dataIndex: 'value' },
          ]}
        />
      </Card>
    </div>
  );
}

