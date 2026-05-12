import { Avatar } from 'antd';
import { UserOutlined, RobotOutlined } from '@ant-design/icons';
import { MarkdownRender } from '../common/MarkdownRender';

interface Props {
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

export function ChatBubble({ role, content, isStreaming }: Props) {
  const isUser = role === 'user';

  return (
    <div className={`flex gap-3 py-4 px-6 ${isUser ? 'bg-white' : 'bg-gray-50'}`}>
      <Avatar
        icon={isUser ? <UserOutlined /> : <RobotOutlined />}
        style={{ backgroundColor: isUser ? '#1677ff' : '#52c41a' }}
      />
      <div className="flex-1 min-w-0">
        <div className="text-xs text-gray-400 mb-1 font-medium">
          {isUser ? '你' : 'AI 助手'}
          {isStreaming && !isUser && content && (
            <span className="ml-2 text-blue-400">正在输入...</span>
          )}
        </div>
        {isUser ? (
          <div className="text-gray-800 whitespace-pre-wrap">{content}</div>
        ) : content ? (
          <MarkdownRender content={content} />
        ) : (
          <span className="text-gray-300">思考中...</span>
        )}
      </div>
    </div>
  );
}
