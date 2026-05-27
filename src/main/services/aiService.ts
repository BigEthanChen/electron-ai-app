import { ChatMessage } from '@/types/chat'
import 'dotenv/config'

/**
 * 当前AI请求控制器
 */
let currentController: AbortController | null = null

/**
 * 生成聊天标题
 * @param message
 * @returns
 */
export async function generateTitle(message: string): Promise<string> {
  const response = await fetch(`${process.env.BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.API_KEY}`
    },
    body: JSON.stringify({
      model: `${process.env.MODEL}`,
      messages: [
        {
          role: 'system',
          content: '请根据用户消息生成一个10字以内的聊天标题，不要带标点符号'
        },
        {
          role: 'user',
          content: message
        }
      ]
    })
  })

  const data = await response.json()

  return data.choices[0].message.content
}
/**
 * 流式调用 AI 对话接口
 * @param message 用户发送的消息
 * @param onChunk 每收到一个文本片段时的回调函数，用于实时传递给前端
 * @returns 最终返回空字符串（流式场景下不需要整体返回值）
 */
export async function chatWithAIStream(
  messages: ChatMessage[],
  onChunk: (content: string) => void
): Promise<string> {
  // 创建中断控制器
  currentController = new AbortController()

  // 1. 向 AI 接口发送流式请求
  const response = await fetch(`${process.env.BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.API_KEY}`
    },
    body: JSON.stringify({
      model: `${process.env.MODEL}`,
      stream: true, // 开启流式响应，AI 会逐字返回
      messages
    }),
    signal: currentController.signal
  })

  // 请求失败时抛出异常，附带状态码和错误信息
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`API request failed (${response.status}): ${text}`)
  }

  // 2. 获取流的读取器（"接上水管"）
  const reader = response.body?.getReader()

  if (!reader) throw new Error('No response body')

  // 3. 循环读取流中的数据块（"不断从水管里取水"）
  const decoder = new TextDecoder('utf-8')
  // 缓冲区：防止一条 SSE 消息被拆分到多个 chunk 中导致 JSON 解析失败
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()

    if (done) break // 流结束，跳出循环

    // stream: true 确保多字节字符（如中文）跨 chunk 时不会截断
    buffer += decoder.decode(value, { stream: true })

    // SSE 格式：每条数据以换行符分隔，按 \n 切割
    const lines = buffer.split('\n')

    // 最后一个元素可能是不完整的行，留在缓冲区等下次拼接
    buffer = lines.pop()!

    for (const line of lines) {
      if (!line.startsWith('data:')) continue

      const data = line.replace('data:', '').trim()

      // "[DONE]" 是流结束的标记
      if (data == '[DONE]') return ''

      try {
        const json = JSON.parse(data)

        // 从响应中提取本次增量文本内容
        const content = json.choices?.[0]?.delta?.content

        // 有内容就通过回调传递给调用方
        if (content) onChunk(content)
      } catch (error) {
        console.log('🚀 ~ chatWithAIStream ~ error:', error)
      }
    }
  }

  return ''
}

/**
 * 流终止函数
 */
export function stopAIStream(): void {
  currentController?.abort()
  currentController = null
}
