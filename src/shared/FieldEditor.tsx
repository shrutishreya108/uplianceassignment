import React, { useState, useEffect } from 'react'
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, FormControlLabel, Switch, Box, Chip } from '@mui/material'
import { Field } from '../store/slices/builderSlice'
import { uid } from '../utils'

type Props = {
  field: Field
  allFields: Field[]
  onClose: (f: Field|null)=>void
}

export default function FieldEditor({field, allFields, onClose}: Props){
  const [local, setLocal] = useState<Field>(field)

  useEffect(()=> setLocal(field), [field])

  const set = (patch: Partial<Field>)=> setLocal({...local, ...patch})

  const save = ()=> onClose(local)

  const toggleOption = (idx:number, val:string)=>{
    const opts = [...(local.options||[])]
    opts[idx]=val
    set({ options: opts })
  }

  const addOption = ()=> set({ options: [...(local.options||[]), 'New Option'] })

  const removeOption = (idx:number)=>{
    const opts = [...(local.options||[])]
    opts.splice(idx,1)
    set({ options: opts })
  }

  return (
    <Dialog open onClose={()=>onClose(null)} fullWidth maxWidth="sm">
      <DialogTitle>Edit Field</DialogTitle>
      <DialogContent>
        <Box sx={{ display:'grid', gap:2 }}>
          <TextField label="Label" value={local.label} onChange={e=>set({label:e.target.value})} />
          <TextField label="Name (identifier)" value={local.name} onChange={e=>set({name:e.target.value})} />
          <TextField label="Default Value" value={String(local.defaultValue||'')} onChange={e=>set({defaultValue:e.target.value})} />
          <FormControlLabel control={<Switch checked={!!local.validation?.required} onChange={e=>set({ validation: {...local.validation, required: e.target.checked } })} />} label="Required" />
          <FormControlLabel control={<Switch checked={!!local.validation?.email} onChange={e=>set({ validation: {...local.validation, email: e.target.checked } })} />} label="Email format" />
          <FormControlLabel control={<Switch checked={!!local.validation?.passwordRule} onChange={e=>set({ validation: {...local.validation, passwordRule: e.target.checked } })} />} label="Password rule (min8 + number)" />
          <Box>
            <TextField type="number" label="Min length" value={local.validation?.minLength ?? ''} onChange={e=>set({ validation: {...local.validation, minLength: e.target.value?Number(e.target.value):null } })} />
            <TextField type="number" label="Max length" value={local.validation?.maxLength ?? ''} onChange={e=>set({ validation: {...local.validation, maxLength: e.target.value?Number(e.target.value):null } })} />
          </Box>

          {(local.type==='select' || local.type==='radio') && (
            <Box>
              <Box sx={{ display:'flex', gap:1, flexWrap:'wrap', mb:1 }}>
                {(local.options||[]).map((o,idx)=>(
                  <Chip key={idx} label={o} onDelete={()=>removeOption(idx)} onClick={()=>{}}/>
                ))}
              </Box>
              <Button onClick={addOption}>Add option</Button>
            </Box>
          )}

          <Box>
            <FormControlLabel control={<Switch checked={!!local.derived} onChange={e=>{
              if(e.target.checked) set({ derived: { parents: [], expr: '' } })
              else set({ derived: null })
            }} />} label="Derived field" />
            {local.derived && (
              <Box sx={{ mt:1 }}>
                <TextField label="Expression" helperText="Use {{fieldName}} to reference parent values. Example: ({{field_a}}*2) + 10" value={local.derived.expr} fullWidth onChange={e=>set({ derived: {...local.derived!, expr: e.target.value} })} />
                <Box sx={{ mt:1, display:'flex', gap:1, flexWrap:'wrap' }}>
                  {allFields.filter(f=>f.id!==local.id).map(f=>(
                    <Chip key={f.id} label={f.name} color={local.derived!.parents.includes(f.name)?'primary':undefined} onClick={()=>{
                      const parents = local.derived!.parents.includes(f.name) ? local.derived!.parents.filter(p=>p!==f.name) : [...local.derived!.parents, f.name]
                      set({ derived: {...local.derived!, parents } })
                    }} />
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={()=>onClose(null)}>Cancel</Button>
        <Button onClick={save} variant="contained">Save</Button>
      </DialogActions>
    </Dialog>
  )
}
