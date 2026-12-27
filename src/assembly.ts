// Seconds from the start of the assembly sequence.
export const dropDuration = .32
export const dropStart = (layer:number) => .06 + (layer-1)*.41
export const impact = (layer:number) => dropStart(layer)+dropDuration
export const zoomStart = impact(4)-.1
export const assemblyDuration = impact(4)+.49
