import { ReactNode } from 'react';

type Mark = { type: string };

type TipTapNode = {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Mark[];
  content?: TipTapNode[];
};

type TipTapDoc = {
  type: 'doc';
  content: TipTapNode[];
};

function applyMarks(text: string, marks: Mark[] = []): ReactNode {
  let node: ReactNode = text;
  for (const mark of marks) {
    switch (mark.type) {
      case 'bold':
        node = <strong className='font-semibold'>{node}</strong>;
        break;
      case 'italic':
        node = <em>{node}</em>;
        break;
      case 'code':
        node = (
          <code className='font-mono text-sm bg-gray-100 dark:bg-gray-800 rounded px-1 py-0.5'>
            {node}
          </code>
        );
        break;
      case 'strike':
        node = <s>{node}</s>;
        break;
      case 'underline':
        node = <u>{node}</u>;
        break;
    }
  }
  return node;
}

function renderNode(node: TipTapNode, index: number): ReactNode {
  const children = node.content?.map((child, i) => renderNode(child, i));

  switch (node.type) {
    case 'text':
      return <span key={index}>{applyMarks(node.text ?? '', node.marks)}</span>;

    case 'paragraph':
      return (
        <p key={index} className='mb-3 leading-relaxed text-gray-800 dark:text-gray-200'>
          {children}
        </p>
      );

    case 'heading': {
      const level = (node.attrs?.level as number) ?? 1;
      const headingClass =
        level === 1
          ? 'text-2xl font-bold mt-6 mb-3 text-gray-900 dark:text-gray-100'
          : level === 2
            ? 'text-xl font-semibold mt-5 mb-2 text-gray-900 dark:text-gray-100'
            : 'text-lg font-semibold mt-4 mb-2 text-gray-900 dark:text-gray-100';
      const Tag = `h${level}` as 'h1' | 'h2' | 'h3';
      return (
        <Tag key={index} className={headingClass}>
          {children}
        </Tag>
      );
    }

    case 'bulletList':
      return (
        <ul
          key={index}
          className='list-disc list-inside mb-3 space-y-1 text-gray-800 dark:text-gray-200'
        >
          {children}
        </ul>
      );

    case 'orderedList':
      return (
        <ol
          key={index}
          className='list-decimal list-inside mb-3 space-y-1 text-gray-800 dark:text-gray-200'
        >
          {children}
        </ol>
      );

    case 'listItem':
      return <li key={index}>{children}</li>;

    case 'blockquote':
      return (
        <blockquote
          key={index}
          className='border-l-4 border-gray-300 dark:border-gray-600 pl-4 italic text-gray-600 dark:text-gray-400 mb-3'
        >
          {children}
        </blockquote>
      );

    case 'codeBlock':
      return (
        <pre
          key={index}
          className='bg-gray-100 dark:bg-gray-800 rounded-lg p-4 mb-3 overflow-x-auto font-mono text-sm text-gray-800 dark:text-gray-200'
        >
          <code>{children}</code>
        </pre>
      );

    case 'hardBreak':
      return <br key={index} />;

    case 'horizontalRule':
      return <hr key={index} className='my-4 border-gray-200 dark:border-gray-700' />;

    default:
      return <span key={index}>{children}</span>;
  }
}

export default function NoteViewer({ doc }: { doc: TipTapDoc }) {
  return (
    <div className='prose-container'>{doc.content?.map((node, i) => renderNode(node, i))}</div>
  );
}
