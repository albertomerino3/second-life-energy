import { useState } from 'react'
import type { ReactNode } from 'react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import DeleteButton from '../../../components/ui/DeleteButton'
import Dialog from '../../../components/ui/Dialog'
import { FilterCheckbox, FilterGroup } from '../../../components/ui/FilterGroup'
import { Field, TextInput } from '../../../components/ui/FormField'
import ListState from '../../../components/ui/ListState'
import ProductCard from '../../../components/ui/ProductCard'
import QuantitySelector from '../../../components/ui/QuantitySelector'
import ResourceCard from '../../../components/ui/ResourceCard'
import fotoKit from '../../../assets/foto-kit.png'
import fotoComponente from '../../../assets/foto-componente.png'
import fotoRecurso from '../../../assets/foto-recurso.png'

function Block({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="flex flex-col gap-4 rounded-lg border border-border-default bg-surface-default p-4 lg:p-6">
            <h2 className="text-h3 font-semibold text-text-heading">{title}</h2>
            {children}
        </section>
    )
}

export default function ComponentsTestPage() {
    const [componentQuantity, setComponentQuantity] = useState(3)
    const [kitQuantity, setKitQuantity] = useState(1)
    const [filters, setFilters] = useState({ kits: true, components: false })
    const [dialogOpen, setDialogOpen] = useState(false)

    return (
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-8 lg:px-16 lg:py-12">
            <header className="flex flex-col gap-2">
                <p className="text-overline font-bold tracking-[2px] text-text-brand uppercase">Design System · DOR</p>
                <h1 className="text-[2rem] leading-10 font-bold text-text-heading lg:text-h1">Pantalla de prueba de componentes</h1>
                <p className="text-body text-text-secondary">Componentes del Figma implementados en React y Tailwind, con sus variantes y estados.</p>
            </header>

            <Block title="Botones">
                <div className="flex flex-wrap gap-3">
                    <Button>Primario</Button>
                    <Button variant="secondary">Secundario</Button>
                    <Button variant="tertiary">Terciario</Button>
                    <Button variant="destructive">Destructivo</Button>
                    <Button disabled>Deshabilitado</Button>
                    <DeleteButton />
                </div>
            </Block>

            <Block title="Badges">
                <div className="flex flex-wrap gap-3">
                    <Badge variant="disponible" />
                    <Badge variant="agotado" />
                    <Badge variant="simulacion" />
                    <Badge variant="solucion" />
                    <Badge variant="borrador" />
                    <Badge variant="rol">Docente</Badge>
                    <Badge variant="pdf-demo" />
                    <Badge variant="enlace-externo" />
                    <Badge variant="tipo">Kit</Badge>
                    <Badge variant="tipo">Componente</Badge>
                </div>
            </Block>

            <Block title="Campo de formulario">
                <div className="grid gap-6 lg:grid-cols-3">
                    <Field id="prueba-normal" label="Nombre" hint="Texto de ayuda opcional.">
                        <TextInput id="prueba-normal" placeholder="Escribe tu nombre" describedBy="prueba-normal-message" />
                    </Field>
                    <Field id="prueba-error" label="Correo electrónico" error="Error: escribe un correo válido.">
                        <TextInput id="prueba-error" defaultValue="correo@" hasError describedBy="prueba-error-message" />
                    </Field>
                    <Field id="prueba-deshabilitado" label="Autoría">
                        <TextInput id="prueba-deshabilitado" defaultValue="Profe Marta" disabled />
                    </Field>
                </div>
            </Block>

            <Block title="Selector de cantidad">
                <div className="flex flex-wrap gap-8">
                    <QuantitySelector value={componentQuantity} max={10} kind="component" onChange={setComponentQuantity} />
                    <QuantitySelector value={kitQuantity} max={1} kind="kit" onChange={setKitQuantity} />
                    <QuantitySelector value={0} max={0} kind="component" onChange={() => undefined} disabled />
                </div>
            </Block>

            <Block title="Grupo de filtro">
                <div className="max-w-[264px]">
                    <FilterGroup title="Tipo">
                        <FilterCheckbox label="Kits" count={2} checked={filters.kits} onChange={checked => setFilters(value => ({ ...value, kits: checked }))} />
                        <FilterCheckbox label="Componentes" count={4} checked={filters.components} onChange={checked => setFilters(value => ({ ...value, components: checked }))} />
                    </FilterGroup>
                    <FilterGroup title="Disponibilidad" defaultOpen={false}>
                        <FilterCheckbox label="Disponible" count={5} checked={false} onChange={() => undefined} />
                    </FilterGroup>
                </div>
            </Block>

            <Block title="Tarjetas">
                <ProductCard title="Kit de iniciación a la electrónica" href="/catalogo/1" photo={fotoKit} typeLabel="Kit" available headingLevel="h3"
                    details={[{ label: 'Categoría', value: 'Kits de electrónica básica' }, { label: 'Especificación', value: 'Alimentación 9 V' }]} onAdd={() => undefined} />
                <ProductCard title="Panel solar 6 V recuperado" href="/catalogo/7" photo={fotoComponente} typeLabel="Componente" available={false} headingLevel="h3"
                    details={[{ label: 'Categoría', value: 'Alimentación y energía' }]} />
                <ResourceCard title="Guía de soldadura segura" href="/biblioteca/1" photo={fotoRecurso} typeLabel="Guía" headingLevel="h3"
                    details={[{ label: 'Tema', value: 'Soldadura' }, { label: 'Dificultad', value: 'Básico' }, { label: 'Duración', value: '15 min' }]} />
            </Block>

            <Block title="Estado del listado">
                <ListState state="loading" />
                <ListState state="empty" onAction={() => undefined} />
                <ListState state="error" onAction={() => undefined} />
            </Block>

            <Block title="Diálogo">
                <div><Button variant="secondary" onClick={() => setDialogOpen(true)}>Abrir diálogo</Button></div>
                <Dialog title="Diálogo de ejemplo" open={dialogOpen} onClose={() => setDialogOpen(false)}
                    footer={<><Button variant="secondary" onClick={() => setDialogOpen(false)}>Cancelar</Button><Button onClick={() => setDialogOpen(false)}>Aceptar</Button></>}>
                    <p className="text-body text-text-secondary">Se cierra con ✕, con Esc o haciendo clic fuera.</p>
                </Dialog>
            </Block>
        </div>
    )
}
