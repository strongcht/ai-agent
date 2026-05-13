import { Avatar, Image } from 'antd';
import { UserOutlined, RobotOutlined } from '@ant-design/icons';
import { MarkdownRender } from '../common/MarkdownRender';
import type { ChatMessageContent } from 'shared';

interface Props {
  role: 'user' | 'assistant';
  content: string | ChatMessageContent[];
  isStreaming?: boolean;
}

export function ChatBubble({ role, content, isStreaming }: Props) {
  const isUser = role === 'user';

  const renderContent = () => {
    if (typeof content === 'string') {
      if (!content && !isUser) {
        return <span className="text-gray-300">思考中...</span>;
      }
      return isUser ? (
        <div className="text-gray-800 whitespace-pre-wrap">{content}</div>
      ) : (
        <MarkdownRender content={content} />
      );
    }

    return (
      <div className="space-y-2">
        {content.map((part, i) => {
          if (part.type === 'text' && part.text) {
            return (
              <div key={i} className="text-gray-800 whitespace-pre-wrap">
                {part.text}
              </div>
            );
          }
          if (part.type === 'image_url' && part.image_url) {
            return (
              <Image
                key={i}
                src={part.image_url.url}
                alt="uploaded image"
                width={200}
                className="rounded"
              />
            );
          }
          return null;
        })}
      </div>
    );
  };

  return (
    <div className={`flex gap-3 py-4 px-6 ${isUser ? 'bg-white' : 'bg-gray-50'}`}>
      <Avatar
        icon={isUser ? <UserOutlined /> : <RobotOutlined />}
        className="flex-shrink-0"
        style={{ backgroundColor: isUser ? '#1677ff' : '#52c41a' }}
      />
      <div className="flex-1 min-w-0 overflow-hidden">
        <div className="text-xs text-gray-400 mb-1 font-medium">
          {isUser ? '你' : 'AI 助手'}
          {isStreaming && !isUser && content && (
            <span className="ml-2 text-blue-400">正在输入...</span>
          )}
        </div>
        {renderContent()}
      </div>
    </div>
  );
}
