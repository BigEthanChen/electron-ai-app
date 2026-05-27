import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import cpp from 'highlight.js/lib/languages/cpp'
import csharp from 'highlight.js/lib/languages/csharp'
import css from 'highlight.js/lib/languages/css'
import go from 'highlight.js/lib/languages/go'
import java from 'highlight.js/lib/languages/java'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import markdownLanguage from 'highlight.js/lib/languages/markdown'
import python from 'highlight.js/lib/languages/python'
import rust from 'highlight.js/lib/languages/rust'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'
import katex from 'katex'
import { Marked, type RendererObject, type Tokens } from 'marked'

type GenericToken = Tokens.Generic & {
  displayMode?: boolean
  emoji?: string
  name?: string
  text?: string
}

const emojiMap: Record<string, string> = {
  '+1': '👍',
  '-1': '👎',
  clap: '👏',
  confused: '😕',
  cry: '😢',
  eyes: '👀',
  facepalm: '🤦',
  fire: '🔥',
  flushed: '😳',
  grin: '😁',
  hug: '🤗',
  heart: '❤️',
  heart_eyes: '😍',
  information_source: 'ℹ️',
  joy: '😂',
  laugh: '😆',
  mind_blown: '🤯',
  ok_hand: '👌',
  party: '🥳',
  pray: '🙏',
  question: '❓',
  rocket: '🚀',
  sad: '😔',
  scream: '😱',
  smile: '😄',
  sob: '😭',
  sparkles: '✨',
  tada: '🎉',
  thinking: '🤔',
  thumbsdown: '👎',
  thumbsup: '👍',
  trophy: '🏆',
  warning: '⚠️',
  wink: '😉'
}

const allowedMathTags = [
  'annotation',
  'math',
  'menclose',
  'mfrac',
  'mglyph',
  'mi',
  'mlabeledtr',
  'mmultiscripts',
  'mn',
  'mo',
  'mover',
  'mpadded',
  'mphantom',
  'mroot',
  'mrow',
  'ms',
  'mspace',
  'msqrt',
  'mstyle',
  'msub',
  'msubsup',
  'msup',
  'mtable',
  'mtd',
  'mtext',
  'mtr',
  'munder',
  'munderover',
  'semantics'
]

const allowedHtmlTags = [
  'a',
  'blockquote',
  'button',
  'br',
  'code',
  'del',
  'div',
  'em',
  'figcaption',
  'figure',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'img',
  'li',
  'ol',
  'p',
  'pre',
  'span',
  'strong',
  'table',
  'tbody',
  'td',
  'th',
  'thead',
  'tr',
  'ul'
]

const allowedAttributes = [
  'alt',
  'aria-hidden',
  'class',
  'colspan',
  'decoding',
  'encoding',
  'href',
  'loading',
  'rel',
  'rowspan',
  'src',
  'style',
  'target',
  'title',
  'xmlns'
]

const languageAliases: Record<string, string> = {
  js: 'javascript',
  md: 'markdown',
  py: 'python',
  sh: 'bash',
  ts: 'typescript',
  yml: 'yaml'
}

const registerLanguages = (): void => {
  hljs.registerLanguage('bash', bash)
  hljs.registerLanguage('c', cpp)
  hljs.registerLanguage('cpp', cpp)
  hljs.registerLanguage('csharp', csharp)
  hljs.registerLanguage('css', css)
  hljs.registerLanguage('go', go)
  hljs.registerLanguage('html', xml)
  hljs.registerLanguage('java', java)
  hljs.registerLanguage('javascript', javascript)
  hljs.registerLanguage('json', json)
  hljs.registerLanguage('markdown', markdownLanguage)
  hljs.registerLanguage('python', python)
  hljs.registerLanguage('rust', rust)
  hljs.registerLanguage('shell', bash)
  hljs.registerLanguage('sql', sql)
  hljs.registerLanguage('typescript', typescript)
  hljs.registerLanguage('vue', xml)
  hljs.registerLanguage('xml', xml)
  hljs.registerLanguage('yaml', yaml)
}

registerLanguages()

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

const escapeAttribute = (value: string): string => escapeHtml(value).replace(/`/g, '&#96;')

const decodeEscapedUnicode = (value: string): string =>
  value
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, (fullMatch: string, codePoint: string) => {
      const parsed = Number.parseInt(codePoint, 16)
      return Number.isFinite(parsed) && parsed <= 0x10ffff
        ? String.fromCodePoint(parsed)
        : fullMatch
    })
    .replace(/\\u([0-9a-fA-F]{4})/g, (_fullMatch: string, codeUnit: string) =>
      String.fromCharCode(Number.parseInt(codeUnit, 16))
    )
    .replace(/\\x([0-9a-fA-F]{2})/g, (_fullMatch: string, codeUnit: string) =>
      String.fromCharCode(Number.parseInt(codeUnit, 16))
    )

const sanitizeUrl = (href: string, image = false): string => {
  const value = href.trim()

  if (!value) return ''
  if (/^(#|\/|\.{1,2}\/)/.test(value)) return value

  const safeProtocolPattern = image
    ? /^(https?:|file:|blob:|data:image\/(?:png|jpe?g|gif|webp|svg\+xml);base64,)/i
    : /^(https?:|mailto:|file:)/i

  return safeProtocolPattern.test(value) ? value : ''
}

const normalizeLanguage = (language?: string): string => {
  const normalized = (language ?? '').split(/\s+/)[0].toLowerCase()
  return languageAliases[normalized] ?? normalized
}

const renderMath = (text: string, displayMode: boolean): string =>
  katex.renderToString(text.trim(), {
    displayMode,
    output: 'htmlAndMathml',
    strict: false,
    throwOnError: false,
    trust: false
  })

const renderer: RendererObject<string, string> = {
  code({ text, lang }: Tokens.Code): string {
    const language = normalizeLanguage(lang)
    const hasLanguage = Boolean(language && hljs.getLanguage(language))
    const highlighted = hasLanguage
      ? hljs.highlight(text, { language, ignoreIllegals: true })
      : hljs.highlightAuto(text)
    const label = hasLanguage ? language : highlighted.language || 'code'

    return [
      '<div class="code-block">',
      '<div class="code-toolbar">',
      `<span>${escapeHtml(label)}</span>`,
      '<button class="copy-btn" title="复制代码"></button>',
      '</div>',
      `<pre><code class="hljs language-${escapeAttribute(label)}">${highlighted.value}</code></pre>`,
      '</div>'
    ].join('')
  },
  codespan({ text }: Tokens.Codespan): string {
    return `<code>${escapeHtml(text)}</code>`
  },
  html({ text }: Tokens.HTML | Tokens.Tag): string {
    return escapeHtml(text).replace(/\n/g, '<br>')
  },
  image({ href, title, text }: Tokens.Image): string {
    const src = sanitizeUrl(href, true)
    const label = text || '图片'

    if (!src) return `<span class="markdown-image-fallback">${escapeHtml(label)}</span>`

    const safeTitle = title ? ` title="${escapeAttribute(title)}"` : ''
    const caption = text ? `<figcaption>${escapeHtml(text)}</figcaption>` : ''

    return [
      '<figure class="markdown-image">',
      `<img src="${escapeAttribute(src)}" alt="${escapeAttribute(label)}"${safeTitle} loading="lazy" decoding="async" />`,
      `<div class="markdown-image-fallback" aria-hidden="true">${escapeHtml(label)}</div>`,
      caption,
      '</figure>'
    ].join('')
  },
  link({ href, title, tokens }: Tokens.Link): string {
    const safeHref = sanitizeUrl(href)
    const label = this.parser.parseInline(tokens)

    if (!safeHref) return label

    const safeTitle = title ? ` title="${escapeAttribute(title)}"` : ''

    return `<a href="${escapeAttribute(safeHref)}"${safeTitle} target="_blank" rel="noreferrer noopener">${label}</a>`
  }
}

const markdown = new Marked({
  breaks: true,
  async: false,
  gfm: true,
  renderer,
  extensions: [
    {
      name: 'mathBlock',
      level: 'block',
      start(src: string): number | void {
        const match = src.match(/\$\$|\\\[/)
        return match?.index
      },
      tokenizer(src: string): GenericToken | undefined {
        const dollarMatch = src.match(/^\$\$[ \t]*\n?([\s\S]+?)\n?\$\$(?:[ \t]*(?:\n|$))/)

        if (dollarMatch) {
          return {
            type: 'mathBlock',
            raw: dollarMatch[0],
            text: dollarMatch[1],
            displayMode: true
          }
        }

        const bracketMatch = src.match(/^\\\[[ \t]*\n?([\s\S]+?)\n?\\\](?:[ \t]*(?:\n|$))/)

        if (!bracketMatch) return undefined

        return {
          type: 'mathBlock',
          raw: bracketMatch[0],
          text: bracketMatch[1],
          displayMode: true
        }
      },
      renderer(token: GenericToken): string {
        return renderMath(token.text ?? '', true)
      }
    },
    {
      name: 'inlineMath',
      level: 'inline',
      start(src: string): number | void {
        const match = src.match(/\$|\\\(/)
        return match?.index
      },
      tokenizer(src: string): GenericToken | undefined {
        const parenMatch = src.match(/^\\\(([\s\S]+?)\\\)/)

        if (parenMatch) {
          return {
            type: 'inlineMath',
            raw: parenMatch[0],
            text: parenMatch[1],
            displayMode: false
          }
        }

        const dollarMatch = src.match(/^\$(?!\$|\s)((?:\\.|[^\n$\\])+?)\$(?!\$|\d)/)

        if (!dollarMatch || /\s$/.test(dollarMatch[1])) return undefined

        return {
          type: 'inlineMath',
          raw: dollarMatch[0],
          text: dollarMatch[1],
          displayMode: false
        }
      },
      renderer(token: GenericToken): string {
        return renderMath(token.text ?? '', false)
      }
    },
    {
      name: 'emoji',
      level: 'inline',
      start(src: string): number | void {
        const index = src.indexOf(':')
        return index === -1 ? undefined : index
      },
      tokenizer(src: string): GenericToken | undefined {
        const match = src.match(/^:([a-z0-9_+-]+):/i)
        const emoji = match ? emojiMap[match[1].toLowerCase()] : undefined

        if (!match || !emoji) return undefined

        return {
          type: 'emoji',
          raw: match[0],
          name: match[1],
          emoji
        }
      },
      renderer(token: GenericToken): string {
        return `<span class="emoji" title=":${escapeAttribute(token.name ?? '')}:">${token.emoji}</span>`
      }
    }
  ]
})

export const renderMarkdown = (content: string): string => {
  const rendered = markdown.parse(decodeEscapedUnicode(content), { async: false })

  return DOMPurify.sanitize(rendered, {
    ADD_ATTR: ['columnalign', 'display', 'rowalign'],
    ALLOWED_ATTR: allowedAttributes,
    ALLOWED_TAGS: [...allowedHtmlTags, ...allowedMathTags],
    ALLOW_DATA_ATTR: false
  })
}

export const bindCodeCopyButtons = (root: HTMLElement): void => {
  if (root.dataset.copyDelegation === 'true') return
  root.dataset.copyDelegation = 'true'

  root.addEventListener('click', async (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('.copy-btn')
    if (!button) return

    const block = button.closest<HTMLElement>('.code-block')
    const code = block?.querySelector('code')?.textContent ?? ''

    try {
      await navigator.clipboard.writeText(code)
    } catch {
      return
    }

    button.classList.add('copied')
    setTimeout(() => {
      button.classList.remove('copied')
    }, 2000)
  })
}

export const bindMarkdownImageFallbacks = (root: HTMLElement): void => {
  root.querySelectorAll<HTMLImageElement>('.markdown-image img').forEach((image) => {
    const figure = image.closest<HTMLElement>('.markdown-image')

    if (!figure) return

    const toggleFallback = (): void => {
      figure.classList.toggle('is-broken', !image.complete || image.naturalWidth === 0)
    }

    image.addEventListener('load', toggleFallback, { once: true })
    image.addEventListener(
      'error',
      () => {
        figure.classList.add('is-broken')
      },
      { once: true }
    )

    toggleFallback()
  })
}
