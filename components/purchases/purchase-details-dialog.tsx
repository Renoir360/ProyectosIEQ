'use client'

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { formatMoney, formatDateTime } from '@/lib/format'
import {
    PURCHASE_PRIORITY_COLOR, PURCHASE_PRIORITY_LABEL,
    PURCHASE_STATUS_COLOR, PURCHASE_STATUS_LABEL, PURCHASE_TYPE_LABEL,
} from '@/lib/status'

type PurchaseDetailsDialogProps = {
    purchase: {
        id: string
        title: string
        type: string
        estimatedAmount: number
        priority: string
        status: string
        project: { id: string; name: string } | null
        createdAt: Date
        updatedAt: Date
        vendor?: string | null
        vendorLink?: string | null
        description: string
        justification: string
    }
    isOpen: boolean
    onClose: () => void
}

export function PurchaseDetailsDialog({ purchase, isOpen, onClose }: PurchaseDetailsDialogProps) {
    const isPDFAvailable = purchase.vendorLink && purchase.vendorLink.startsWith('data:application/pdf')

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl">{purchase.title}</DialogTitle>
                    <DialogDescription>
                        Detalles completos de la solicitud de compra
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* Status and Priority */}
                    <div className="flex flex-wrap gap-3">
                        <div>
                            <p className="text-xs text-slate-500 mb-1">Estado</p>
                            <Badge
                                variant="outline"
                                className={PURCHASE_STATUS_COLOR[purchase.status]}
                            >
                                {PURCHASE_STATUS_LABEL[purchase.status]}
                            </Badge>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 mb-1">Urgencia</p>
                            <Badge
                                variant="outline"
                                className={PURCHASE_PRIORITY_COLOR[purchase.priority]}
                            >
                                {PURCHASE_PRIORITY_LABEL[purchase.priority]}
                            </Badge>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 mb-1">Tipo</p>
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">
                                {PURCHASE_TYPE_LABEL[purchase.type]}
                            </Badge>
                        </div>
                    </div>

                    <Separator />

                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-semibold text-slate-700 mb-1">Monto Estimado</p>
                            <p className="text-2xl font-bold text-primary">
                                {formatMoney(purchase.estimatedAmount)}
                            </p>
                        </div>
                        {purchase.vendor && (
                            <div>
                                <p className="text-sm font-semibold text-slate-700 mb-1">Proveedor</p>
                                <p className="text-lg text-slate-800">{purchase.vendor}</p>
                            </div>
                        )}
                    </div>

                    {purchase.project && (
                        <div>
                            <p className="text-sm font-semibold text-slate-700 mb-1">Proyecto Vinculado</p>
                            <Link
                                href={`/projects/${purchase.project.id}`}
                                className="text-primary hover:underline font-medium"
                            >
                                {purchase.project.name}
                            </Link>
                        </div>
                    )}

                    <Separator />

                    {/* Description */}
                    <div>
                        <p className="text-sm font-semibold text-slate-700 mb-2">Descripción Técnica</p>
                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                            <p className="text-slate-700 whitespace-pre-wrap">{purchase.description}</p>
                        </div>
                    </div>

                    {/* Justification */}
                    <div>
                        <p className="text-sm font-semibold text-slate-700 mb-2">Justificación</p>
                        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                            <p className="text-slate-700 whitespace-pre-wrap">{purchase.justification}</p>
                        </div>
                    </div>

                    {/* PDF Quotation */}
                    {isPDFAvailable && (
                        <div>
                            <p className="text-sm font-semibold text-slate-700 mb-2">Cotización PDF</p>
                            <div className="border border-slate-200 rounded-lg overflow-hidden">
                                <iframe
                                    src={purchase.vendorLink!}
                                    className="w-full h-96"
                                    title="PDF Cotización"
                                />
                            </div>
                            <a
                                href={purchase.vendorLink!}
                                download={`cotizacion-${purchase.id}.pdf`}
                                className="inline-flex items-center gap-2 mt-2 text-sm text-primary hover:underline"
                            >
                                <ExternalLink className="h-4 w-4" />
                                Descargar PDF
                            </a>
                        </div>
                    )}

                    <Separator />

                    {/* Timestamps */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-slate-500">Creado</p>
                            <p className="text-slate-700 font-medium">
                                {formatDateTime(purchase.createdAt)}
                            </p>
                        </div>
                        <div>
                            <p className="text-slate-500">Última actualización</p>
                            <p className="text-slate-700 font-medium">
                                {formatDateTime(purchase.updatedAt)}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end">
                    <Button onClick={onClose} variant="outline">
                        Cerrar
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}
