import ChatStructuredContent from '@/components/Common/ChatStructuredContent';

/**
 * Chat bubble body — structured markdown when complete, typewriter stream while typing.
 */
export default function ChatMessageContent({ content, typing = false, className = '' }) {
  return <ChatStructuredContent content={content} typing={typing} className={className} />;
}
