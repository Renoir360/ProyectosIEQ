'use client'

import { useQuery } from '@tanstack/react-query'
import { ProjectTable } from './project-table'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Home, Plus, RefreshCw } from 'lucide-react'
import { MotionWrapper } from '@/components/ui/motion-wrapper'
import { PageHeader } from '@/components/layout/page-header'

interface ProjectsClientProps {
    initialData: Record<string, unknown>[]
    user: { role?: string; name?: string } | null
}

export function ProjectsClient({ initialData, user }: ProjectsClientProps) {
    const { data: projectsResponse, refetch, isFetching } = useQuery({
        queryKey: ['projects'],
        queryFn: async () => {
            const res = await fetch('/api/projects')
            if (!res.ok) throw new Error('Failed to fetch projects')
            const json = await res.json()
            return json.data ?? json
        },
        initialData: initialData,
        refetchOnWindowFocus: true
    })

    const projects = Array.isArray(projectsResponse) ? projectsResponse : (projectsResponse?.data ?? projectsResponse ?? [])

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6 min-h-screen">
            <PageHeader
                title="Proyectos"
                subtitle="Cartera de proyectos tecnológicos de Clínica IEQ."
                userName={user?.name || 'Usuario'}
                actions={
                    <>
                        <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isFetching} aria-label="Actualizar proyectos" title="Actualizar proyectos">
                            <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href="/dashboard"><Home className="h-4 w-4" /> Dashboard</Link>
                        </Button>
                        {user?.role === 'SISTEMAS' && (
                            <Button asChild>
                                <Link href="/projects/nuevo"><Plus className="h-4 w-4" /> Nuevo proyecto</Link>
                            </Button>
                        )}
                    </>
                }
            />

            <div className="relative z-10">
                <MotionWrapper>
                    <ProjectTable projects={projects} />
                </MotionWrapper>
            </div>
        </div>
    )
}
