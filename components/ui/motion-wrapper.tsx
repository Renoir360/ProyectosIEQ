import type { ReactNode } from 'react'

type Props = { children: ReactNode; className?: string }

export const MotionWrapper = ({ children, className }: Props) => <div className={className}>{children}</div>
export const StaggerContainer = ({ children, className }: Props) => <div className={className}>{children}</div>
export const StaggerItem = ({ children, className }: Props) => <div className={className}>{children}</div>
