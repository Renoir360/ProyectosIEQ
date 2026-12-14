'use client'

import { lazy, Suspense } from 'react'
import { useQuery } from '@tanstack/react-query'
import { KPICards } from './kpi-cards'
import { UpcomingTasksList } from './upcoming-tasks'
import { CriticalTasksList } from './critical-tasks'
import { EmptyState } from './empty-state'
import { LayoutGrid, Receipt, Plus, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/layout/page-header'
import { MotionWrapper, StaggerContainer, StaggerItem } from '../ui/motion-wrapper'

const StatusChart = lazy(() => import('./charts').then(m => ({ default: m.StatusChart })))
const ProgressChart = lazy(() => import('./charts').then(m => ({ default: m.ProgressChart })))

function ChartSkeleton() {
    return <div className="glass-card rounded-xl h-[340px] animate-pulse bg-slate-200/30" />
}

interface DashboardUser {
    userId: string
    role: string
    name?: string
}

interface DashboardData {
    topStats: { totalProjects: number; totalAreas: number; totalTasks: number; globalProgress: number }
    projectsData: { name: string; progress: number; done: number; total: number }[]
    statusData: { name: string; value: number; fill: string }[]
    upcomingTasks: unknown[]
    criticalTasks: unknown[]
}

interface DashboardClientProps {
    initialData: DashboardData
    user: DashboardUser | null
}

export function DashboardClient({ initialData, user }: DashboardClientProps) {
    const { data, refetch, isFetching } = useQuery({
        queryKey: ['dashboard'],
        queryFn: async () => {
            const res = await fetch('/api/dashboard')
            if (!res.ok) throw new Error('Network response was not ok')
            return res.json()
        },
        initialData: initialData,
        refetchOnWindowFocus: true
    })

    if (!data || data.topStats.totalProjects === 0) {
        return <EmptyState />
    }

    return (
        <div className="min-h-screen">
            <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
                <PageHeader
                    title="Clínica IEQ WorkCenter"
                    subtitle="Avance y tareas críticas de los proyectos de tecnología."
                    userName={user?.name || 'Usuario'}
                    actions={
                        <>
                            <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} aria-label="Actualizar datos del dashboard" title="Actualizar datos">
                                <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
                            </Button>
                            <span className="sr-only" aria-live="polite">{isFetching ? 'Actualizando datos…' : ''}</span>
                            <Button variant="outline" asChild>
                                <Link href="/projects"><LayoutGrid className="h-4 w-4" /> Proyectos</Link>
                            </Button>
                            <Button variant="outline" asChild>
                                <Link href="/compras"><Receipt className="h-4 w-4" /> Compras</Link>
                            </Button>
                            {user?.role === 'SISTEMAS' && (
                                <Button asChild>
                                    <Link href="/projects/nuevo"><Plus className="h-4 w-4" /> Nuevo proyecto</Link>
                                </Button>
                            )}
                        </>
                    }
                />

                <KPICards stats={data.topStats} />

                <div className="relative z-10 space-y-6 sm:space-y-8">
                    <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                        <StaggerItem className="md:col-span-2 lg:col-span-2 space-y-6 sm:space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <Suspense fallback={<ChartSkeleton />}>
                                    <StatusChart data={data.statusData} />
                                </Suspense>
                                <Suspense fallback={<ChartSkeleton />}>
                                    <ProgressChart data={data.projectsData} />
                                </Suspense>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center gap-3 ml-2">
                                    <h2 className="text-base font-semibold tracking-tight">Próximos Pendientes (7 días)</h2>
                                </div>
                                <UpcomingTasksList tasks={data.upcomingTasks} />
                            </div>
                        </StaggerItem>

                        <StaggerItem className="space-y-4">
                            <div className="flex items-center gap-3 ml-2">
                                <h2 className="text-base font-semibold tracking-tight">Top 5 Tareas Críticas</h2>
                            </div>
                            <CriticalTasksList tasks={data.criticalTasks} />
                        </StaggerItem>
                    </StaggerContainer>
                </div>
            </div>
        </div>
    )
}
