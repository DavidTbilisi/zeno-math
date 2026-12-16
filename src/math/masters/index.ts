// The papers of the master's exam section (#/masters), in the order the page lists them.
import type { Paper, PaperId } from "./kit";
import { LOGIC1 } from "./logic1";
import { LOGIC2 } from "./logic2";
import { QUANT1 } from "./quant1";
import { QUANT2 } from "./quant2";
import { READ1 } from "./read1";
import { READ2 } from "./read2";
import { WRITE1, WRITE2 } from "./write";

export const PAPERS: Paper[] = [QUANT1, QUANT2, LOGIC1, LOGIC2, READ1, READ2, WRITE1, WRITE2];
export const paperOf = (id: string): Paper | undefined => PAPERS.find((p) => p.id === (id as PaperId));
