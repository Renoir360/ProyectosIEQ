import { logError } from '@/lib/logger'
import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import prisma from '@/lib/db'
import { updatePurchaseRequestSchema } from '@/lib/validators'
import { getCurrentUser, denyUnless } from '@/lib/auth'
import { purchaseActions, isPurchaseEditable } from '@/lib/purchase-rules'

export const dynamic = 'force-dynamic'

// GET /api/purchases/[id]
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const denied = await denyUnless()
    if (denied) return denied

    try {
        const { id } = await params
        const purchase = await prisma.purchaseRequest.findUnique({
            where: { id },
            include: {
                project: {
                    select: { id: true, name: true }
                }
            }
        })

        if (!purchase) {
            return new NextResponse('Purchase request not found', { status: 404 })
        }

        return NextResponse.json(purchase)
    } catch (error) {
        logError('PURCHASE_GET', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

// PATCH /api/purchases/[id]
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getCurrentUser()
        if (!user) return new NextResponse("Unauthorized", { status: 401 })

        const { id } = await params
        const body = await request.json()
        const result = updatePurchaseRequestSchema.safeParse(body)

        if (!result.success) {
            return NextResponse.json(result.error.flatten(), { status: 400 })
        }

        const currentPurchase = await prisma.purchaseRequest.findUnique({
            where: { id },
            select: { status: true, title: true }
        })

        if (!currentPurchase) {
            return new NextResponse('Purchase request not found', { status: 404 })
        }

        const { status: nextStatus, rejectionComments, ...fields } = result.data
        const changesStatus = !!nextStatus && nextStatus !== currentPurchase.status

        if (Object.keys(fields).length > 0) {
            if (user.role !== 'SISTEMAS') {
                return NextResponse.json({ error: 'Solo Sistemas puede editar la solicitud' }, { status: 403 })
            }
            if (!isPurchaseEditable(currentPurchase.status)) {
                return NextResponse.json({ error: 'La solicitud ya fue enviada y no se puede editar' }, { status: 409 })
            }
        }

        if (changesStatus && !purchaseActions(user.role, currentPurchase.status).some(a => a.to === nextStatus)) {
            return NextResponse.json({ error: 'Tu rol no puede hacer este cambio de estado' }, { status: 403 })
        }

        if (changesStatus && nextStatus === 'RECHAZADO' && !rejectionComments?.trim()) {
            return NextResponse.json({ error: 'Indica el motivo del rechazo' }, { status: 400 })
        }

        const comment = nextStatus === 'RECHAZADO' ? rejectionComments!.trim() : null

        // El filtro por estado evita que dos personas decidan sobre la misma solicitud a la vez
        const purchase = await prisma.purchaseRequest.update({
            where: { id, status: currentPurchase.status },
            data: {
                ...fields,
                ...(changesStatus && {
                    status: nextStatus,
                    rejectionComments: comment,
                    // Al aprobar se descarta el PDF adjunto para liberar espacio
                    ...(nextStatus === 'APROBADO' && { vendorLink: null }),
                    decisions: {
                        create: {
                            fromStatus: currentPurchase.status,
                            toStatus: nextStatus,
                            comment,
                            userName: user.name,
                        },
                    },
                }),
            },
            include: {
                project: {
                    select: { id: true, name: true }
                }
            }
        }).catch((error: { code?: string }) => {
            if (error.code === 'P2025') return null
            throw error
        })

        if (!purchase) {
            return NextResponse.json({ error: 'La solicitud cambió mientras la revisabas. Actualiza la página.' }, { status: 409 })
        }

        // Registrar auditoría
        try {
            const { logAuditEvent } = await import('@/lib/audit')
            if (changesStatus) {
                await logAuditEvent(
                    purchase.projectId,
                    'CAMBIO_ESTADO_COMPRA',
                    `Se cambió el estado de la compra "${currentPurchase.title}" de "${currentPurchase.status}" a "${nextStatus}" por ${user.name}`
                )
            } else {
                await logAuditEvent(
                    purchase.projectId,
                    'ACTUALIZACION_COMPRA',
                    `Se actualizaron los datos de la compra "${currentPurchase.title}" por ${user.name}`
                )
            }
        } catch (auditErr) {
            logError('error', auditErr)
        }

        // Aviso por correo: a Presidencia cuando hay algo que decidir, a Sistemas con la decisión
        const emailType = !changesStatus ? null
            : nextStatus === 'EN_REVISION' && user.role === 'SISTEMAS' ? 'PENDING_APPROVAL' as const
            : nextStatus === 'APROBADO' ? 'APPROVED' as const
            : nextStatus === 'RECHAZADO' ? 'REJECTED' as const
            : null

        if (emailType) {
            try {
                const { sendPurchaseEmail } = await import('@/lib/email')
                const toPresidencia = emailType === 'PENDING_APPROVAL'
                await sendPurchaseEmail(
                    purchase,
                    emailType,
                    toPresidencia ? 'presidencia@clinicaieq.com' : 'sistemas@clinicaieq.com',
                    toPresidencia ? 'Presidencia IEQ' : 'Sistemas IEQ'
                )
            } catch (mailErr) {
                logError('error', mailErr)
            }
        }

        // Revalidate pages where this purchase request appears
        revalidatePath('/compras')

        return NextResponse.json(purchase)
    } catch (error) {
        logError('PURCHASE_PATCH', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await getCurrentUser()
        if (!user || user.role !== 'SISTEMAS') {
            return new NextResponse("Forbidden", { status: 403 })
        }

        const { id } = await params
        await prisma.purchaseRequest.delete({ where: { id } })

        revalidatePath('/compras')
        return NextResponse.json({ success: true })
    } catch (error) {
        logError('PURCHASE_DELETE', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
