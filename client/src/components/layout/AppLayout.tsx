import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Layout, Button } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined, SettingOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ChatHistory } from '../chat/ChatHistory';
import { useChatStore } from '../../stores/chatStore';

const { Sider, Content, Header } = Layout;

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const loadConversations = useChatStore((s) => s.loadConversations);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  return (
    <Layout className="h-screen">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={260}
        collapsedWidth={60}
        theme="light"
        className="border-r border-gray-200"
      >
        <div className="flex items-center h-16 px-4 border-b border-gray-200">
          {!collapsed && (
            <span className="text-lg font-bold text-gray-800 truncate">AI 问答助手</span>
          )}
        </div>
        <ChatHistory collapsed={collapsed} />
      </Sider>
      <Layout>
        <Header className="flex items-center justify-between bg-white px-4 border-b border-gray-200 h-16">
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
          />
          <Button
            type="text"
            icon={<SettingOutlined />}
            onClick={() => navigate('/settings')}
          >
            设置
          </Button>
        </Header>
        <Content className="overflow-hidden">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
