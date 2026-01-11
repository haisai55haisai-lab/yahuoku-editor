'use client';

import { useState, useRef, useEffect } from 'react';
import { Copy, AlertCircle, CheckCircle2, Moon, Sun, Wand2, Minimize2, Eye, Edit3, Type, Bold, Palette, Square, Heading, Table, List, Undo, Redo, Image as ImageIcon, Link as LinkIcon, Minus, Highlighter, Power } from 'lucide-react';
import { inlineCSS, minifyHTML } from '@/lib/htmlProcessor';

const ALLOWED_TAGS = ['div', 'span', 'p', 'br', 'hr', 'table', 'tr', 'td', 'th', 'tbody', 'b', 'i', 'u', 'font', 'strong', 'center', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'img'];
const MAX_CHARS = 25000;

interface ValidationError {
  type: 'error' | 'warning';
  message: string;
}

export default function Home() {
  const [htmlContent, setHtmlContent] = useState('');
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [charCount, setCharCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const editableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Update iframe content
    if (iframeRef.current) {
      const iframeDoc = iframeRef.current.contentDocument;
      if (iframeDoc) {
        iframeDoc.open();
        iframeDoc.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <meta charset="utf-8">
              <style>
                body { margin: 0; padding: 16px; font-family: sans-serif; }
              </style>
            </head>
            <body ${editMode ? 'contenteditable="true"' : ''}>${htmlContent}</body>
          </html>
        `);
        iframeDoc.close();

        if (editMode) {
          // Listen for changes in edit mode
          const body = iframeDoc.body;
          let debounceTimer: NodeJS.Timeout;

          const handleInput = () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
              if (body) {
                setHtmlContent(body.innerHTML);
              }
            }, 300);
          };

          body.addEventListener('input', handleInput);
          body.addEventListener('blur', handleInput);

          return () => {
            body.removeEventListener('input', handleInput);
            body.removeEventListener('blur', handleInput);
            clearTimeout(debounceTimer);
          };
        }
      }
    }
  }, [editMode]);

  useEffect(() => {
    // Update character count
    setCharCount(htmlContent.length);

    // Validate
    validateContent(htmlContent);
  }, [htmlContent]);

  // Apply formatting command
  const applyFormat = (command: string, value?: string) => {
    if (iframeRef.current && editMode) {
      const iframeDoc = iframeRef.current.contentDocument;
      if (iframeDoc) {
        iframeDoc.execCommand(command, false, value);
      }
    }
  };

  // Undo/Redo
  const handleUndo = () => {
    if (iframeRef.current && editMode) {
      const iframeDoc = iframeRef.current.contentDocument;
      if (iframeDoc) {
        iframeDoc.execCommand('undo', false);
      }
    }
  };

  const handleRedo = () => {
    if (iframeRef.current && editMode) {
      const iframeDoc = iframeRef.current.contentDocument;
      if (iframeDoc) {
        iframeDoc.execCommand('redo', false);
      }
    }
  };

  // Insert HTML template
  const insertTemplate = (html: string) => {
    if (iframeRef.current && editMode) {
      const iframeDoc = iframeRef.current.contentDocument;
      if (iframeDoc) {
        iframeDoc.execCommand('insertHTML', false, html);
      }
    }
  };

  // Insert image
  const insertImage = () => {
    const url = prompt('画像のURL (https://で始まる必要があります):');
    if (url && url.startsWith('https://')) {
      insertTemplate(`<img src="${url}" style="max-width:100%; height:auto;" alt="商品画像">`);
    } else if (url) {
      alert('URLはhttps://で始まる必要があります');
    }
  };

  // Insert link
  const insertLink = () => {
    const url = prompt('リンク先URL:');
    if (url) {
      const text = prompt('リンクテキスト:', 'こちら');
      if (text) {
        insertTemplate(`<a href="${url}" target="_blank" style="color:#0066cc; text-decoration:underline;">${text}</a>`);
      }
    }
  };

  // Template generators
  const templates = {
    borderBox: () => `<p style="margin:15px 0; padding:10px; background:#fff0f5; border:1px solid #e75480; border-radius:6px; font-weight:bold; color:#e75480; text-align:center;">ここに重要なメッセージを入力</p>`,

    attentionBox: () => `<p style="margin:15px 0; padding:10px; background:#fff8dc; border:2px solid #ffa500; border-radius:6px;"><span style="color:#ff6347; font-weight:bold;">※おまけですので、商品はその都度ランダムとなります。</span></p>`,

    blueBox: () => `<p style="margin:15px 0; padding:10px; background:#e6f3ff; border:2px solid #3399ff; border-radius:6px; color:#0066cc;">お知らせやポイントを記載</p>`,

    greenBox: () => `<p style="margin:15px 0; padding:10px; background:#e8f5e9; border:2px solid #4caf50; border-radius:6px; color:#2e7d32;">✓ チェックポイントや安心情報</p>`,

    heading: () => `<h3 style="color:#4682b4; border-bottom:2px solid #4682b4; padding-bottom:5px; margin:20px 0 10px 0;"><span style="color:#4682b4;">◆</span> 見出しタイトル <span style="color:#4682b4;">◆</span></h3>`,

    heading2: () => `<h4 style="background:#f0f0f0; padding:8px; border-left:4px solid #ff6347; margin:15px 0;">小見出し</h4>`,

    table: () => `<table style="width:100%; border-collapse:collapse; margin:10px 0;"><tbody><tr><td style="border:1px solid #ddd; padding:8px; background:#f9f9f9; font-weight:bold;">項目1</td><td style="border:1px solid #ddd; padding:8px;">内容1</td></tr><tr><td style="border:1px solid #ddd; padding:8px; background:#f9f9f9; font-weight:bold;">項目2</td><td style="border:1px solid #ddd; padding:8px;">内容2</td></tr></tbody></table>`,

    list: () => `<ul><li>リスト項目1</li><li>リスト項目2</li><li>リスト項目3</li></ul>`,

    hr: () => `<hr style="border:none; border-top:2px solid #ddd; margin:20px 0;">`
  };

  const validateContent = (content: string) => {
    const errors: ValidationError[] = [];

    // Character count validation
    if (content.length > MAX_CHARS) {
      errors.push({
        type: 'error',
        message: `文字数制限を超えています (${content.length} / ${MAX_CHARS})`
      });
    }

    // Tag validation
    const tagRegex = /<(\/?)([\w-]+)(?:\s[^>]*)?\s*>/g;
    let match;
    while ((match = tagRegex.exec(content)) !== null) {
      const tagName = match[2].toLowerCase();
      if (!ALLOWED_TAGS.includes(tagName)) {
        errors.push({
          type: 'warning',
          message: `許可されていないタグが使用されています: <${tagName}>`
        });
      }
    }

    // Image src validation
    const imgRegex = /<img[^>]+src=["']([^"']+)["']/gi;
    let imgMatch;
    while ((imgMatch = imgRegex.exec(content)) !== null) {
      const src = imgMatch[1];
      if (!src.startsWith('https://')) {
        errors.push({
          type: 'warning',
          message: `画像URLはhttps://で始まる必要があります: ${src}`
        });
      }
    }

    // Link href validation
    const linkRegex = /<a[^>]+href=["']([^"']+)["']/gi;
    let linkMatch;
    while ((linkMatch = linkRegex.exec(content)) !== null) {
      const href = linkMatch[1];
      if (!href.startsWith('https://') && !href.startsWith('http://') && !href.startsWith('#')) {
        errors.push({
          type: 'warning',
          message: `リンクURLはhttps://で始まる必要があります: ${href}`
        });
      }
    }

    setValidationErrors(errors);
  };

  const handleInlineCSS = () => {
    const inlined = inlineCSS(htmlContent);
    setHtmlContent(inlined);
  };

  const handleMinify = () => {
    const minified = minifyHTML(htmlContent);
    setHtmlContent(minified);
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(htmlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShutdown = async () => {
    if (confirm('アプリケーションを終了しますか？\n保存していない変更は失われます。')) {
      try {
        // サーバー停止APIを呼び出す
        await fetch('/api/shutdown', { method: 'POST' });
        // ユーザーに通知
        alert('アプリケーションを終了しました。\nブラウザのタブを閉じてください。');
        // タブを閉じる試み
        window.close();
      } catch (error) {
        alert('終了に失敗しました。\nターミナルでCtrl+Cを押してサーバーを停止してください。');
      }
    }
  };

  const getCharCountColor = () => {
    const percentage = (charCount / MAX_CHARS) * 100;
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-orange-600';
    return 'text-gray-600';
  };

  return (
    <div>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              ヤフオク商品説明文エディタ
            </h1>
            <button
              onClick={handleShutdown}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              title="アプリケーションを終了"
            >
              <Power className="w-4 h-4" />
              終了
            </button>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex h-[calc(100vh-140px)]">
          {/* Left Panel - Editor */}
          <div className="flex-1 flex flex-col border-r border-gray-200">
            <div className="bg-white px-4 py-2 border-b border-gray-200 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">HTMLソース</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleInlineCSS}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                  title="CSSをインライン化"
                >
                  <Wand2 className="w-4 h-4" />
                  CSS変換
                </button>
                <button
                  onClick={handleMinify}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
                  title="HTMLを圧縮"
                >
                  <Minimize2 className="w-4 h-4" />
                  圧縮
                </button>
                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'コピー済み' : 'コピー'}
                </button>
              </div>
            </div>
            <textarea
              value={htmlContent}
              onChange={(e) => setHtmlContent(e.target.value)}
              className="flex-1 p-4 font-mono text-sm bg-white text-gray-900 resize-none focus:outline-none"
              placeholder="HTMLコードを入力してください..."
              spellCheck={false}
            />
          </div>

          {/* Right Panel - Preview & Validation */}
          <div className="flex-1 flex flex-col">
            <div className="bg-white px-4 py-2 border-b border-gray-200 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">
                {editMode ? 'ビジュアルエディタ (800px)' : 'プレビュー (800px)'}
              </span>
              <button
                onClick={() => setEditMode(!editMode)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md transition-colors ${
                  editMode
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {editMode ? <Eye className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                {editMode ? 'プレビュー' : '編集モード'}
              </button>
            </div>

            {/* Formatting Toolbar - shown only in edit mode */}
            {editMode && (
              <>
                <div className="bg-white px-4 py-2 border-b border-gray-200 flex items-center gap-2 flex-wrap">
                  <button
                    onClick={handleUndo}
                    className="p-2 hover:bg-gray-100 rounded text-gray-900"
                    title="元に戻す (Ctrl+Z)"
                  >
                    <Undo className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleRedo}
                    className="p-2 hover:bg-gray-100 rounded text-gray-900"
                    title="やり直す (Ctrl+Y)"
                  >
                    <Redo className="w-4 h-4" />
                  </button>
                  <div className="w-px h-6 bg-gray-300 mx-1"></div>
                  <div className="text-xs font-medium text-gray-600 mr-2">書式:</div>
                  <button
                    onClick={() => applyFormat('bold')}
                    className="p-2 hover:bg-gray-100 rounded text-gray-900"
                    title="太字"
                  >
                    <Bold className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => applyFormat('italic')}
                    className="p-2 hover:bg-gray-100 rounded italic text-gray-900"
                    title="斜体"
                  >
                    <Type className="w-4 h-4" />
                  </button>
                  <select
                    onChange={(e) => applyFormat('fontSize', e.target.value)}
                    className="px-2 py-1 text-sm border border-gray-300 rounded bg-white text-gray-900"
                    defaultValue=""
                  >
                    <option value="" disabled>文字サイズ</option>
                    <option value="1">極小</option>
                    <option value="2">小</option>
                    <option value="3">標準</option>
                    <option value="4">大</option>
                    <option value="5">特大</option>
                    <option value="6">極大</option>
                  </select>
                  <input
                    type="color"
                    onChange={(e) => applyFormat('foreColor', e.target.value)}
                    className="w-8 h-8 border border-gray-300 rounded cursor-pointer bg-white"
                    title="文字色"
                  />
                  <input
                    type="color"
                    onChange={(e) => applyFormat('backColor', e.target.value)}
                    className="w-8 h-8 border border-gray-300 rounded cursor-pointer bg-white"
                    title="背景色"
                  />
                  <div className="w-px h-6 bg-gray-300 mx-1"></div>
                  <button
                    onClick={() => applyFormat('justifyLeft')}
                    className="px-3 py-1 text-sm hover:bg-gray-100 rounded border border-gray-300 text-gray-900 font-medium"
                    title="左揃え"
                  >
                    左揃え
                  </button>
                  <button
                    onClick={() => applyFormat('justifyCenter')}
                    className="px-3 py-1 text-sm hover:bg-gray-100 rounded border border-gray-300 text-gray-900 font-medium"
                    title="中央揃え"
                  >
                    中央
                  </button>
                  <button
                    onClick={() => applyFormat('justifyRight')}
                    className="px-3 py-1 text-sm hover:bg-gray-100 rounded border border-gray-300 text-gray-900 font-medium"
                    title="右揃え"
                  >
                    右揃え
                  </button>
                </div>
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex items-center gap-2 flex-wrap">
                  <div className="text-xs font-medium text-gray-600 mr-2">挿入:</div>
                  <button
                    onClick={insertImage}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="画像"
                  >
                    <ImageIcon className="w-3 h-3" />
                    画像
                  </button>
                  <button
                    onClick={insertLink}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="リンク"
                  >
                    <LinkIcon className="w-3 h-3" />
                    リンク
                  </button>
                  <button
                    onClick={() => insertTemplate(templates.hr())}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="区切り線"
                  >
                    <Minus className="w-3 h-3" />
                    区切り線
                  </button>
                  <div className="w-px h-6 bg-gray-300 mx-1"></div>
                  <div className="text-xs font-medium text-gray-600 mr-2">装飾枠:</div>
                  <button
                    onClick={() => insertTemplate(templates.borderBox())}
                    className="flex items-center gap-1 px-2 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="ピンク枠"
                  >
                    <Square className="w-3 h-3 text-pink-500" />
                    ピンク
                  </button>
                  <button
                    onClick={() => insertTemplate(templates.attentionBox())}
                    className="flex items-center gap-1 px-2 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="オレンジ注意枠"
                  >
                    <Square className="w-3 h-3 text-orange-500" />
                    注意
                  </button>
                  <button
                    onClick={() => insertTemplate(templates.blueBox())}
                    className="flex items-center gap-1 px-2 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="青枠"
                  >
                    <Square className="w-3 h-3 text-blue-500" />
                    青
                  </button>
                  <button
                    onClick={() => insertTemplate(templates.greenBox())}
                    className="flex items-center gap-1 px-2 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="緑枠"
                  >
                    <Square className="w-3 h-3 text-green-500" />
                    緑
                  </button>
                  <div className="w-px h-6 bg-gray-300 mx-1"></div>
                  <button
                    onClick={() => insertTemplate(templates.heading())}
                    className="flex items-center gap-1 px-2 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="見出し"
                  >
                    <Heading className="w-3 h-3" />
                    見出し
                  </button>
                  <button
                    onClick={() => insertTemplate(templates.heading2())}
                    className="flex items-center gap-1 px-2 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="小見出し"
                  >
                    <Heading className="w-3 h-3" />
                    小見出し
                  </button>
                  <button
                    onClick={() => insertTemplate(templates.table())}
                    className="flex items-center gap-1 px-2 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="表"
                  >
                    <Table className="w-3 h-3" />
                    表
                  </button>
                  <button
                    onClick={() => insertTemplate(templates.list())}
                    className="flex items-center gap-1 px-2 py-1.5 text-xs hover:bg-white rounded border border-gray-300 text-gray-900"
                    title="リスト"
                  >
                    <List className="w-3 h-3" />
                    リスト
                  </button>
                </div>
              </>
            )}

            <div className="flex-1 overflow-auto bg-gray-100 p-4">
              <div className="mx-auto bg-white" style={{ width: '800px' }}>
                <iframe
                  ref={iframeRef}
                  className="w-full border-0"
                  style={{ minHeight: '100vh' }}
                  title={editMode ? 'Editor' : 'Preview'}
                />
              </div>
            </div>

            {/* Validation Errors */}
            {validationErrors.length > 0 && (
              <div className="bg-white border-t border-gray-200 max-h-48 overflow-auto">
                <div className="px-4 py-2 border-b border-gray-200">
                  <span className="text-sm font-medium text-gray-700">検証結果</span>
                </div>
                <div className="p-2 space-y-1">
                  {validationErrors.map((error, index) => (
                    <div
                      key={index}
                      className={`flex items-start gap-2 p-2 rounded text-sm ${
                        error.type === 'error'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-yellow-50 text-yellow-700'
                      }`}
                    >
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{error.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status Bar */}
        <div className="bg-white border-t border-gray-200 px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className={`text-sm font-mono ${getCharCountColor()}`}>
                {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()} 文字
              </span>
              {validationErrors.length > 0 && (
                <span className="text-sm text-gray-600">
                  {validationErrors.filter(e => e.type === 'error').length} エラー, {validationErrors.filter(e => e.type === 'warning').length} 警告
                </span>
              )}
            </div>
            {validationErrors.length === 0 && charCount > 0 && (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle2 className="w-4 h-4" />
                <span className="text-sm">検証OK</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
