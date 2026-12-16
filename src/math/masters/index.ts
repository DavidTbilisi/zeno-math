// The papers of the master's exam section (#/masters), in the order the page lists them.
import type { Paper, PaperId } from "./kit";
import { LOGIC1 } from "./logic1";
import { LOGIC2 } from "./logic2";
import { LOGIC3 } from "./logic3";
import { QUANT1 } from "./quant1";
import { QUANT2 } from "./quant2";
import { QUANT3 } from "./quant3";
import { READ1 } from "./read1";
import { READ2 } from "./read2";
import { READ3 } from "./read3";
import { WRITE1, WRITE2 } from "./write";
import { WRITE3 } from "./write3";

export const PAPERS: Paper[] = [QUANT1, QUANT2, QUANT3, LOGIC1, LOGIC2, LOGIC3, READ1, READ2, READ3, WRITE1, WRITE2, WRITE3];
export const paperOf = (id: string): Paper | undefined => PAPERS.find((p) => p.id === (id as PaperId));
