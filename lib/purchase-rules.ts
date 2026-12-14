export type PurchaseStatus = 'BORRADOR' | 'EN_REVISION' | 'APROBADO' | 'RECHAZADO' | 'COMPRADO' | 'RECIBIDO'
export type Role = 'SISTEMAS' | 'PRESIDENCIA'

export type PurchaseAction = {
    to: PurchaseStatus
    label: string
    tone: 'primary' | 'danger' | 'neutral'
}

/**
 * Única fuente de verdad del flujo de compras (la usan la API y la interfaz).
 * Sistemas solicita y gestiona la compra; solo Presidencia / Gerencia deciden.
 */
const TRANSITIONS: Record<Role, Partial<Record<PurchaseStatus, PurchaseAction[]>>> = {
    SISTEMAS: {
        BORRADOR: [{ to: 'EN_REVISION', label: 'Enviar a aprobación', tone: 'primary' }],
        EN_REVISION: [{ to: 'BORRADOR', label: 'Retirar solicitud', tone: 'neutral' }],
        RECHAZADO: [
            { to: 'EN_REVISION', label: 'Reenviar a aprobación', tone: 'primary' },
            { to: 'BORRADOR', label: 'Volver a borrador', tone: 'neutral' },
        ],
        APROBADO: [{ to: 'COMPRADO', label: 'Marcar como comprado', tone: 'primary' }],
        COMPRADO: [{ to: 'RECIBIDO', label: 'Marcar como recibido', tone: 'primary' }],
    },
    PRESIDENCIA: {
        EN_REVISION: [
            { to: 'APROBADO', label: 'Aprobar', tone: 'primary' },
            { to: 'RECHAZADO', label: 'Rechazar', tone: 'danger' },
        ],
        APROBADO: [{ to: 'EN_REVISION', label: 'Reabrir revisión', tone: 'neutral' }],
        RECHAZADO: [{ to: 'EN_REVISION', label: 'Reabrir revisión', tone: 'neutral' }],
    },
}

export function purchaseActions(role: string | undefined, status: string): PurchaseAction[] {
    if (role !== 'SISTEMAS' && role !== 'PRESIDENCIA') return []
    return TRANSITIONS[role][status as PurchaseStatus] ?? []
}

/** Los datos de una solicitud solo se pueden modificar antes de enviarla. */
export function isPurchaseEditable(status: string) {
    return status === 'BORRADOR' || status === 'RECHAZADO'
}
