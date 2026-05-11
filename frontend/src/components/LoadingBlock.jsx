import React from 'react';
import { Card, Skeleton } from 'antd';

export function LoadingBlock({ rows = 6 }) {
  return (
    <Card className="glass-card">
      <Skeleton active paragraph={{ rows }} />
    </Card>
  );
}

