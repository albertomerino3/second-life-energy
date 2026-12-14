import { useId } from 'react'
import { Field, SelectInput, TextInput } from '../../../components/ui/FormField'
import { roleLabel } from '../../roles/components/roleLabels'
import type { Role } from '../../roles/services/roleService'

export interface InvitationFormValues {
    email: string
    roleId: string
}

interface InvitationFormFieldsProps {
    values: InvitationFormValues
    roles: Role[]
    onChange: (field: keyof InvitationFormValues, value: string) => void
    disabled?: boolean
}

function updateValidationMessage(input: HTMLInputElement) {
    input.setCustomValidity('')
    const { validity } = input
    let message = ''

    if (validity.valueMissing) {
        message = 'Escribe el correo electrónico.'
    } else if (validity.typeMismatch) {
        message = 'Escribe un correo electrónico válido.'
    } else if (validity.tooLong) {
        message = 'Escribe 255 caracteres como máximo.'
    }

    input.setCustomValidity(message)
}

function InvitationFormFields({ values, roles, onChange, disabled }: InvitationFormFieldsProps) {
    const id = useId()

    return (
        <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-4"
            onInvalid={(event) => {
                if (event.target instanceof HTMLInputElement) updateValidationMessage(event.target)
            }}
            onInput={(event) => {
                if (event.target instanceof HTMLInputElement) updateValidationMessage(event.target)
            }}>
            <legend className="sr-only">Datos de la invitación</legend>
            <Field id={`${id}-email`} label="Correo electrónico *" hint="Solo para generar la invitación. No se envía ningún correo real.">
                <TextInput id={`${id}-email`} name="email" type="email" required maxLength={255} autoComplete="off"
                    describedBy={`${id}-email-message`} value={values.email}
                    onChange={(event) => onChange('email', event.target.value)} />
            </Field>
            <Field id={`${id}-role`} label="Rol asignado *" hint="Lo fija quien invita; la persona invitada no puede cambiarlo.">
                <SelectInput id={`${id}-role`} name="roleId" required describedBy={`${id}-role-message`} value={values.roleId}
                    onChange={(event) => onChange('roleId', event.target.value)}>
                    <option value="">Selecciona un rol</option>
                    {roles.map(role => <option key={role.id} value={role.id}>{roleLabel(role.name)}</option>)}
                </SelectInput>
            </Field>
        </fieldset>
    )
}

export default InvitationFormFields
