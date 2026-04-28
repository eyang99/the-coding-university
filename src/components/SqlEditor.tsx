import Editor, { type OnMount, useMonaco } from '@monaco-editor/react';
import { useEffect, useRef } from 'react';
import { MONACO_LANG, type Language } from '../lib/language';

interface Props {
  value: string;
  onChange: (next: string) => void;
  onRun: () => void;
  language: Language;
  theme: 'dark' | 'light';
}

export function SqlEditor({ value, onChange, onRun, language, theme }: Props) {
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;
  const monaco = useMonaco();

  useEffect(() => {
    if (!monaco) return;
    monaco.editor.setTheme(theme === 'light' ? 'analyst-light' : 'analyst-dark');
  }, [monaco, theme]);

  const handleMount: OnMount = (editor, monaco) => {
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => onRunRef.current()
    );
    // Dark — phosphor green on near-black
    monaco.editor.defineTheme('analyst-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: '', foreground: 'e6ede7' },
        { token: 'keyword', foreground: '5ec072', fontStyle: 'bold' },
        { token: 'keyword.sql', foreground: '5ec072', fontStyle: 'bold' },
        { token: 'keyword.mysql', foreground: '5ec072', fontStyle: 'bold' },
        { token: 'operator', foreground: 'aab2ac' },
        { token: 'string', foreground: '8db987' },
        { token: 'number', foreground: 'd4a04e' },
        { token: 'comment', foreground: '6f7670' },
        { token: 'predefined', foreground: 'd56a5a' },
        { token: 'identifier', foreground: 'e6ede7' },
      ],
      colors: {
        'editor.background': '#0a0e0c',
        'editor.foreground': '#e6ede7',
        'editor.lineHighlightBackground': '#0e1410',
        'editor.lineHighlightBorder': '#0e1410',
        'editorLineNumber.foreground': '#494e4a',
        'editorLineNumber.activeForeground': '#5ec072',
        'editor.selectionBackground': '#5ec07247',
        'editor.selectionHighlightBackground': '#5ec07222',
        'editorCursor.foreground': '#5ec072',
        'editorIndentGuide.background': '#1c2521',
        'editorIndentGuide.activeBackground': '#2a3530',
        'editorBracketMatch.background': '#5ec07222',
        'editorBracketMatch.border': '#5ec072',
      },
    });
    // Light — editorial navy-blue on white
    monaco.editor.defineTheme('analyst-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: '', foreground: '0e1320' },
        { token: 'keyword', foreground: '1f4e8c', fontStyle: 'bold' },
        { token: 'keyword.sql', foreground: '1f4e8c', fontStyle: 'bold' },
        { token: 'keyword.mysql', foreground: '1f4e8c', fontStyle: 'bold' },
        { token: 'operator', foreground: '424857' },
        { token: 'string', foreground: '2f7a3a' },
        { token: 'number', foreground: 'b27814' },
        { token: 'comment', foreground: '7c828e' },
        { token: 'predefined', foreground: 'a52a2a' },
        { token: 'identifier', foreground: '0e1320' },
      ],
      colors: {
        'editor.background': '#ffffff',
        'editor.foreground': '#0e1320',
        'editor.lineHighlightBackground': '#fafafb',
        'editor.lineHighlightBorder': '#fafafb',
        'editorLineNumber.foreground': '#b6bac2',
        'editorLineNumber.activeForeground': '#1f4e8c',
        'editor.selectionBackground': '#1f4e8c26',
        'editor.selectionHighlightBackground': '#1f4e8c12',
        'editorCursor.foreground': '#1f4e8c',
        'editorIndentGuide.background': '#ebedf1',
        'editorIndentGuide.activeBackground': '#dbdee3',
        'editorBracketMatch.background': '#1f4e8c15',
        'editorBracketMatch.border': '#1f4e8c',
      },
    });
    monaco.editor.setTheme(theme === 'light' ? 'analyst-light' : 'analyst-dark');
  };

  return (
    <div className="editor-host">
      <Editor
        language={MONACO_LANG[language]}
        value={value}
        onChange={(v) => onChange(v ?? '')}
        onMount={handleMount}
        options={{
          fontFamily: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: 13,
          fontLigatures: false,
          letterSpacing: 0.2,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          tabSize: 2,
          wordWrap: 'on',
          automaticLayout: true,
          renderLineHighlight: 'gutter',
          padding: { top: 16, bottom: 16 },
          lineDecorationsWidth: 14,
          lineNumbersMinChars: 3,
          guides: { indentation: false },
          scrollbar: { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 },
        }}
      />
    </div>
  );
}
