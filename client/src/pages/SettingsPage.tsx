import { useNavigate } from 'react-router-dom';
import { Button, Card, Form, Select, Slider, Input, App } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useSettingsStore } from '../stores/settingsStore';
import { MODEL_OPTIONS } from '../constants';

export function SettingsPage() {
  const navigate = useNavigate();
  const { message } = App.useApp();
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  const handleSave = (values: typeof settings) => {
    updateSettings(values);
    message.success('设置已保存');
  };

  return (
    <div className="p-6 max-w-2xl mx-auto h-full overflow-y-auto">
      <div className="flex items-center gap-4 mb-6">
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate('/')}
        >
          返回
        </Button>
        <h1 className="text-xl font-bold m-0">设置</h1>
      </div>

      <Card>
        <Form
          layout="vertical"
          initialValues={settings}
          onFinish={handleSave}
        >
          <Form.Item name="model" label="模型选择">
            <Select
              options={MODEL_OPTIONS.map((m) => ({
                value: m.value,
                label: `${m.label} — ${m.description}`,
              }))}
            />
          </Form.Item>

          <Form.Item name="temperature" label={`Temperature: ${settings.temperature}`}>
            <Slider min={0} max={2} step={0.1} />
          </Form.Item>

          <Form.Item name="maxTokens" label={`最大 Token 数: ${settings.maxTokens}`}>
            <Slider min={256} max={8192} step={256} />
          </Form.Item>

          <Form.Item name="systemPrompt" label="System Prompt">
            <Input.TextArea rows={4} placeholder="自定义系统提示词..." />
          </Form.Item>

          <div className="flex gap-3">
            <Button type="primary" htmlType="submit">
              保存设置
            </Button>
            <Button onClick={resetSettings}>
              恢复默认
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}
