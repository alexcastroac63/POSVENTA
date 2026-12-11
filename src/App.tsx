/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RestaurantProvider, useRestaurant } from './context/RestaurantContext';
import { TopNavbar } from './components/layout/TopNavbar';
import { AppFooter } from './components/layout/AppFooter';
import { LoginScreen } from './components/auth/LoginScreen';
import { ChannelSelectScreen } from './components/channel/ChannelSelectScreen';
import { TableManagementScreen } from './components/tables/TableManagementScreen';
import { PosOrderingScreen } from './components/pos/PosOrderingScreen';
import { KitchenDisplayScreen } from './components/kds/KitchenDisplayScreen';
import { CashierManagementScreen } from './components/cashier/CashierManagementScreen';
import { ReportsAuditScreen } from './components/reports/ReportsAuditScreen';
import { SprintAndDevOpsHub } from './components/devops/SprintAndDevOpsHub';
import { AdminConfigLayout } from './components/admin/AdminConfigLayout';
import { PreBillModal } from './components/pos/PreBillModal';
import { SplitBillModal } from './components/pos/SplitBillModal';
import { PaymentModal } from './components/pos/PaymentModal';
import { DiscountAuthModal } from './components/pos/DiscountAuthModal';
import { HistoricalInvoiceModal } from './components/cashier/HistoricalInvoiceModal';
import { SkipLink } from './components/common/SkipLink';
import { CheckCircle } from 'lucide-react';

const MainContent: React.FC = () => {
  const { currentScreen, toastMessage, hasPermission } = useRestaurant();

  const renderScreen = () => {
    switch (currentScreen) {
      case 'login':
        return <LoginScreen />;
      case 'admin_config':
        return hasPermission('accessConfig') ? <AdminConfigLayout /> : <ChannelSelectScreen />;
      case 'channel_select':
        return <ChannelSelectScreen />;
      case 'table_map':
        return <TableManagementScreen />;
      case 'pos_order':
        return <PosOrderingScreen />;
      case 'kds':
        return hasPermission('accessKds') ? <KitchenDisplayScreen /> : <ChannelSelectScreen />;
      case 'cashier':
        return hasPermission('accessCashier') ? <CashierManagementScreen /> : <ChannelSelectScreen />;
      case 'reports':
        return hasPermission('accessReports') ? <ReportsAuditScreen /> : <ChannelSelectScreen />;
      case 'sprint_devops':
        return <SprintAndDevOpsHub />;
      default:
        return <ChannelSelectScreen />;
    }
  };

  const toastRegion = toastMessage ? (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-4 right-4 z-50 bg-white border-2 border-emerald-700 text-slate-900 px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs font-bold animate-bounce motion-reduce:animate-none"
    >
      <CheckCircle className="w-4 h-4 text-emerald-700" aria-hidden="true" />
      <span>{toastMessage}</span>
    </div>
  ) : null;

  if (currentScreen === 'login') {
    return (
      <>
        <LoginScreen />
        {toastRegion}
      </>
    );
  }

  if (currentScreen === 'admin_config' && hasPermission('accessConfig')) {
    return (
      <>
        <AdminConfigLayout />
        {toastRegion}
      </>
    );
  }

  if (currentScreen === 'kds' && hasPermission('accessKds')) {
    return (
      <>
        <KitchenDisplayScreen />
        {toastRegion}
      </>
    );
  }

  // Clean native full-screen layout without artificial laptop/device frames
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      <SkipLink targetId="main-content" label="Saltar al contenido principal" />
      <TopNavbar />

      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col overflow-auto bg-slate-50 outline-none">
        {renderScreen()}
      </main>

      <AppFooter />

      {/* Global Modals */}
      <PreBillModal />
      <SplitBillModal />
      <PaymentModal />
      <DiscountAuthModal />
      <HistoricalInvoiceModal />

      {/* Global Toast Notification */}
      {toastRegion}
    </div>
  );
};

export default function App() {
  return (
    <RestaurantProvider>
      <MainContent />
    </RestaurantProvider>
  );
}
