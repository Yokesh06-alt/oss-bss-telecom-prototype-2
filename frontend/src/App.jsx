import React, { useState, useEffect, useCallback } from 'react';
import { api } from './api';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import CustomersView from './components/CustomersView';
import ServicePlansView from './components/ServicePlansView';
import ServiceRequestsView from './components/ServiceRequestsView';
import OrchestrationView from './components/OrchestrationView';
import NetworkDevicesView from './components/NetworkDevicesView';
import AlarmManagementView from './components/AlarmManagementView';
import MonitoringView from './components/MonitoringView';
import SettingsView from './components/SettingsView';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [summary, setSummary] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [requests, setRequests] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [devices, setDevices] = useState([]);
  const [alarms, setAlarms] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadAllData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [sumData, custData, planData, reqData, taskData, devData, almData] = await Promise.all([
        api.getDashboardSummary().catch(() => null),
        api.getCustomers().catch(() => []),
        api.getServicePlans().catch(() => []),
        api.getServiceRequests().catch(() => []),
        api.getOrchestrationTasks().catch(() => []),
        api.getNetworkDevices().catch(() => []),
        api.getAlarms().catch(() => [])
      ]);

      if (sumData) setSummary(sumData);
      setCustomers(custData);
      setPlans(planData);
      setRequests(reqData);
      setTasks(taskData);
      setDevices(devData);
      setAlarms(almData);
    } catch (err) {
      console.warn('Backend loading warning:', err);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAllData();
    // Auto-refresh telemetry every 6 seconds to reflect simulated polling
    const interval = setInterval(loadAllData, 6000);
    return () => clearInterval(interval);
  }, [loadAllData]);

  const handleSelectPlan = (plan) => {
    setCurrentView('requests');
  };

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', backgroundColor: '#0b0f19' }}>
      {/* Navigation Sidebar */}
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        summary={summary}
      />

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Header
          currentView={currentView}
          onRefresh={loadAllData}
          isRefreshing={isRefreshing}
        />

        <main style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', backgroundColor: '#0b0f19' }}>
          {currentView === 'dashboard' && (
            <DashboardView
              summary={summary}
              devices={devices}
              alarms={alarms}
              requests={requests}
              setCurrentView={setCurrentView}
            />
          )}

          {currentView === 'customers' && (
            <CustomersView
              customers={customers}
              onReload={loadAllData}
            />
          )}

          {currentView === 'plans' && (
            <ServicePlansView
              plans={plans}
              onSelectPlan={handleSelectPlan}
            />
          )}

          {currentView === 'requests' && (
            <ServiceRequestsView
              requests={requests}
              customers={customers}
              plans={plans}
              onReload={loadAllData}
              setCurrentView={setCurrentView}
            />
          )}

          {currentView === 'orchestration' && (
            <OrchestrationView
              tasks={tasks}
              requests={requests}
              onReload={loadAllData}
            />
          )}

          {currentView === 'devices' && (
            <NetworkDevicesView
              devices={devices}
              onReload={loadAllData}
              setCurrentView={setCurrentView}
            />
          )}

          {currentView === 'alarms' && (
            <AlarmManagementView
              alarms={alarms}
              onReload={loadAllData}
            />
          )}

          {currentView === 'monitoring' && (
            <MonitoringView
              summary={summary}
              devices={devices}
              alarms={alarms}
            />
          )}

          {currentView === 'settings' && (
            <SettingsView />
          )}
        </main>
      </div>
    </div>
  );
}