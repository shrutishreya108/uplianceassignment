import React, { useEffect, useMemo, useState } from 'react'
import { Paper, Typography, Box, TextField, Button, MenuItem, FormControlLabel, Checkbox, RadioGroup, Radio } from '@mui/material'
import { useSearchParams } from 'react-router-dom'
import { loadFormsFromLocalStorage } from '../localStorageHelpers'
import { Field } from '../store/slices/builderSlice'
import { evalExpression } from '../utils'
import dayjs from 'dayjs'

function validateField(f: Field, value: any){
  const v = f.validation || {}
  if(v.required){
    if(value===undefined || value===null || String(value).trim()==='') return 'Required'
  }
  if(v.email){
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if(value && !re.test(String(value))) return 'Invalid email'
  }
  if(v.passwordRule){
    const s = String(value||'')
    if(s.length<8 || !/\d/.test(s)) return 'Must be min 8 chars and contain number'
  }
  if(v.minLength && String(value||'').length < v.minLength) return `Minimum length ${v.minLength}`
  if(v.maxLength && String(value||'').length > v.maxLength) return `Maximum length ${v.maxLength}`
  return ''
}

export default function PreviewPage(){
  const [q] = useSearchParams()
  const formId = q.get('formId')
  const [form, setForm] = useState<any>(null)
  const [values, setValues] = useState<Record<string, any>>({})
  const [errors, setErrors] = useState<Record<string,string>>({})

  useEffect(()=>{
    const forms = loadFormsFromLocalStorage()
    const found = formId ? forms.find((f:any)=>f.id===formId) : forms[forms.length-1]
    setForm(found || null)
    if(found){
      const initial: Record<string,any> = {}
      found.fields.forEach((ff: Field)=> initial[ff.name] = ff.defaultValue ?? '')
      setValues(initial)
    }
  },[formId])

  useEffect(()=>{
    if(!form) return
    // compute derived fields
    const byName: Record<string, Field> = {}
    form.fields.forEach((f: Field)=> byName[f.name]=f)
    const newVals = {...values}
    form.fields.forEach((f: Field)=>{
      if(f.derived){
        // build values map for expr
        const map: Record<string, any> = {}
        f.derived.parents.forEach((p:string)=> map[p] = newVals[p])
        const v = evalExpression(f.derived.expr, map)
        newVals[f.name] = v
      }
    })
    setValues(newVals)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[values && JSON.stringify(values), form])

  const onChange = (name:string, v:any)=>{
    setValues(prev=>({...prev, [name]: v}))
    // validate on change
    const field = form.fields.find((f:Field)=>f.name===name)
    if(field){
      const err = validateField(field, v)
      setErrors(prev=>({...prev, [name]: err}))
    }
  }

  const onSubmit = ()=>{
    if(!form) return
    const newErrors: Record<string,string> = {}
    form.fields.forEach((f:Field)=>{
      const err = validateField(f, values[f.name])
      if(err) newErrors[f.name]=err
    })
    setErrors(newErrors)
    if(Object.keys(newErrors).length===0){
      alert('Form submitted! (no backend for values).')
    } else {
      alert('Fix validation errors.')
    }
  }

  if(!form) return <Paper sx={{ p:2 }}><Typography>No form selected</Typography></Paper>

  return (
    <Paper sx={{ p:2 }}>
      <Typography variant="h6">{form.name}</Typography>
      <Typography variant="caption">Created: {dayjs(form.createdAt).format('YYYY-MM-DD HH:mm')}</Typography>
      <Box sx={{ mt:2, display:'grid', gap:2 }}>
        {form.fields.map((f: Field)=>(
          <Box key={f.id}>
            {['text','number','textarea','date'].includes(f.type) && (
              <TextField
                label={f.label}
                type={f.type==='number'?'number':(f.type==='date'?'date':'text')}
                value={values[f.name] ?? ''}
                onChange={e=>onChange(f.name, e.target.value)}
                fullWidth
                multiline={f.type==='textarea'}
                error={!!errors[f.name]}
                helperText={errors[f.name] || ''}
              />
            )}

            {f.type==='select' && (
              <TextField select label={f.label} value={values[f.name]??''} onChange={e=>onChange(f.name, e.target.value)} fullWidth helperText={errors[f.name]||''} error={!!errors[f.name]}>
                {f.options?.map((o:string,idx:number)=><MenuItem key={idx} value={o}>{o}</MenuItem>)}
              </TextField>
            )}

            {f.type==='checkbox' && (
              <FormControlLabel control={<Checkbox checked={!!values[f.name]} onChange={e=>onChange(f.name, e.target.checked)} />} label={f.label} />
            )}

            {f.type==='radio' && (
              <Box>
                <Typography>{f.label}</Typography>
                <RadioGroup value={values[f.name]??''} onChange={e=>onChange(f.name, e.target.value)}>
                  {f.options?.map((o:string,idx:number)=><FormControlLabel key={idx} value={o} control={<Radio />} label={o} />)}
                </RadioGroup>
              </Box>
            )}
          </Box>
        ))}
        <Box sx={{ display:'flex', gap:2 }}>
          <Button variant="contained" onClick={onSubmit}>Submit</Button>
          <Button onClick={()=>{ setValues({}); setErrors({}) }}>Reset</Button>
        </Box>
      </Box>
    </Paper>
  )
}
