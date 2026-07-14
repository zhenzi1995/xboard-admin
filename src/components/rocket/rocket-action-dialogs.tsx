import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

export function CdkeyDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [code, setCode] = useState('')
  const [pending, setPending] = useState(false)

  async function handleExchange() {
    if (!code.trim()) {
      toast.error('请输入 CDKEY')
      return
    }
    setPending(true)
    try {
      toast.message('CDKEY 验证功能需对接后端优惠券兑换接口')
      onOpenChange(false)
      setCode('')
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md rounded-2xl'>
        <DialogHeader>
          <DialogTitle>CDKEY 兑换</DialogTitle>
          <DialogDescription>请输入 CDKEY 兑换码</DialogDescription>
        </DialogHeader>
        <div className='space-y-4 pt-2'>
          <Input
            placeholder='请输入 CDKEY 兑换码'
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className='h-11 rounded-xl'
          />
          <div className='flex gap-2'>
            <Button variant='outline' className='h-11 flex-1 rounded-xl' disabled={pending}>
              验证 CDKEY
            </Button>
            <Button className='h-11 flex-1 rounded-xl' onClick={handleExchange} disabled={pending}>
              兑换套餐
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
