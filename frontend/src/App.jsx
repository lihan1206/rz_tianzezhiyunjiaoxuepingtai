import React from 'react';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PublicShell, AdminShell } from './components/PageShell';
import { AuthProvider, useAuth } from './auth';
import { HomePage } from './pages/HomePage';
import { QuotePage } from './pages/QuotePage';
import { PolicyPage } from './pages/PolicyPage';
import { ClaimPage } from './pages/ClaimPage';
import { HelpPage } from './pages/HelpPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { PolicyManagePage } from './pages/admin/PolicyManagePage';
import { ClaimManagePage } from './pages/admin/ClaimManagePage';
import { CustomerManagePage } from './pages/admin/CustomerManagePage';
import { ProductManagePage } from './pages/admin/ProductManagePage';
import { StatisticsPage } from './pages/admin/StatisticsPage';

dayjs.locale('zh-cn');

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return <AdminShell>{children}</AdminShell>;
}

function RouterView() {
  return (
    <Routes>
      <Route path="/" element={<PublicShell><HomePage /></PublicShell>} />
      <Route path="/quote" element={<PublicShell><QuotePage /></PublicShell>} />
      <Route path="/policies" element={<PublicShell><PolicyPage /></PublicShell>} />
      <Route path="/claims" element={<PublicShell><ClaimPage /></PublicShell>} />
      <Route path="/help" element={<PublicShell><HelpPage /></PublicShell>} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminRoute><DashboardPage /></AdminRoute>} />
      <Route path="/admin/policies" element={<AdminRoute><PolicyManagePage /></AdminRoute>} />
      <Route path="/admin/claims" element={<AdminRoute><ClaimManagePage /></AdminRoute>} />
      <Route path="/admin/customers" element={<AdminRoute><CustomerManagePage /></AdminRoute>} />
      <Route path="/admin/products" element={<AdminRoute><ProductManagePage /></AdminRoute>} />
      <Route path="/admin/stats" element={<AdminRoute><StatisticsPage /></AdminRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 14,
          fontFamily: '"PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif',
        },
      }}
    >
      <AuthProvider>
        <RouterView />
      </AuthProvider>
    </ConfigProvider>
  );
}
