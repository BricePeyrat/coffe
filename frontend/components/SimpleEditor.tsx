'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import Bold from '@tiptap/extension-bold'
import Italic from '@tiptap/extension-italic'
import Underline from '@tiptap/extension-underline'
import { useEffect, useCallback } from 'react'

interface SimpleEditorProps {
  content?: string
  onChange?: (html: string) => void
  placeholder?: string
  rows?: number
  className?: string
}

export default function SimpleEditor({
  content = '',
  onChange,
  placeholder = 'Saisissez votre texte...',
  rows = 3,
  className = ''
}: SimpleEditorProps) {
  const editor = useEditor({
    extensions: [
      Document,
      Paragraph,
      Text,
      Bold,
      Italic,
      Underline,
    ],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: `focus:outline-none min-h-[${rows * 24}px] p-3`,
        'data-placeholder': placeholder,
      },
      transformPastedHTML(html) {
        const div = document.createElement('div')
        div.innerHTML = html
        const text = div.textContent || ''
        return text ? `<p>${text.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>')}</p>` : ''
      },
      transformPastedText(text) {
        return text
      },
    },
  })

  // Synchroniser le contenu externe avec l'éditeur
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content || '')
    }
  }, [content, editor])

  const isActive = useCallback((type: string) => {
    return editor?.isActive(type) ?? false
  }, [editor])

  if (!editor) {
    return (
      <div className={`border border-gray-300 rounded-xl overflow-hidden bg-white ${className}`}>
        <div className="flex gap-1 p-2 border-b border-gray-200 bg-gray-50">
          <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="p-3" style={{ minHeight: `${rows * 24}px` }}>
          <div className="h-4 bg-gray-100 rounded animate-pulse"></div>
        </div>
      </div>
    )
  }

  return (
    <div className={`border border-gray-300 rounded-xl overflow-hidden bg-white focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all ${className}`}>
      {/* Toolbar minimaliste */}
      <div className="flex gap-1 p-2 border-b border-gray-200 bg-gray-50">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`w-8 h-8 rounded flex items-center justify-center text-sm font-bold transition-all ${
            isActive('bold')
              ? 'bg-espresso text-white'
              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
          }`}
          title="Gras (Ctrl+B)"
        >
          B
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`w-8 h-8 rounded flex items-center justify-center text-sm italic transition-all ${
            isActive('italic')
              ? 'bg-espresso text-white'
              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
          }`}
          title="Italique (Ctrl+I)"
        >
          I
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`w-8 h-8 rounded flex items-center justify-center text-sm underline transition-all ${
            isActive('underline')
              ? 'bg-espresso text-white'
              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
          }`}
          title="Souligne (Ctrl+U)"
        >
          U
        </button>
      </div>

      {/* Zone d'edition */}
      <EditorContent
        editor={editor}
        className="prose prose-sm max-w-none [&_.ProseMirror]:p-3 [&_.ProseMirror]:min-h-[72px] [&_.ProseMirror]:focus:outline-none [&_.ProseMirror_p]:my-1 [&_.ProseMirror_p:first-child]:mt-0 [&_.ProseMirror_p:last-child]:mb-0"
        style={{ minHeight: `${rows * 24 + 24}px` }}
      />
    </div>
  )
}
