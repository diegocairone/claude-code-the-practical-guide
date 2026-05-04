import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import NoteViewer from '@/components/NoteViewer';

type Doc = Parameters<typeof NoteViewer>[0]['doc'];

function makeDoc(...nodes: Doc['content']): Doc {
  return { type: 'doc', content: nodes };
}

describe('NoteViewer — text marks', () => {
  it('renders plain text', () => {
    render(<NoteViewer doc={makeDoc({ type: 'text', text: 'Hello world' })} />);
    expect(screen.getByText('Hello world')).toBeInTheDocument();
  });

  it('wraps bold text in <strong>', () => {
    render(
      <NoteViewer doc={makeDoc({ type: 'text', text: 'Bold', marks: [{ type: 'bold' }] })} />,
    );
    expect(screen.getByText('Bold').closest('strong')).toBeInTheDocument();
  });

  it('wraps italic text in <em>', () => {
    render(
      <NoteViewer doc={makeDoc({ type: 'text', text: 'Italic', marks: [{ type: 'italic' }] })} />,
    );
    expect(screen.getByText('Italic').closest('em')).toBeInTheDocument();
  });

  it('wraps code text in <code>', () => {
    render(
      <NoteViewer doc={makeDoc({ type: 'text', text: 'Code', marks: [{ type: 'code' }] })} />,
    );
    expect(screen.getByText('Code').closest('code')).toBeInTheDocument();
  });

  it('wraps strikethrough in <s>', () => {
    render(
      <NoteViewer
        doc={makeDoc({ type: 'text', text: 'Strike', marks: [{ type: 'strike' }] })}
      />,
    );
    expect(screen.getByText('Strike').closest('s')).toBeInTheDocument();
  });

  it('wraps underline in <u>', () => {
    render(
      <NoteViewer
        doc={makeDoc({ type: 'text', text: 'Under', marks: [{ type: 'underline' }] })}
      />,
    );
    expect(screen.getByText('Under').closest('u')).toBeInTheDocument();
  });

  it('stacks multiple marks (bold + italic)', () => {
    const { container } = render(
      <NoteViewer
        doc={makeDoc({
          type: 'text',
          text: 'BoldItalic',
          marks: [{ type: 'bold' }, { type: 'italic' }],
        })}
      />,
    );
    expect(container.querySelector('strong')).toBeInTheDocument();
    expect(container.querySelector('em')).toBeInTheDocument();
  });
});

describe('NoteViewer — block nodes', () => {
  it('renders paragraph as <p>', () => {
    render(
      <NoteViewer
        doc={makeDoc({
          type: 'paragraph',
          content: [{ type: 'text', text: 'Para text' }],
        })}
      />,
    );
    expect(screen.getByText('Para text').closest('p')).toBeInTheDocument();
  });

  it('renders h1 heading', () => {
    render(
      <NoteViewer
        doc={makeDoc({
          type: 'heading',
          attrs: { level: 1 },
          content: [{ type: 'text', text: 'Heading 1' }],
        })}
      />,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Heading 1' })).toBeInTheDocument();
  });

  it('renders h2 heading', () => {
    render(
      <NoteViewer
        doc={makeDoc({
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Heading 2' }],
        })}
      />,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Heading 2' })).toBeInTheDocument();
  });

  it('renders h3 heading', () => {
    render(
      <NoteViewer
        doc={makeDoc({
          type: 'heading',
          attrs: { level: 3 },
          content: [{ type: 'text', text: 'Heading 3' }],
        })}
      />,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Heading 3' })).toBeInTheDocument();
  });

  it('renders bulletList as <ul> with <li> items', () => {
    render(
      <NoteViewer
        doc={makeDoc({
          type: 'bulletList',
          content: [
            { type: 'listItem', content: [{ type: 'text', text: 'Item A' }] },
            { type: 'listItem', content: [{ type: 'text', text: 'Item B' }] },
          ],
        })}
      />,
    );
    expect(screen.getByText('Item A').closest('li')).toBeInTheDocument();
    expect(screen.getByText('Item B').closest('li')).toBeInTheDocument();
  });

  it('renders orderedList as <ol>', () => {
    const { container } = render(
      <NoteViewer
        doc={makeDoc({
          type: 'orderedList',
          content: [{ type: 'listItem', content: [{ type: 'text', text: 'First' }] }],
        })}
      />,
    );
    expect(container.querySelector('ol')).toBeInTheDocument();
    expect(screen.getByText('First')).toBeInTheDocument();
  });

  it('renders blockquote', () => {
    const { container } = render(
      <NoteViewer
        doc={makeDoc({
          type: 'blockquote',
          content: [{ type: 'text', text: 'Quote me' }],
        })}
      />,
    );
    expect(container.querySelector('blockquote')).toBeInTheDocument();
    expect(screen.getByText('Quote me')).toBeInTheDocument();
  });

  it('renders codeBlock as <pre><code>', () => {
    const { container } = render(
      <NoteViewer
        doc={makeDoc({
          type: 'codeBlock',
          content: [{ type: 'text', text: 'const x = 1;' }],
        })}
      />,
    );
    expect(container.querySelector('pre > code')).toBeInTheDocument();
    expect(screen.getByText('const x = 1;')).toBeInTheDocument();
  });

  it('renders hardBreak as <br>', () => {
    const { container } = render(<NoteViewer doc={makeDoc({ type: 'hardBreak' })} />);
    expect(container.querySelector('br')).toBeInTheDocument();
  });

  it('renders horizontalRule as <hr>', () => {
    const { container } = render(<NoteViewer doc={makeDoc({ type: 'horizontalRule' })} />);
    expect(container.querySelector('hr')).toBeInTheDocument();
  });

  it('renders unknown node type as <span> fallback', () => {
    const { container } = render(
      <NoteViewer
        doc={makeDoc({
          type: 'unknownNodeXYZ',
          content: [{ type: 'text', text: 'Fallback' }],
        })}
      />,
    );
    expect(container.querySelector('span')).toBeInTheDocument();
    expect(screen.getByText('Fallback')).toBeInTheDocument();
  });
});
