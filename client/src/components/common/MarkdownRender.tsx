import ReactMarkdown from 'react-markdown';
import { Highlight, themes } from 'prism-react-renderer';

interface Props {
  content: string;
}

export function MarkdownRender({ content }: Props) {
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert">
      <ReactMarkdown
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className ?? '');
            const codeStr = String(children).replace(/\n$/, '');

            if (match) {
              return (
                <Highlight theme={themes.oneLight} code={codeStr} language={match[1]}>
                  {({ style, tokens, getLineProps, getTokenProps }) => (
                    <pre style={{ ...style, padding: '12px', borderRadius: '8px', overflow: 'auto' }}>
                      {tokens.map((line, i) => (
                        <div key={i} {...getLineProps({ line })}>
                          {line.map((token, j) => (
                            <span key={j} {...getTokenProps({ token })} />
                          ))}
                        </div>
                      ))}
                    </pre>
                  )}
                </Highlight>
              );
            }

            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
