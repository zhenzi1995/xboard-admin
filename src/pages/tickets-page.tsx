import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  IconBolt,
  IconBrandTelegram,
  IconMessageCircle,
  IconPlus,
  IconSend,
  IconTicket,
} from '@tabler/icons-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { PaginationControls } from '@/components/ui/pagination-controls'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getApiErrorMessage } from '@/lib/api/errors'
import {
  closeTicket,
  createTicket,
  getTicketDetail,
  getTickets,
  replyTicket,
} from '@/lib/api/services/tickets'
import { formatDateTime } from '@/lib/format'
import type { Ticket as TicketItem, TicketDetail } from '@/lib/api/types'
import { useTranslation } from '@/lib/locale'

type TicketLevel = '0' | '1' | '2'
const ticketsPerPage = 8

const levelOptions = [
  { value: '0' as const, labelKey: 'tickets.low', className: 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-white/60' },
  { value: '1' as const, labelKey: 'tickets.medium', className: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-300' },
  { value: '2' as const, labelKey: 'tickets.high', className: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-300' },
] as const

function getLevel(level: number) {
  return levelOptions[level] ?? levelOptions[0]
}

function getStatus(ticket: TicketItem | TicketDetail, t: ReturnType<typeof useTranslation>['t']) {
  if (ticket.status === 1) {
    return { label: t('tickets.closed'), className: 'border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-white/55' }
  }
  // Xboard: 0=待客服回复, 1=客服已回复
  if (ticket.reply_status === 1) {
    return { label: t('tickets.replied'), className: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300' }
  }
  return { label: t('tickets.waiting'), className: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-300' }
}

function canUserReply(detail?: TicketDetail | null) {
  if (!detail || detail.status === 1) return false
  const messages = detail.message ?? []
  if (!messages.length) return true
  return !messages[messages.length - 1]?.is_me
}

export function TicketsPage() {
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [subject, setSubject] = useState('')
  const [level, setLevel] = useState<TicketLevel>('0')
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const { t } = useTranslation()

  const ticketsQuery = useQuery({ queryKey: ['tickets'], queryFn: getTickets })
  const detailQuery = useQuery({
    queryKey: ['ticket-detail', selectedId],
    queryFn: () => getTicketDetail(selectedId as number),
    enabled: selectedId != null && detailOpen,
    refetchInterval: detailOpen ? 5000 : false,
  })

  const createMutation = useMutation({
    mutationFn: createTicket,
    onSuccess: async () => {
      toast.success(t('toast.ticketSubmitted'))
      setCreateOpen(false)
      setSubject('')
      setLevel('0')
      setMessage('')
      await queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
    onError: () => toast.error(t('toast.ticketSubmitFailed')),
  })

  const closeMutation = useMutation({
    mutationFn: closeTicket,
    onSuccess: async () => {
      toast.success(t('toast.ticketClosed'))
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tickets'] }),
        queryClient.invalidateQueries({ queryKey: ['ticket-detail', selectedId] }),
      ])
    },
    onError: () => toast.error(t('toast.ticketCloseFailed')),
  })

  const replyMutation = useMutation({
    mutationFn: () => replyTicket(selectedId as number, reply.trim()),
    onSuccess: async () => {
      toast.success(t('toast.replySent'))
      setReply('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tickets'] }),
        queryClient.invalidateQueries({ queryKey: ['ticket-detail', selectedId] }),
      ])
    },
    onError: (error) => toast.error(getApiErrorMessage(error, t('toast.replyFailed'))),
  })

  function openDetail(id: number) {
    setSelectedId(id)
    setDetailOpen(true)
  }

  function submitTicket() {
    if (!subject.trim() || !message.trim()) return toast.error(t('toast.ticketRequired'))
    createMutation.mutate({ subject: subject.trim(), level, message: message.trim() })
  }

  const tickets = [...(ticketsQuery.data ?? [])].sort((a, b) => b.updated_at - a.updated_at)
  const totalPages = Math.max(1, Math.ceil(tickets.length / ticketsPerPage))
  const currentTicketsPage = Math.min(currentPage, totalPages)
  const paginatedTickets = tickets.slice((currentTicketsPage - 1) * ticketsPerPage, currentTicketsPage * ticketsPerPage)
  const detail = detailQuery.data
  const replyAllowed = canUserReply(detail)

  return (
    <>
      <div className='flex flex-col gap-6 pb-6'>
        <section className='relative min-h-[160px] overflow-hidden rounded-xl border border-primary/15 bg-card'>
          <div className='absolute -left-20 -top-20 size-64 rounded-full bg-primary/35 blur-3xl' />
          <div className='absolute right-12 top-3 size-36 rounded-full bg-sky-400/20 blur-3xl' />
          <div className='relative flex min-h-[160px] justify-between gap-4 border border-white/40 bg-white/45 p-[25px] backdrop-blur-3xl dark:border-white/5 dark:bg-black/20'>
            <div>
              <h1 className='text-xl font-semibold'>{t('tickets.hero')}</h1>
              <p className='mt-2 text-sm text-muted-foreground'>{t('tickets.heroDesc')}</p>
              <Button className='mt-4 rounded-full' onClick={() => setCreateOpen(true)}>
                <IconPlus className='size-4' />
                {t('tickets.new')}
              </Button>
            </div>
            <div className='hidden shrink-0 self-center sm:flex'>
              <IconTicket className='size-24 text-primary/80' stroke={1.15} />
            </div>
          </div>
        </section>

        <section className='overflow-hidden rounded-xl border border-border/70 bg-card'>
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[920px] text-left text-sm'>
              <thead className='border-b border-border/60 bg-muted/25 text-xs text-muted-foreground'>
                <tr>
                  <th className='px-5 py-4 font-medium'>{t('tickets.subject')}</th>
                  <th className='w-[100px] px-4 py-4 font-medium'>{t('tickets.level')}</th>
                  <th className='w-[100px] px-4 py-4 font-medium'>{t('tickets.status')}</th>
                  <th className='w-[180px] px-4 py-4 font-medium'>{t('tickets.createdAt')}</th>
                  <th className='w-[180px] px-4 py-4 font-medium'>{t('tickets.updatedAt')}</th>
                  <th className='w-[180px] px-4 py-4 text-right font-medium'>{t('tickets.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {ticketsQuery.isLoading ? (
                  <tr><td colSpan={6} className='px-5 py-16 text-center text-muted-foreground'>{t('tickets.loading')}</td></tr>
                ) : tickets.length ? paginatedTickets.map((ticket) => {
                  const ticketLevel = getLevel(ticket.level)
                  const status = getStatus(ticket, t)
                  return (
                    <tr key={ticket.id} className='border-b border-border/45 transition-colors last:border-b-0 hover:bg-muted/20'>
                      <td className='px-5 py-4'>
                        <div className='flex items-center gap-3'>
                          <IconBolt className='size-5 shrink-0 text-primary' />
                          <div>
                            <div className='font-medium text-foreground'>{ticket.subject}</div>
                            <div className='mt-1 text-xs text-muted-foreground'>#{ticket.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className='px-4 py-4'><Badge variant='outline' className={ticketLevel.className}>{t(ticketLevel.labelKey)}</Badge></td>
                      <td className='px-4 py-4'><Badge variant='outline' className={status.className}>{status.label}</Badge></td>
                      <td className='px-4 py-4 text-muted-foreground'>{formatDateTime(ticket.created_at)}</td>
                      <td className='px-4 py-4 text-muted-foreground'>{formatDateTime(ticket.updated_at)}</td>
                      <td className='px-4 py-4'>
                        <div className='flex justify-end gap-2'>
                          <Button size='sm' className='rounded-full' onClick={() => openDetail(ticket.id)}>{t('tickets.view')}</Button>
                          <Button size='sm' variant='destructive' className='rounded-full' disabled={ticket.status === 1 || closeMutation.isPending} onClick={() => closeMutation.mutate(ticket.id)}>{t('tickets.close')}</Button>
                        </div>
                      </td>
                    </tr>
                  )
                }) : (
                  <tr>
                    <td colSpan={6} className='px-5 py-20 text-center'>
                      <IconMessageCircle className='mx-auto size-10 text-muted-foreground/45' />
                      <div className='mt-3 text-sm text-muted-foreground'>{t('tickets.empty')}</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {!ticketsQuery.isLoading ? (
            <PaginationControls
              page={currentTicketsPage}
              totalPages={totalPages}
              totalItems={tickets.length}
              pageSize={ticketsPerPage}
              itemLabel='个工单'
              className='m-4'
              onPageChange={setCurrentPage}
            />
          ) : null}
        </section>
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('tickets.new')}</DialogTitle>
            <DialogDescription>{t('tickets.newDesc')}</DialogDescription>
          </DialogHeader>
          <div className='space-y-4 pt-2'>
            <div>
              <div className='mb-2 text-sm'>{t('tickets.subject')}</div>
              <Input value={subject} onChange={(event) => setSubject(event.target.value)} />
            </div>
            <div>
              <div className='mb-2 text-sm'>{t('tickets.level')}</div>
              <Select value={level} onValueChange={(value) => setLevel(value as TicketLevel)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {levelOptions.map((item) => <SelectItem key={item.value} value={item.value}>{t(item.labelKey)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <div className='mb-2 text-sm'>{t('tickets.content')}</div>
              <Input value={message} onChange={(event) => setMessage(event.target.value)} />
            </div>
            <div className='flex justify-end gap-2'>
              <Button variant='outline' onClick={() => setCreateOpen(false)}>{t('tickets.cancel')}</Button>
              <Button onClick={submitTicket} disabled={createMutation.isPending}>{createMutation.isPending ? t('tickets.submitting') : t('tickets.submit')}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
        <SheetContent side='right' className='w-full gap-0 border-l border-border/70 bg-card p-0 shadow-[-22px_0_60px_rgba(0,0,0,0.2)] sm:max-w-[540px]'>
          <SheetHeader className='min-h-[112px] justify-center border-b border-border/60 px-6 py-5 pr-14'>
            <SheetTitle className='text-lg leading-7'>{detail?.subject ?? t('tickets.detail')}</SheetTitle>
            <SheetDescription className='flex flex-wrap gap-2 pt-1'>
              {detail ? (
                <>
                  <Badge variant='outline' className={getLevel(detail.level).className}>{t(getLevel(detail.level).labelKey)}</Badge>
                  <Badge variant='outline' className={getStatus(detail, t).className}>{getStatus(detail, t).label}</Badge>
                </>
              ) : t('tickets.loadingChat')}
            </SheetDescription>
          </SheetHeader>

          <div className='flex-1 space-y-5 overflow-y-auto bg-muted/10 px-5 py-5'>
            {detailQuery.isLoading ? <div className='py-16 text-center text-sm text-muted-foreground'>{t('tickets.chatLoading')}</div> : null}
            {detail?.message.map((item, index) => (
              <div key={`${item.created_at}-${index}`} className={`flex gap-3 ${item.is_me ? 'flex-row-reverse' : ''}`}>
                <div className={`flex size-9 shrink-0 items-center justify-center rounded-full ${item.is_me ? 'bg-primary/15 text-primary' : 'bg-sky-500/15 text-sky-500'}`}>
                  {item.is_me ? <IconBrandTelegram className='size-5' /> : <IconMessageCircle className='size-5' />}
                </div>
                <div className={`max-w-[82%] ${item.is_me ? 'text-right' : ''}`}>
                  <div className='text-xs text-muted-foreground'>{formatDateTime(item.created_at)} · {item.is_me ? t('tickets.me') : t('tickets.admin')}</div>
                  <div className='mt-1 rounded-xl border border-border/60 bg-card px-3 py-2 text-left text-sm leading-6'>{item.message}</div>
                </div>
              </div>
            ))}
          </div>

          <div className='border-t border-border/60 bg-card p-4'>
            {detail && !replyAllowed ? (
              <p className='mb-2 text-xs text-amber-700 dark:text-amber-300'>{t('tickets.waitAdminHint')}</p>
            ) : null}
            <textarea
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              placeholder={replyAllowed ? t('tickets.replyPlaceholder') : t('tickets.waitAdminHint')}
              disabled={!replyAllowed}
              rows={3}
              className='w-full resize-none rounded-lg border border-border bg-background/45 px-3 py-2 text-sm outline-none transition focus:border-primary/55 focus:ring-2 focus:ring-primary/10 disabled:opacity-60'
            />
            <Button
              className='mt-3 w-full'
              onClick={() => {
                if (!reply.trim() || !detail) return
                if (!replyAllowed) {
                  toast.error(t('tickets.waitAdminHint'))
                  return
                }
                replyMutation.mutate()
              }}
              disabled={!reply.trim() || !replyAllowed || replyMutation.isPending}
            >
              <IconSend className='size-4' />
              {replyMutation.isPending ? t('tickets.sending') : t('tickets.send')}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
