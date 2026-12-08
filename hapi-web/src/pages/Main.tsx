import { useState } from 'react'
import type { Profile } from '../api/types'
import { BottomTabs, type MobileTab } from '../components/BottomTabs'
import { ChatPanel } from '../components/ChatPanel'
import { Header } from '../components/Header'
import { Timeline } from '../components/Timeline'
import { useChat } from '../hooks/useChat'
import { DESKTOP_QUERY, useMediaQuery } from '../hooks/useMediaQuery'
import { useSchedule } from '../hooks/useSchedule'
import { toISODate } from '../utils/time'

export const REPLAN_MESSAGE = 'Can you re-plan the rest of my day?'

export default function Main({ profile }: { profile: Profile }) {
  const [today] = useState(() => new Date())
  const date = toISODate(today)
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const [tab, setTab] = useState<MobileTab>('chat')
  const { data: schedule } = useSchedule(date)
  const chat = useChat(profile.name)

  function replan() {
    if (chat.send(REPLAN_MESSAGE) && !isDesktop) setTab('chat')
  }

  const header = (
    <Header date={today} name={profile.name} rings={schedule?.rings} streakDays={schedule?.streakDays ?? 0} compact={!isDesktop} />
  )
  const timelineProps = {
    date,
    workStart: profile.workStart,
    workEnd: profile.workEnd,
    onReplan: replan,
    replanDisabled: chat.isSending,
  }

  if (isDesktop) {
    return (
      <div className="min-h-dvh bg-page">
        {header}
        <main className="mx-auto flex max-w-[1440px] flex-wrap items-start gap-6 p-6">
          <ChatPanel chat={chat} className="h-[760px] flex-[999_1_560px]" />
          <Timeline {...timelineProps} className="max-h-[760px] flex-[1_1_460px]" />
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-dvh flex-col bg-page">
      {header}
      <main className="flex min-h-0 flex-1 flex-col p-3">
        {tab === 'chat' ? <ChatPanel chat={chat} className="flex-1" /> : <Timeline {...timelineProps} className="flex-1" />}
      </main>
      <BottomTabs active={tab} onChange={setTab} />
    </div>
  )
}
