import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type FieldType = 'text'|'number'|'textarea'|'select'|'radio'|'checkbox'|'date'

export type Validation = {
  required?: boolean
  minLength?: number|null
  maxLength?: number|null
  email?: boolean
  passwordRule?: boolean
}

export type Field = {
  id: string
  name: string
  label: string
  type: FieldType
  defaultValue?: any
  options?: string[]
  validation?: Validation
  derived?: {
    parents: string[]
    expr: string
  } | null
}

export type FormSchema = {
  id: string
  name: string
  createdAt: string
  fields: Field[]
}

type BuilderState = {
  currentFields: Field[]
}

const initialState: BuilderState = {
  currentFields: []
}

const builderSlice = createSlice({
  name: 'builder',
  initialState,
  reducers: {
    setFields(state, action: PayloadAction<Field[]>) {
      state.currentFields = action.payload
    },
    addField(state, action: PayloadAction<Field>) {
      state.currentFields.push(action.payload)
    },
    updateField(state, action: PayloadAction<Field>) {
      const idx = state.currentFields.findIndex(f=>f.id===action.payload.id)
      if(idx>=0) state.currentFields[idx]=action.payload
    },
    removeField(state, action: PayloadAction<string>) {
      state.currentFields = state.currentFields.filter(f=>f.id!==action.payload)
    },
    reorderFields(state, action: PayloadAction<Field[]>) {
      state.currentFields = action.payload
    },
    reset(state) {
      state.currentFields = []
    }
  }
})

export const { setFields, addField, updateField, removeField, reorderFields, reset } = builderSlice.actions
export default builderSlice.reducer
