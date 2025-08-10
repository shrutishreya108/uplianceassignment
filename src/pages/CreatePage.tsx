import React, { useState } from 'react'
import { Box, Grid, Paper, Typography, Button, List, ListItem, IconButton, Tooltip } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { addField, updateField, removeField, Field, reset } from '../store/slices/builderSlice'
import { uid } from '../utils'

import FieldEditor from '../shared/FieldEditor'
import { saveFormSchemaToLocalStorage } from '../localStorageHelpers'
import { v4 as uuidv4 } from 'uuid'

const sampleField = (type: Field['type']) => ({
  id: uid('f'),
  name: 'field_' + Math.random().toString(36).slice(2,6),
  label: type + ' label',
  type,
  defaultValue: '',
  options: type==='select'||type==='radio'? ['Option 1','Option 2'] : [],
  validation: {},
  derived: null
})

export default function CreatePage(){
  const fields = useSelector((s: RootState)=>s.builder.currentFields)
  const dispatch = useDispatch()
  const [editing, setEditing] = useState<Field | null>(null)

  const add = (type: Field['type'])=>{
    dispatch(addField(sampleField(type)))
  }
  const startEdit = (f: Field)=> setEditing(f)
  const doneEdit = (f: Field|null)=>{
    if(f) dispatch(updateField(f))
    setEditing(null)
  }
  const del = (id: string)=> dispatch(removeField(id))

  const save = async ()=>{
    const name = prompt('Enter form name')
    if(!name) return
    const schema = {
      id: uuidv4(),
      name,
      createdAt: new Date().toISOString(),
      fields
    }
    saveFormSchemaToLocalStorage(schema)
    alert('Saved!')
    dispatch(reset())
  }

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={4}>
        <Paper sx={{ p:2 }}>
          <Typography variant="h6">Add Field</Typography>
          <Box sx={{ display:'flex', flexDirection:'column', gap:1, mt:2 }}>
            <Button onClick={()=>add('text')} startIcon={<AddIcon />}>Text</Button>
            <Button onClick={()=>add('number')} startIcon={<AddIcon />}>Number</Button>
            <Button onClick={()=>add('textarea')} startIcon={<AddIcon />}>Textarea</Button>
            <Button onClick={()=>add('select')} startIcon={<AddIcon />}>Select</Button>
            <Button onClick={()=>add('radio')} startIcon={<AddIcon />}>Radio</Button>
            <Button onClick={()=>add('checkbox')} startIcon={<AddIcon />}>Checkbox</Button>
            <Button onClick={()=>add('date')} startIcon={<AddIcon />}>Date</Button>
          </Box>
          <Box sx={{ mt:2 }}>
            <Button variant="contained" color="primary" onClick={save}>Save Form</Button>
          </Box>
        </Paper>
      </Grid>

      <Grid item xs={12} md={8}>
        <Paper sx={{ p:2 }}>
          <Typography variant="h6">Fields</Typography>
          <List>
            {fields.map(f=>(
              <ListItem key={f.id} secondaryAction={
                <>
                  <Tooltip title="Edit"><IconButton onClick={()=>startEdit(f)}><EditIcon /></IconButton></Tooltip>
                  <Tooltip title="Delete"><IconButton onClick={()=>del(f.id)}><DeleteIcon /></IconButton></Tooltip>
                </>
              }>
                <Box sx={{ display:'flex', flexDirection:'column' }}>
                  <Typography sx={{ fontWeight:600 }}>{f.label} <small style={{opacity:0.6}}>({f.type})</small></Typography>
                  <Typography variant="caption">{f.name}</Typography>
                </Box>
              </ListItem>
            ))}
          </List>
        </Paper>
      </Grid>

      {editing && <FieldEditor field={editing} allFields={fields} onClose={doneEdit} />}
    </Grid>
  )
}
