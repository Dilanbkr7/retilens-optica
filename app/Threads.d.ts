import type {HTMLAttributes} from 'react'
type Color=string|number[]
export interface ThreadsProps extends Omit<HTMLAttributes<HTMLDivElement>,'color'>{
 color?:Color;accentColor?:Color;lineCount?:number;thickness?:number;softness?:number;amplitude?:number
 distance?:number;waves?:number;speed?:number;split?:number;fray?:number;angle?:number;taper?:number
 brightness?:number;parting?:number;enableMouseInteraction?:boolean;fade?:number;opacity?:number
 seed?:number;paused?:boolean;className?:string
}
declare const Threads:(props:ThreadsProps)=>JSX.Element
export default Threads
