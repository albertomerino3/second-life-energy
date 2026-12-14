const ROLE_NAME_LABELS: Record<string, string> = {
    admin: 'Administración',
    teacher: 'Docente',
    student: 'Alumnado',
    guest: 'Visitante',
}

export function roleLabel(name: string) {
    return ROLE_NAME_LABELS[name] ?? name
}
