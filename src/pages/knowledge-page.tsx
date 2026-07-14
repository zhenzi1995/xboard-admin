import { useMemo, useState, type ReactNode } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BookText, ExternalLink, LifeBuoy, Shield, TabletSmartphone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  getKnowledgeArticleDetail,
  getKnowledgeArticles,
} from '@/lib/api/services/knowledge'
import { formatDateTime } from '@/lib/format'
import type { KnowledgeArticle } from '@/lib/api/types'
import { useLocalizedText } from '@/lib/locale'

const overviewDocs = [
  {
    title: '首次使用：3 分钟完成客户端配置',
    icon: TabletSmartphone,
    summary: '把导入步骤拆成系统化文档，避免在页面里堆大段说明。',
    tag: '新手必读',
  },
  {
    title: '订阅无法更新时的排查步骤',
    icon: BookText,
    summary: '常见于网络权限、剪贴板权限、客户端缓存与节点格式问题。',
    tag: '故障排查',
  },
  {
    title: '多设备登录与安全使用规范',
    icon: Shield,
    summary: '建议把共享风险、设备数量限制与账号保护单独沉淀为文档。',
    tag: '安全规范',
  },
]

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null) {
    const maybeResponse = 'response' in error ? (error as { response?: { data?: { message?: unknown } } }).response : undefined
    const message = maybeResponse?.data?.message
    if (typeof message === 'string' && message.trim()) return message

    const directMessage = 'message' in error ? (error as { message?: unknown }).message : undefined
    if (typeof directMessage === 'string' && directMessage.trim()) return directMessage
  }

  return fallback
}

function renderInlineKnowledgeText(text: string) {
  const pattern = /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g
  const nodes: Array<string | ReactNode> = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index))
    }

    nodes.push(
      <a
        key={`${match[2]}-${match.index}`}
        href={match[2]}
        target='_blank'
        rel='noreferrer'
        className='font-medium text-primary underline underline-offset-4 hover:opacity-80'
      >
        {match[1]}
      </a>,
    )

    lastIndex = pattern.lastIndex
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }

  return nodes.length > 0 ? nodes : text
}

function renderKnowledgeBody(body?: string) {
  if (!body?.trim()) return '该文档暂无正文内容。'

  const lines = body.split(/\r?\n/)

  return (
    <div className='space-y-3'>
      {lines.map((rawLine, index) => {
        const line = rawLine.trim()

        if (!line) {
          return <div key={`space-${index}`} className='h-2' />
        }

        if (line === '---') {
          return <div key={`divider-${index}`} className='my-1 border-t border-slate-200/80 dark:border-border/70' />
        }

        if (/^[^[]+[：:]$/.test(line)) {
          return (
            <div key={`heading-${index}`} className='pt-1 text-sm font-semibold text-slate-900 dark:text-foreground'>
              {line}
            </div>
          )
        }

        return (
          <p key={`line-${index}`} className='text-sm leading-7 text-slate-700 dark:text-muted-foreground'>
            {renderInlineKnowledgeText(line)}
          </p>
        )
      })}
    </div>
  )
}

export function KnowledgePage() {
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(null)
  const [articleDialogOpen, setArticleDialogOpen] = useState(false)
  const l = useLocalizedText()

  const knowledgeQuery = useQuery({ queryKey: ['knowledge-articles'], queryFn: getKnowledgeArticles })
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all')

  const articleDetailQuery = useQuery({
    queryKey: ['knowledge-article-detail', selectedArticleId],
    queryFn: () => getKnowledgeArticleDetail(selectedArticleId as number),
    enabled: selectedArticleId != null,
  })

  const categories = useMemo(() => {
    const categoryMap = new Map<number, string>()
    for (const article of knowledgeQuery.data ?? []) {
      if (article.category_id == null) continue
      categoryMap.set(article.category_id, article.category ?? `分类 ${article.category_id}`)
    }
    return Array.from(categoryMap, ([id, name]) => ({ id, name }))
  }, [knowledgeQuery.data])
  const articles = useMemo(() => {
    const data = knowledgeQuery.data ?? []
    if (selectedCategoryId === 'all') return data
    return data.filter((article) => article.category_id === selectedCategoryId)
  }, [knowledgeQuery.data, selectedCategoryId])

  function openArticle(article: KnowledgeArticle) {
    setSelectedArticleId(article.id)
    setArticleDialogOpen(true)
  }

  return (
    <div className='space-y-8'>
      <div className='px-4 lg:px-6'>
        <section className='relative overflow-hidden rounded-3xl border border-primary/15 bg-[linear-gradient(110deg,rgba(232,245,242,0.98)_0%,rgba(255,255,255,0.96)_48%,rgba(241,247,255,0.92)_100%)] p-5 shadow-lg shadow-slate-200/60 dark:border-primary/20 dark:bg-[linear-gradient(110deg,rgba(22,51,44,0.9)_0%,rgba(18,20,19,0.96)_52%,rgba(18,28,36,0.9)_100%)] dark:shadow-none md:p-7'>
          <div className='pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 text-primary/25 md:block'>
            <BookText className='size-24' strokeWidth={1.4} />
          </div>
          <div className='relative max-w-xl'>
            <div className='inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/70 px-3 py-1 text-xs font-medium text-primary dark:bg-white/5'>
              <LifeBuoy className='size-3.5' />
              {l('使用教程', 'Guides', '가이드')}
            </div>
            <h2 className='mt-4 text-2xl font-semibold text-slate-950 dark:text-foreground'>{l('遇到问题？先看这里', 'Need help? Start here', '도움이 필요하신가요?')}</h2>
            <p className='mt-2 text-sm text-slate-500 dark:text-muted-foreground'>
              {l('常用配置、故障排查与安全规范集中在这里，打开文档即可继续查看。', 'Find setup, troubleshooting, and safety guides in one place.', '설정, 문제 해결, 안전 안내를 한곳에서 확인하세요.')}
            </p>
          </div>
        </section>
      </div>

      <div className='grid gap-4 px-4 lg:px-6 lg:grid-cols-3'>
        {overviewDocs.map((doc) => {
          return (
            <Card key={doc.title} className='overflow-hidden border-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.98)_0%,rgba(246,252,250,0.98)_58%,rgba(240,247,245,0.95)_100%)] shadow-sm dark:bg-[linear-gradient(145deg,rgba(17,29,26,0.98)_0%,rgba(14,19,18,0.98)_60%,rgba(12,19,23,0.96)_100%)]'>
              <div className='px-5 pt-0 pb-0'>
                <div className='text-base font-semibold text-primary dark:text-primary'>
                  {l(doc.tag, 'Guide', '안내')}
                </div>
              </div>
              <CardHeader className='px-5 pt-0 pb-0'>
                <CardTitle className='text-lg leading-snug'>{l(doc.title, 'Getting Started Guide', '시작 안내')}</CardTitle>
              </CardHeader>
              <CardContent className='space-y-3 px-5 pt-0 pb-0 mta5px'>
                <p className='text-sm leading-6 mb-0 text-muted-foreground'>{l(doc.summary, 'Read the guide to configure your client and resolve common issues.', '클라이언트 설정과 일반적인 문제 해결 방법을 확인하세요.')}</p>
                <Button variant='ghost' className='px-0 pl-0 text-primary' asChild>
                  <a href='#knowledge-list' className='pl-0'>
                    {l('打开文档', 'Open Guide', '안내 열기')}
                    <ExternalLink className='size-4' />
                  </a>
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div id='knowledge-list' className='px-4 lg:px-6'>
        <Card className='border-slate-200/90 bg-white/96 shadow-lg shadow-slate-200/60 dark:border-border/70 dark:bg-card dark:shadow-none'>
          <CardHeader>
            <CardTitle>{l('知识库文章', 'Knowledge Base', '지식 베이스')}</CardTitle>
            <CardDescription>{l('查看知识库文章列表与文档详情。', 'Browse knowledge-base articles and details.', '지식 베이스 문서와 상세 내용을 확인하세요.')}</CardDescription>
          </CardHeader>
          {categories.length > 0 ? (
            <div className='flex flex-wrap gap-2 px-6 pb-4'>
              <Button
                type='button'
                size='sm'
                variant={selectedCategoryId === 'all' ? 'default' : 'outline'}
                className={selectedCategoryId === 'all' ? 'rounded-full' : 'rounded-full bg-white/90 dark:bg-transparent'}
                onClick={() => setSelectedCategoryId('all')}
              >
                {l('全部', 'All', '전체')}
              </Button>
              {categories.map((category) => (
                <Button
                  key={category.id}
                  type='button'
                  size='sm'
                  variant={selectedCategoryId === category.id ? 'default' : 'outline'}
                  className={selectedCategoryId === category.id ? 'rounded-full' : 'rounded-full bg-white/90 dark:bg-transparent'}
                  onClick={() => setSelectedCategoryId(category.id)}
                >
                  {category.name}
                </Button>
              ))}
            </div>
          ) : null}
          <CardContent className='space-y-3'>
            {knowledgeQuery.isError ? (
              <div className='rounded-3xl border border-rose-200 bg-rose-50/80 p-6 dark:border-rose-500/30 dark:bg-rose-500/10'>
                <div className='text-base font-medium text-rose-700 dark:text-rose-300'>知识库加载失败</div>
                <div className='mt-2 text-sm text-rose-600/90 dark:text-rose-200/80'>{getErrorMessage(knowledgeQuery.error, '请稍后重试')}</div>
                <div className='mt-4'>
                  <Button variant='outline' className='bg-white/90 dark:bg-transparent' onClick={() => knowledgeQuery.refetch()}>
                    重新加载
                  </Button>
                </div>
              </div>
            ) : knowledgeQuery.isLoading ? (
              Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className='rounded-3xl border border-slate-200/80 bg-slate-50/85 p-5 dark:border-border/70 dark:bg-background/35'>
                  <div className='h-5 w-56 rounded-full bg-slate-200/80 dark:bg-white/10' />
                  <div className='mt-3 h-4 w-32 rounded-full bg-slate-200/60 dark:bg-white/5' />
                </div>
              ))
            ) : articles.length > 0 ? (
              articles.map((article) => (
                <button
                  key={article.id}
                  type='button'
                  onClick={() => openArticle(article)}
                  className='w-full rounded-3xl border border-slate-200/80 bg-slate-50/85 p-5 text-left transition hover:border-primary/30 hover:bg-white dark:border-border/70 dark:bg-background/35 dark:hover:bg-background/50'
                >
                  <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
                    <div>
                      <div className='break-words text-base font-semibold text-slate-900 dark:text-foreground'>{article.title}</div>
                      <div className='mt-2 text-sm text-slate-500 dark:text-muted-foreground'>{l('更新时间：', 'Updated: ', '업데이트: ')}{formatDateTime(article.updated_at)}</div>
                    </div>
                    <Badge variant='outline' className='bg-white/90 dark:bg-transparent'>{l('查看详情', 'View Details', '상세 보기')}</Badge>
                  </div>
                </button>
              ))
            ) : (
              <div className='rounded-3xl border border-dashed border-slate-200/80 bg-slate-50/70 p-8 text-center text-sm text-slate-500 dark:border-border/70 dark:bg-background/20 dark:text-muted-foreground'>当前暂无帮助文档。</div>
            )}
          </CardContent>
        </Card>
      </div>


      <Dialog open={articleDialogOpen} onOpenChange={setArticleDialogOpen}>
        <DialogContent className='flex max-h-[88vh] w-[min(96vw,72rem)] max-w-6xl flex-col overflow-hidden border-slate-200/90 bg-white/96 p-0 shadow-2xl shadow-slate-200/70 dark:border-border dark:bg-card dark:shadow-black/30'>
          <DialogHeader className='shrink-0 border-b border-slate-200/80 px-6 py-5 text-left dark:border-border/70 sm:px-8'>
            <DialogTitle className='pr-8 text-xl leading-8 sm:text-2xl'>
              {articleDetailQuery.data?.title ?? '文档详情'}
            </DialogTitle>
            <DialogDescription>文档详情</DialogDescription>
          </DialogHeader>
          <div className='min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-7'>
            {articleDetailQuery.isError ? (
              <div className='rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200'>
                {getErrorMessage(articleDetailQuery.error, '文档详情加载失败，请稍后重试')}
              </div>
            ) : articleDetailQuery.isLoading ? (
              <div className='space-y-3'>
                <div className='h-5 w-48 rounded-full bg-slate-200/80 dark:bg-white/10' />
                <div className='h-20 rounded-2xl bg-slate-100/80 dark:bg-white/5' />
                <div className='h-20 rounded-2xl bg-slate-100/70 dark:bg-white/5' />
              </div>
            ) : (
              <div className='mx-auto max-w-4xl rounded-2xl border border-slate-200/80 bg-slate-50/85 p-5 dark:border-border/70 dark:bg-background/35 sm:p-7'>
                {renderKnowledgeBody(articleDetailQuery.data?.body)}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
