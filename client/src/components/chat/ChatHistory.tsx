import { Button, List, Popconfirm, Typography } from 'antd';
import { PlusOutlined, DeleteOutlined, MessageOutlined } from '@ant-design/icons';
import { useChatStore } from '../../stores/chatStore';

interface Props {
  collapsed: boolean;
}

export function ChatHistory({ collapsed }: Props) {
  const conversations = useChatStore((s) => s.conversations);
  const activeConversationId = useChatStore((s) => s.activeConversationId);
  const createConversation = useChatStore((s) => s.createConversation);
  const deleteConversation = useChatStore((s) => s.deleteConversation);
  const setActiveConversation = useChatStore((s) => s.setActiveConversation);

  return (
    <div className="flex flex-col h-full">
      <div className="p-3">
        <Button
          type="primary"
          icon={<PlusOutlined />}
          block
          onClick={createConversation}
        >
          {!collapsed && '新建对话'}
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <List
          dataSource={conversations}
          locale={{ emptyText: collapsed ? '' : '暂无对话' }}
          renderItem={(item) => (
            <List.Item
              onClick={() => setActiveConversation(item.id)}
              className={`cursor-pointer px-3 py-2 transition-colors hover:bg-gray-100 ${
                item.id === activeConversationId ? 'bg-blue-50' : ''
              }`}
              style={{ borderBlockEnd: 'none' }}
            >
              {collapsed ? (
                <div className="flex justify-center w-full">
                  <MessageOutlined className="text-gray-400" />
                </div>
              ) : (
                <div className="flex items-center justify-between w-full">
                  <Typography.Text
                    ellipsis
                    className="flex-1 text-sm"
                    style={{ maxWidth: 160 }}
                  >
                    {item.title}
                  </Typography.Text>
                  <Popconfirm
                    title="确定删除此对话？"
                    onConfirm={(e) => {
                      e?.stopPropagation();
                      deleteConversation(item.id);
                    }}
                    onCancel={(e) => e?.stopPropagation()}
                    placement="right"
                  >
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </Popconfirm>
                </div>
              )}
            </List.Item>
          )}
        />
      </div>
    </div>
  );
}
