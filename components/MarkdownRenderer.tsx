import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
    content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
                h1: ({ node, ...props }) => <h1 className="text-2xl font-black mb-4 mt-6 text-white" {...props} />,
                h2: ({ node, ...props }) => <h2 className="text-xl font-bold mb-3 mt-5 text-white" {...props} />,
                h3: ({ node, ...props }) => <h3 className="text-lg font-bold mb-2 mt-4 text-white" {...props} />,
                p: ({ node, ...props }) => <p className="mb-4 last:mb-0 text-gray-300 leading-relaxed" {...props} />,
                a: ({ node, ...props }) => <a className="text-primary hover:underline font-medium" target="_blank" rel="noopener noreferrer" {...props} />,
                ul: ({ node, ...props }) => <ul className="list-disc list-outside ml-5 mb-4 text-gray-300 text-left" {...props} />,
                ol: ({ node, ...props }) => <ol className="list-decimal list-outside ml-5 mb-4 text-gray-300 text-left" {...props} />,
                li: ({ node, ...props }) => <li className="mb-1" {...props} />,
                strong: ({ node, ...props }) => <strong className="font-bold text-white" {...props} />,
                em: ({ node, ...props }) => <em className="italic" {...props} />,
                blockquote: ({ node, ...props }) => (
                    <blockquote className="border-l-4 border-primary pl-4 py-1 mb-4 italic text-gray-400 bg-white/5 rounded-r text-left" {...props} />
                ),
                code(props) {
                    const { children, className, node, ...rest } = props
                    const match = /language-(\w+)/.exec(className || '')
                    const inline = !match;
                    return inline ? (
                        <code className="bg-black/50 text-white px-1.5 py-0.5 rounded-xl text-sm font-mono" {...rest}>
                            {children}
                        </code>
                    ) : (
                        <div className="bg-black/50 rounded-xl overflow-hidden mb-4 border border-white/5">
                            <div className="bg-white/5 px-4 py-2 text-xs text-gray-400 font-mono border-b border-white/5 flex">
                                {match[1]}
                            </div>
                            <div className="p-4 overflow-x-auto custom-scrollbar">
                                <code className="text-white text-sm font-mono whitespace-pre" {...rest}>
                                    {children}
                                </code>
                            </div>
                        </div>
                    )
                }
            }}
        >
            {content}
        </ReactMarkdown>
    );
};

export default MarkdownRenderer;
