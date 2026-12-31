import { createTRPCReact } from '@trpc/react-query';

// The production router stays private. The frontend only depends on its public procedure shapes.
// The public export intentionally keeps this boundary untyped because the server router is not published.
export const trpc: any = createTRPCReact<any>();

export type RouterInputs = any;
export type RouterOutputs = any;
export type PublicOrder = any;
export type SwapAssets = any;
export type QuoteResult = any;
