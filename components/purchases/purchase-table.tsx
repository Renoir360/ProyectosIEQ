'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ExternalLink, Eye, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { PurchaseStatusDialog } from './purchase-status-dialog'
import { PurchaseDetailsDialog } from './purchase-details-dialog'
import { purchaseActions } from '@/lib/purchase-rules'
import { formatMoney, formatDate } from '@/lib/format'
import {
    PURCHASE_PRIORITY_COLOR, PURCHASE_PRIORITY_LABEL,
    PURCHASE_STATUS_COLOR, PURCHASE_STATUS_LABEL, PURCHASE_TYPE_LABEL,
} from '@/lib/status'

type PurchaseRequest = {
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

type PurchaseTableProps = {
    purchases: PurchaseRequest[]
    userRole?: string
}

export function PurchaseTable({ purchases, userRole }: PurchaseTableProps) {
    const [selectedPurchase, setSelectedPurchase] = useState<PurchaseRequest | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isDetailsOpen, setIsDetailsOpen] = useState(false)

    const shareOnWhatsApp = (purchase: PurchaseRequest) => {
        const amount = formatMoney(purchase.estimatedAmount)
        const projectName = purchase.project?.name || 'Global'
        const link = `https://proyectos-ieq.vercel.app/compras`
        
        const text = `Hola Presidencia, desde el departamento de Sistemas se solicita la compra de *${purchase.title}* por un monto de *${amount}* para el proyecto *${projectName}*.\n\nPor favor revise y autorice aquí: ${link}`
        
        const presidenciaPhone = process.env.NEXT_PUBLIC_PRESIDENCIA_PHONE || ''
        const waUrl = presidenciaPhone 
            ? `https://wa.me/${presidenciaPhone}?text=${encodeURIComponent(text)}`
            : `https://wa.me/?text=${encodeURIComponent(text)}`
            
        window.open(waUrl, '_blank')
    }

    const handleEditStatus = (purchase: PurchaseRequest) => {
        setSelectedPurchase(purchase)
        setIsDialogOpen(true)
    }

    const handleViewDetails = (purchase: PurchaseRequest) => {
        setSelectedPurchase(purchase)
        setIsDetailsOpen(true)
    }

    const handleCloseDialog = () => {
        setIsDialogOpen(false)
        setSelectedPurchase(null)
    }

    const handleCloseDetails = () => {
        setIsDetailsOpen(false)
        setSelectedPurchase(null)
    }

    // Muestra el siguiente paso que este rol puede dar sobre la solicitud
    const renderAction = (purchase: PurchaseRequest, className?: string) => {
        const [first, ...rest] = purchaseActions(userRole, purchase.status)
        if (!first) return null
        const label = rest.length > 0 && first.to === 'APROBADO' ? 'Revisar' : first.label
        return (
            <Button
                size="sm"
                variant={first.tone === 'primary' ? 'default' : 'outline'}
                className={className}
                onClick={() => handleEditStatus(purchase)}
            >
                {label}
            </Button>
        )
    }

    if (purchases.length === 0) {
        return (
            <div className="glass-card rounded-xl p-12 text-center border">
                <p className="text-slate-500 text-lg">No se encontraron solicitudes de compra.</p>
            </div>
        )
    }

    return (
        <div className="glass-card rounded-xl overflow-hidden border shadow-lg">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow className="border-white/10">
                            <TableHead className="font-bold text-slate-700">#</TableHead>
                            <TableHead className="font-bold text-slate-700">Título</TableHead>
                            <TableHead className="font-bold text-slate-700">Tipo</TableHead>
                            <TableHead className="font-bold text-slate-700">Monto</TableHead>
                            <TableHead className="font-bold text-slate-700">Urgencia</TableHead>
                            <TableHead className="font-bold text-slate-700">Estado</TableHead>
                            <TableHead className="font-bold text-slate-700">Proyecto</TableHead>
                            <TableHead className="font-bold text-slate-700">Creado</TableHead>
                            <TableHead className="font-bold text-slate-700 text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {purchases.map((purchase, idx) => (
                            <TableRow key={purchase.id} className="border-white/10">
                                <TableCell className="font-medium text-slate-600">{idx + 1}</TableCell>
                                <TableCell className="font-semibold text-slate-800 max-w-xs truncate">
                                    {purchase.title}
                                </TableCell>
                                <TableCell>
                                    <span className="text-sm text-slate-600">
                                        {PURCHASE_TYPE_LABEL[purchase.type]}
                                    </span>
                                </TableCell>
                                <TableCell className="font-bold text-primary">
                                    {formatMoney(purchase.estimatedAmount)}
                                </TableCell>
                                <TableCell>
                                    <Badge
                                        variant="outline"
                                        className={PURCHASE_PRIORITY_COLOR[purchase.priority]}
                                    >
                                        {PURCHASE_PRIORITY_LABEL[purchase.priority]}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <Badge
                                        variant="outline"
                                        className={PURCHASE_STATUS_COLOR[purchase.status]}
                                    >
                                        {PURCHASE_STATUS_LABEL[purchase.status]}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-sm text-slate-600">
                                    {purchase.project ? (
                                        <Link href={`/projects/${purchase.project.id}`} className="hover:text-primary transition-colors">
                                            {purchase.project.name}
                                        </Link>
                                    ) : (
                                        <span className="text-slate-400 italic">Sin proyecto</span>
                                    )}
                                </TableCell>
                                <TableCell className="text-sm text-slate-600">
                                    {formatDate(purchase.createdAt)}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        {purchase.vendorLink && (
                                            <a
                                                href={purchase.vendorLink}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-slate-500 hover:text-primary transition-colors"
                                                title="Ver cotización" aria-label="Ver cotización"
                                            >
                                                <ExternalLink className="h-4 w-4" />
                                            </a>
                                        )}
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 w-8 p-0"
                                            title="Ver detalles" aria-label="Ver detalles"
                                            onClick={() => handleViewDetails(purchase)}
                                        >
                                            <Eye className="h-4 w-4" />
                                        </Button>

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 w-8 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                            title="Compartir por WhatsApp" aria-label="Compartir por WhatsApp"
                                            onClick={() => shareOnWhatsApp(purchase)}
                                        >
                                            <MessageCircle className="h-4 w-4" />
                                        </Button>

                                        {renderAction(purchase)}
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4 p-4">
                {purchases.map((purchase, idx) => (
                    <div
                        key={purchase.id}
                        className="bg-white/5 rounded-lg p-4 border space-y-3"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="text-xs text-slate-500 mb-1">#{idx + 1}</div>
                                <h3 className="font-semibold text-slate-800 mb-2">{purchase.title}</h3>
                                <div className="flex flex-wrap gap-2">
                                    <Badge
                                        variant="outline"
                                        className={PURCHASE_STATUS_COLOR[purchase.status]}
                                    >
                                        {PURCHASE_STATUS_LABEL[purchase.status]}
                                    </Badge>
                                    <Badge
                                        variant="outline"
                                        className={PURCHASE_PRIORITY_COLOR[purchase.priority]}
                                    >
                                        {PURCHASE_PRIORITY_LABEL[purchase.priority]}
                                    </Badge>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="font-bold text-primary text-lg">
                                    {formatMoney(purchase.estimatedAmount)}
                                </div>
                                <div className="text-xs text-slate-500">
                                    {PURCHASE_TYPE_LABEL[purchase.type]}
                                </div>
                            </div>
                        </div>

                        {purchase.project && (
                            <div className="text-sm text-slate-600">
                                Proyecto: <Link href={`/projects/${purchase.project.id}`} className="text-primary hover:underline">
                                    {purchase.project.name}
                                </Link>
                            </div>
                        )}

                        {renderAction(purchase, 'w-full')}

                        <div className="flex items-center justify-between pt-2 border-t">
                            <div className="text-xs text-slate-500">
                                {formatDate(purchase.createdAt)}
                            </div>
                            <div className="flex gap-2">
                                {purchase.vendorLink && (
                                    <a
                                        href={purchase.vendorLink}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-slate-500 hover:text-primary"
                                    >
                                        <ExternalLink className="h-4 w-4" />
                                    </a>
                                )}
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                    onClick={() => shareOnWhatsApp(purchase)}
                                    title="Compartir por WhatsApp" aria-label="Compartir por WhatsApp"
                                >
                                    <MessageCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    onClick={() => handleViewDetails(purchase)}
                                    title="Ver detalles" aria-label="Ver detalles"
                                >
                                    <Eye className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Status Change Dialog */}
            {selectedPurchase && (
                <PurchaseStatusDialog
                    purchase={selectedPurchase}
                    userRole={userRole}
                    isOpen={isDialogOpen}
                    onClose={handleCloseDialog}
                />
            )}

            {/* Details Dialog */}
            {selectedPurchase && (
                <PurchaseDetailsDialog
                    purchase={selectedPurchase}
                    isOpen={isDetailsOpen}
                    onClose={handleCloseDetails}
                />
            )}
        </div>
    )
}
