import React from 'react';
import { Card, Collapse, List, message, Typography } from 'antd';
import { api } from '../api';
import { LoadingBlock } from '../components/LoadingBlock';
import { SectionTitle } from '../components/SectionTitle';

export function HelpPage() {
  const [loading, setLoading] = React.useState(true);
  const [faqs, setFaqs] = React.useState([]);

  React.useEffect(() => {
    const load = async () => {
      try {
        const data = await api.faqs();
        setFaqs(data);
      } catch (error) {
        message.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return <LoadingBlock rows={6} />;
  }

  const items = faqs.map((item) => ({
    key: item.id,
    label: item.question,
    children: <Typography.Paragraph>{item.answer}</Typography.Paragraph>,
  }));

  return (
    <div className="page-stack">
      <SectionTitle title="帮助中心" subtitle="常见问题、服务说明和联系入口都在这里" />
      <Card className="glass-card">
        <Collapse items={items} defaultActiveKey={items[0]?.key} />
      </Card>
      <Card className="glass-card">
        <Typography.Title level={4}>服务说明</Typography.Title>
        <List
          dataSource={['投保信息提交后会生成真实报价单', '保单中心需输入手机号进行查询', '理赔申请提交后会进入待审核状态']}
          renderItem={(item) => <List.Item>{item}</List.Item>}
        />
      </Card>
    </div>
  );
}

