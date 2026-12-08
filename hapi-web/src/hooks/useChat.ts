import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { api } from '../api/client'
import { queryKeys } from '../api/queryClient'
import { useToast } from './useToast'

export interface ChatMessage {
  id: string
  role: 'hapi' | 'user'
  text: string
  quickReplies?: string[]
}

let messageCounter = 0
const nextId = () => `m${++messageCounter}`

export const GREETING_QUICK_REPLIES = ['Looks good', 'Make it lighter']

export function greetingFor(name: string): ChatMessage {
  return {
    id: nextId(),
    role: 'hapi',
    text: `Good to see you, ${name}. I've built your day around your goals — small steps, nothing heavy. How does it look?`,
    quickReplies: GREETING_QUICK_REPLIES,
  }
}

export type ChatController = ReturnType<typeof useChat>

export function useChat(name: string) {
  const queryClient = useQueryClient()
  const { showToast } = useToast()
  const [messages, setMessages] = useState<ChatMessage[]>(() => [greetingFor(name)])

  const mutation = useMutation({
    mutationFn: (message: string) => api.sendChat(message),
    onSuccess: (res) => {
      setMessages((prev) => [...prev, { id: nextId(), role: 'hapi', text: res.reply, quickReplies: res.quickReplies }])
      if (res.scheduleChanged) void queryClient.invalidateQueries({ queryKey: queryKeys.scheduleAll })
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: 'hapi', text: "I couldn't quite catch that — mind sending it again?" },
      ])
      showToast("Couldn't reach hapi just now. Let's try again in a moment.", 'error')
    },
  })

  function send(text: string): boolean {
    const message = text.trim()
    if (!message || mutation.isPending) return false
    setMessages((prev) => [...prev, { id: nextId(), role: 'user', text: message }])
    mutation.mutate(message)
    return true
  }

  return { messages, send, isSending: mutation.isPending }
}
