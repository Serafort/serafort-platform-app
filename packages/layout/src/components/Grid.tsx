import React from 'react'
import { Grid as MuiGrid, type GridProps } from '@serafort/theme'

const Grid: React.FC<GridProps> = (props) => {
  return <MuiGrid {...props} />
}

export default Grid
