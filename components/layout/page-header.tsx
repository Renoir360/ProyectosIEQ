import type { ReactNode } from 'react'
import { CompactUserMenu } from '@/components/ui/compact-user-menu'

interface PageHeaderProps {
    title: ReactNode
    subtitle?: string
    actions?: ReactNode
    userName?: string
    userRole?: string
}

export function PageHeader({ title, subtitle, actions, userName }: PageHeaderProps) {
    return (
        <header className="flex flex-col gap-4 border-b pb-4 md:flex-row md:items-end md:justify-between">
            <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
                    {subtitle && <p className="max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
                </div>
                <div className="md:hidden">{userName && <CompactUserMenu userName={userName} />}</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                {actions}
                <div className="hidden md:block">{userName && <CompactUserMenu userName={userName} />}</div>
            </div>
        </header>
    )
}
