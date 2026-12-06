// Deep copies prevent later equipment changes or log updates from mutating a checkpoint.
export function capture(state,foes){return structuredClone({state,foes});}
export function restore(checkpoint){if(!checkpoint)throw new Error('チェックポイントがありません');return structuredClone(checkpoint);}
