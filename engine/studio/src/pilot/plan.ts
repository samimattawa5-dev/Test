import type {Caption} from '@remotion/captions';

export type Phrase = {id: string; text: string; startMs: number; endMs: number};
export type PlanCaption = Caption & {highlight?: boolean};
export type Plan = {durationMs: number; phrases: Phrase[]; captions: PlanCaption[]};
export type Paths = Record<string, number[][]>;
