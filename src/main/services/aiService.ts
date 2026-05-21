import 'dotenv/config'

export async function chatWithAI(message: string): Promise<string> {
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
          role: 'user',
          content: message
        }
      ]
    })
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`API request failed (${response.status}): ${text}`)
  }

  const data = await response.json()

  return data.choices[0].message.content
}
