import React from 'react'
import { loadFormsFromLocalStorage } from '../localStorageHelpers'
import { List, ListItem, ListItemText, Paper, Typography } from '@mui/material'
import { Link } from 'react-router-dom'

export default function MyFormsPage(){
  const forms = loadFormsFromLocalStorage()
  return (
    <Paper sx={{ p:2 }}>
      <Typography variant="h6">Saved Forms</Typography>
      <List>
        {forms.length===0 && <Typography sx={{ p:2 }}>No forms saved yet.</Typography>}
        {forms.map(f=>(
          <ListItem key={f.id} component={Link} to={`/preview?formId=${f.id}`} button>
            <ListItemText primary={f.name} secondary={new Date(f.createdAt).toLocaleString()} />
          </ListItem>
        ))}
      </List>
    </Paper>
  )
}
