import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Button, Drawer, Layout, Menu, Space, Typography, Grid } from 'antd';
import {
  DashboardOutlined,
  FileTextOutlined,
  FundOutlined,
  HomeOutlined,
  MenuOutlined,
  SafetyCertificateOutlined,
  SolutionOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuth } from '../auth';

const { Header, Content, Footer, Sider } = Layout;

const publicMenus = [
  { key: '/', label: '首页', icon: <HomeOutlined /> },
  { key: '/quote', label: '在线报价', icon: <FileTextOutlined /> },
  { key: '/policies', label: '保单中心', icon: <SafetyCertificateOutlined /> },
  { key: '/claims', label: '理赔服务', icon: <SolutionOutlined /> },
  { key: '/help', label: '帮助中心', icon: <FundOutlined /> },
];

const adminMenus = [
  { key: '/admin', label: '后台概览', icon: <DashboardOutlined /> },
  { key: '/admin/policies', label: '保单管理', icon: <SafetyCertificateOutlined /> },
  { key: '/admin/claims', label: '理赔审核', icon: <SolutionOutlined /> },
  { key: '/admin/customers', label: '客户管理', icon: <UserOutlined /> },
  { key: '/admin/products', label: '产品管理', icon: <FileTextOutlined /> },
  { key: '/admin/stats', label: '数据统计', icon: <FundOutlined /> },
];

function brand() {
  return (
    <Link to="/" className="brand">
      <div className="brand-mark">TZ</div>
      <div className="brand-text">
        <div className="brand-title">天泽智云教学平台系统</div>
        <div className="brand-subtitle">车险业务管理与服务中心</div>
      </div>
    </Link>
  );
}

export function PublicShell({ children }) {
  const screens = Grid.useBreakpoint();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const location = useLocation();

  return (
    <Layout className="app-shell public-shell">
      <Header className="app-header">
        {brand()}
        {screens.md ? (
          <Menu
            mode="horizontal"
            selectedKeys={[location.pathname]}
            items={publicMenus.map((item) => ({
              key: item.key,
              icon: item.icon,
              label: <NavLink to={item.key}>{item.label}</NavLink>,
            }))}
          />
        ) : (
          <>
            <Button icon={<MenuOutlined />} onClick={() => setDrawerOpen(true)} />
            <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="页面导航">
              <Menu
                mode="vertical"
                selectedKeys={[location.pathname]}
                items={publicMenus.map((item) => ({
                  key: item.key,
                  icon: item.icon,
                  label: <NavLink to={item.key}>{item.label}</NavLink>,
                }))}
              />
            </Drawer>
          </>
        )}
      </Header>
      <Content className="page-content">{children}</Content>
      <Footer className="app-footer">© 2026 天泽智云教学平台系统</Footer>
    </Layout>
  );
}

export function AdminShell({ children }) {
  const screens = Grid.useBreakpoint();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const onLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const menu = (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={[location.pathname]}
      items={adminMenus.map((item) => ({
        key: item.key,
        icon: item.icon,
        label: <NavLink to={item.key}>{item.label}</NavLink>,
      }))}
    />
  );

  return (
    <Layout className="app-shell admin-shell">
      {screens.md ? (
        <Sider width={240} className="admin-sider">
          <div className="sider-brand">{brand()}</div>
          {menu}
        </Sider>
      ) : (
        <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="后台菜单" placement="left" width={280}>
          {menu}
        </Drawer>
      )}
      <Layout>
        <Header className="admin-header">
          {!screens.md ? <Button icon={<MenuOutlined />} onClick={() => setDrawerOpen(true)} /> : <div />}
          <Space className="admin-header-actions">
            <Typography.Text type="secondary">欢迎，{user?.name || '管理员'}</Typography.Text>
            <Button icon={<LogoutOutlined />} onClick={onLogout}>
              退出登录
            </Button>
          </Space>
        </Header>
        <Content className="page-content admin-page-content">{children}</Content>
      </Layout>
    </Layout>
  );
}

