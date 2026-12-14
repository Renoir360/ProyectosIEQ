'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { purchaseActions, type PurchaseAction } from '@/lib/purchase-rules'
import { PURCHASE_STATUS_COLOR, PURCHASE_STATUS_LABEL } from '@/lib/status'
import { formatMoney } from '@/lib/format'

type PurchaseStatusDialogProps = {
    purchase: {
        id: string
        title: string
        status: string
        estimatedAmount: number
        justification: string
        vendor?: string | null
        vendorLink?: string | null
        project: { name: string } | null
    }
    userRole?: string
    isOpen: boolean
    onClose: () => void
}

const VARIANT = { primary: 'default', danger: 'destructive', neutral: 'outline' } as const

export function PurchaseStatusDialog({ purchase, userRole, isOpen, onClose }: PurchaseStatusDialogProps) {
    const router = useRouter()
    const queryClient = useQueryClient()
    const { toast } = useToast()
    const [pending, setPending] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [comment, setComment] = useState('')

    const actions = purchaseActions(userRole, purchase.status)
    const canReject = actions.some(a => a.to === 'RECHAZADO')
    const hasPdf = purchase.vendorLink?.startsWith('data:application/pdf')

    const run = async (action: PurchaseAction) => {
        if (action.to === 'RECHAZADO' && !comment.trim()) {
            setError('Escribe el motivo del rechazo.')
            document.getElementById('rejectionComments')?.focus()
            return
        }
        setPending(action.to)
        setError(null)
        try {
            const response = await fetch(`/api/purchases/${purchase.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: action.to,
                    ...(action.to === 'RECHAZADO' && { rejectionComments: comment.trim() }),
                }),
            })
            if (!response.ok) {
                const body = await response.json().catch(() => null)
                throw new Error(body?.error ?? 'No se pudo actualizar la solicitud.')
            }
            toast({ title: PURCHASE_STATUS_LABEL[action.to], description: purchase.title })
            queryClient.invalidateQueries({ queryKey: ['purchases'] })
            router.refresh()
            onClose()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo actualizar la solicitud.')
        } finally {
            setPending(null)
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-balance">{purchase.title}</DialogTitle>
                    <DialogDescription>
                        {purchase.project?.name ?? 'Sin proyecto'}
                        {purchase.vendor ? ` · ${purchase.vendor}` : ''}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-2xl font-semibold tabular-nums">{formatMoney(purchase.estimatedAmount)}</p>
                        <Badge variant="outline" className={PURCHASE_STATUS_COLOR[purchase.status]}>
                            {PURCHASE_STATUS_LABEL[purchase.status]}
                        </Badge>
                    </div>

                    <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{purchase.justification}</p>

                    {hasPdf && (
                        <a
                            href={purchase.vendorLink!}
                            download={`cotizacion-${purchase.id}.pdf`}
                            className="inline-block text-sm font-medium text-primary underline underline-offset-4"
                        >
                            Descargar cotización (PDF)
                        </a>
                    )}

                    {canReject && (
                        <div className="space-y-2">
                            <Label htmlFor="rejectionComments">Motivo (obligatorio para rechazar)</Label>
                            <Textarea
                                id="rejectionComments"
                                name="rejectionComments"
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                rows={3}
                            />
                        </div>
                    )}

                    {hasPdf && actions.some(a => a.to === 'APROBADO') && (
                        <p className="text-xs text-muted-foreground">Al aprobar, el PDF adjunto se elimina para liberar espacio.</p>
                    )}

                    <p role="alert" aria-live="polite" className="text-sm text-red-700 empty:hidden">{error}</p>
                </div>

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button variant="ghost" onClick={onClose} disabled={pending !== null}>Cancelar</Button>
                    {[...actions].reverse().map(action => (
                        <Button key={action.to} variant={VARIANT[action.tone]} onClick={() => run(action)} disabled={pending !== null}>
                            {pending === action.to && <Loader2 className="h-4 w-4 animate-spin" />}
                            {action.label}
                        </Button>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}
