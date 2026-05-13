import { useState, useRef, useCallback } from 'react';
import { Input, Button, Upload, Image, Typography } from 'antd';
import { SendOutlined, UploadOutlined, DeleteOutlined, FileOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd';

interface Props {
  onSend: (content: string, files: UploadFile[]) => void;
  isStreaming: boolean;
  onStop?: () => void;
}

export function ChatInput({ onSend, isStreaming, onStop }: Props) {
  const [value, setValue] = useState('');
  const [files, setFiles] = useState<UploadFile[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(() => {
    const trimmed = value.trim();
    if ((!trimmed && files.length === 0) || isStreaming) return;
    onSend(trimmed, files);
    setValue('');
    setFiles([]);
    inputRef.current?.focus();
  }, [value, isStreaming, onSend, files]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (isStreaming && onStop) {
          onStop();
        } else {
          handleSend();
        }
      }
    },
    [handleSend, isStreaming, onStop],
  );

  const handleFileChange = useCallback((info: { fileList: UploadFile[] }) => {
    setFiles(info.fileList);
  }, []);

  const removeFile = useCallback((uid: string) => {
    setFiles((prev) => prev.filter((f) => f.uid !== uid));
  }, []);

  return (
    <div className="p-4 border-t border-gray-200 bg-white">
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {files.map((file) => {
            const isImage = file.type?.startsWith('image/') || file.thumbUrl;
            return (
              <div key={file.uid} className="relative group">
                {isImage ? (
                  <div className="relative">
                    <Image
                      src={file.thumbUrl ?? file.url}
                      alt={file.name}
                      width={64}
                      height={64}
                      className="rounded object-cover"
                      preview={{ mask: null }}
                    />
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<DeleteOutlined />}
                      className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeFile(file.uid)}
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-gray-100 rounded px-2 py-1 max-w-40">
                    <FileOutlined className="text-gray-400" />
                    <Typography.Text ellipsis className="text-xs flex-1" style={{ maxWidth: 100 }}>
                      {file.name}
                    </Typography.Text>
                    <Button
                      type="text"
                      danger
                      size="small"
                      icon={<DeleteOutlined />}
                      onClick={() => removeFile(file.uid)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      <div className="flex items-end gap-2">
        <Upload
          multiple
          showUploadList={false}
          onChange={handleFileChange}
          fileList={files}
          accept="image/*,.pdf,.txt,.doc,.docx,.xlsx,.pptx,.csv,.json,.xml,.md"
          beforeUpload={() => false}
        >
          <Button type="text" icon={<UploadOutlined />} title="上传图片或文件" />
        </Upload>
        <Input.TextArea
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入你的问题，Enter 发送，Shift+Enter 换行"
          autoSize={{ minRows: 1, maxRows: 6 }}
          className="flex-1"
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={isStreaming ? onStop : handleSend}
          danger={isStreaming}
        >
          {isStreaming ? '停止' : '发送'}
        </Button>
      </div>
    </div>
  );
}
