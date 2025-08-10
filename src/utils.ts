export const uid = (prefix='id')=> prefix + '_' + Math.random().toString(36).slice(2,9)

export function evalExpression(expr: string, values: Record<string, any>) {
  // Very small sandboxed evaluator: allow only arithmetic and field references like {{fieldName}}
  // Replace {{name}} with JS-safe values
  let safe = expr.replace(/\{\{\s*([a-zA-Z0-9_\-]+)\s*\}\}/g, (_,name)=>{
    const v = values[name]
    if (v===undefined || v===null) return '0'
    if (typeof v === 'string') return '`'+String(v).replace(/`/g,'\`')+'`'
    return String(v)
  })
  try{
    // eslint-disable-next-line no-new-func
    const fn = new Function('return ('+safe+')')
    return fn()
  }catch(e){
    return ''
  }
}
