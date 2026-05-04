'use client';

import { useEditorState } from '@tiptap/react';
import type { Editor } from '@tiptap/react';

type Props = { editor: Editor | null };

function ToolbarButton({
  onClick,
  active,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      title={title}
      aria-label={title}
      aria-pressed={active}
      className={`rounded px-2 py-1 text-sm font-medium transition-colors ${
        active
          ? 'bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-gray-100'
          : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className='mx-1 h-5 w-px bg-gray-200 dark:bg-gray-700' aria-hidden />;
}

export default function EditorToolbar({ editor }: Props) {
  const state = useEditorState({
    editor,
    selector: (ctx) =>
      ctx.editor
        ? {
            isBold: ctx.editor.isActive('bold'),
            isItalic: ctx.editor.isActive('italic'),
            isCode: ctx.editor.isActive('code'),
            isCodeBlock: ctx.editor.isActive('codeBlock'),
            isBullet: ctx.editor.isActive('bulletList'),
            isH1: ctx.editor.isActive('heading', { level: 1 }),
            isH2: ctx.editor.isActive('heading', { level: 2 }),
            isH3: ctx.editor.isActive('heading', { level: 3 }),
            isParagraph: ctx.editor.isActive('paragraph'),
          }
        : null,
  });

  if (!editor || !state) return null;

  return (
    <div
      role='toolbar'
      aria-label='Text formatting'
      className='flex flex-wrap items-center gap-0.5 border-b border-gray-200 px-2 py-1.5 dark:border-gray-700'
    >
      {/* Text style */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={state.isBold}
        title='Bold'
      >
        <strong>B</strong>
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={state.isItalic}
        title='Italic'
      >
        <em>I</em>
      </ToolbarButton>

      <Divider />

      {/* Block type */}
      <ToolbarButton
        onClick={() => editor.chain().focus().setParagraph().run()}
        active={state.isParagraph}
        title='Normal text'
      >
        P
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        active={state.isH1}
        title='Heading 1'
      >
        H1
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        active={state.isH2}
        title='Heading 2'
      >
        H2
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        active={state.isH3}
        title='Heading 3'
      >
        H3
      </ToolbarButton>

      <Divider />

      {/* Lists */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={state.isBullet}
        title='Bullet list'
      >
        • List
      </ToolbarButton>

      <Divider />

      {/* Code */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCode().run()}
        active={state.isCode}
        title='Inline code'
      >
        <code className='font-mono'>{'`code`'}</code>
      </ToolbarButton>
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        active={state.isCodeBlock}
        title='Code block'
      >
        <code className='font-mono'>{'</>'}</code>
      </ToolbarButton>

      <Divider />

      {/* Insert */}
      <ToolbarButton
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        title='Horizontal rule'
      >
        ─ HR
      </ToolbarButton>
    </div>
  );
}
