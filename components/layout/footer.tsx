'use client'


export function Footer() {
    const currentYear = new Date().getFullYear()

    return (
        <footer className="mt-auto w-full px-4 py-6 text-center text-xs text-muted-foreground">
            © {currentYear} · Departamento de Sistemas · IEQ Los Mangos
        </footer>
    )
}
