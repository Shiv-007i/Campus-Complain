import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import DialogForm from '@/components/ui/DialogForm.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import LoadError from '@/components/ui/LoadError.jsx'
import Select from '@/components/ui/Select.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import Table from '@/components/ui/Table.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { createCategorySchema, updateCategorySchema } from '@/domain/adminSchemas.js'
import { ROLE } from '@/domain/constants.js'
import {
  useAdminCategories,
  useCreateCategory,
  useUpdateCategory,
  useUsers,
} from '@/hooks/useAdmin.js'
import { showFormError } from '@/utils/showFormError.js'

function CategoryForm({ category, coordinators, onClose }) {
  const showToast = useToast()
  const create = useCreateCategory()
  const update = useUpdateCategory()
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(category ? updateCategorySchema : createCategorySchema),
    defaultValues: {
      id: '',
      name: category?.name ?? '',
      coordinatorId: category?.coordinator?.id ?? '',
    },
  })
  const { errors } = formState
  return (
    <DialogForm
      error={errors.root?.message}
      submitLabel={category ? 'Save changes' : 'Add category'}
      pending={create.isPending || update.isPending}
      onCancel={onClose}
      onSubmit={handleSubmit(async (values) => {
        try {
          if (category) await update.mutateAsync({ ...values, id: category.id })
          else await create.mutateAsync(values)
          showToast(`Saved ${values.name}.`)
          onClose()
        } catch (err) {
          showFormError(err, setError)
        }
      })}
    >
      {!category && (
        <FormField
          label="Short code"
          hint="3 to 6 letters, such as LIFT. It cannot be changed later."
          error={errors.id?.message}
        >
          {(aria) => <Input {...aria} {...register('id')} className="font-mono uppercase" />}
        </FormField>
      )}
      <FormField label="Name" error={errors.name?.message}>
        {(aria) => <Input {...aria} {...register('name')} />}
      </FormField>
      <FormField
        label="Coordinator"
        hint="They verify and assign every issue in this category."
        error={errors.coordinatorId?.message}
      >
        {(aria) => (
          <Select
            {...aria}
            {...register('coordinatorId')}
            placeholder="Choose a coordinator"
            options={coordinators.map((c) => ({
              value: c.id,
              label: `${c.name} (${c.identifier})`,
            }))}
          />
        )}
      </FormField>
    </DialogForm>
  )
}

/** Categories and the coordinator responsible for each (§3.2). */
export default function CategoriesPanel() {
  const { data: categories, isLoading, isError, error, refetch } = useAdminCategories()
  const { data: users } = useUsers({ role: ROLE.COORDINATOR })
  const [editing, setEditing] = useState(null) // null, 'new' or a category
  const close = () => setEditing(null)

  const columns = [
    { key: 'id', header: 'Code', className: 'font-mono' },
    { key: 'name', header: 'Category', className: 'font-medium' },
    {
      key: 'coordinator',
      header: 'Coordinator',
      render: (c) => c.coordinator?.name ?? <span className="text-danger">Nobody</span>,
    },
    { key: 'staffCount', header: 'Staff', secondary: true, align: 'right', className: 'font-mono' },
    {
      key: 'openIssues',
      header: 'Open issues',
      secondary: true,
      align: 'right',
      className: 'font-mono',
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (c) => (
        <Button
          variant="ghost"
          size="sm"
          className="-my-2"
          aria-label={`Edit ${c.name}`}
          onClick={() => setEditing(c)}
        >
          Edit
        </Button>
      ),
    },
  ]

  if (isLoading) {
    return (
      <SkeletonGroup>
        <Skeleton className="h-80 w-full" />
      </SkeletonGroup>
    )
  }
  if (isError)
    return <LoadError title="Could not load categories" error={error} onRetry={refetch} />
  return (
    <div className="flex flex-col gap-4">
      <Table
        caption="Categories"
        columns={columns}
        rows={categories}
        rowKey={(category) => category.id}
        minWidth="lg:min-w-[42rem]"
      />
      <div>
        <Button variant="secondary" onClick={() => setEditing('new')}>
          <Plus aria-hidden="true" className="size-4" />
          Add category
        </Button>
      </div>
      <Dialog
        open={Boolean(editing)}
        onClose={close}
        title={editing?.name ? `Edit ${editing.name}` : 'Add a category'}
      >
        {editing && (
          <CategoryForm
            category={editing === 'new' ? null : editing}
            coordinators={(users?.data ?? []).filter((user) => user.active)}
            onClose={close}
          />
        )}
      </Dialog>
    </div>
  )
}
