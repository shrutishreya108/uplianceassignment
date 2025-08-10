import { FormSchema } from './store/slices/builderSlice'

const KEY = 'upliance_forms_v1'

export function loadFormsFromLocalStorage(): FormSchema[] {
  try{
    const raw = localStorage.getItem(KEY)
    if(!raw) return []
    return JSON.parse(raw)
  }catch(e){
    return []
  }
}

export function saveFormSchemaToLocalStorage(schema: FormSchema) {
  const arr = loadFormsFromLocalStorage()
  arr.push(schema)
  localStorage.setItem(KEY, JSON.stringify(arr))
}
