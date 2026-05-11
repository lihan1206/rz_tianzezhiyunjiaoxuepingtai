import React from 'react';
import { Typography } from 'antd';

export function SectionTitle({ title, subtitle, extra }) {
  return (
    <div className="section-title">
      <div>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {title}
        </Typography.Title>
        {subtitle ? (
          <Typography.Paragraph style={{ margin: '6px 0 0', color: 'rgba(15, 23, 42, 0.65)' }}>
            {subtitle}
          </Typography.Paragraph>
        ) : null}
      </div>
      {extra}
    </div>
  );
}
