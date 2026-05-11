import React from 'react';
import { Button, Modal, Space, Typography } from 'antd';
import { ExclamationCircleFilled } from '@ant-design/icons';

export function confirmDelete({ title = '确认删除', description, onOk }) {
  const modal = Modal.confirm({
    title: null,
    icon: null,
    centered: true,
    closable: true,
    maskClosable: false,
    width: 520,
    okText: '确认删除',
    cancelText: '取消',
    okButtonProps: { danger: true, type: 'primary' },
    content: (
      <div style={{ paddingTop: 8 }}>
        <Space align="start" size={16}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              display: 'grid',
              placeItems: 'center',
              background: 'linear-gradient(135deg, #fff1f0, #ffd6d6)',
              color: '#cf1322',
              flexShrink: 0,
            }}
          >
            <ExclamationCircleFilled style={{ fontSize: 24 }} />
          </div>
          <div>
            <Typography.Title level={4} style={{ margin: 0 }}>
              {title}
            </Typography.Title>
            <Typography.Paragraph style={{ marginTop: 8, marginBottom: 0, color: '#666' }}>
              {description || '删除后数据将立即移除，无法恢复。请确认是否继续。'}
            </Typography.Paragraph>
          </div>
        </Space>
      </div>
    ),
    async onOk() {
      await onOk?.();
    },
  });

  return modal;
}

