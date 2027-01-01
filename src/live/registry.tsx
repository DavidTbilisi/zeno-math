// Every live piece's component, by kind: what the board draws inside an embeddable (LiveView) and what a page of the
// site shows inline (InlinePiece).
import { lazy, type ComponentType } from "react";
import type { LiveKind } from "../math/live";
import type { PieceProps } from "./ui";
import { CompareFractions } from "./CompareFractions";
import { Coin, Dice, Spinner } from "./Throws";
import { Clock } from "./Clock";
import { Fractions } from "./Fractions";
import { Hundred } from "./Hundred";
import { Compare } from "./Compare";
import { Dots } from "./Dots";
import { TenFrame } from "./TenFrame";
import { Chance } from "./Chance";
import { CloserTo } from "./CloserTo";
import { Divisible } from "./Divisible";
import { PrimeSlice } from "./PrimeSlice";
import { RectGcd } from "./RectGcd";
import { Kakooma } from "./Kakooma";
import { NumberRain } from "./NumberRain";
import { GateRun } from "./GateRun";
import { JoinUp } from "./JoinUp";
import { LongDivision } from "./LongDivision";
import { EquivMatch } from "./EquivMatch";
import { ShapeSort } from "./ShapeSort";
import { ParallelLab } from "./ParallelLab";
import { MoveShape } from "./MoveShape";
import { BuildTriangle } from "./BuildTriangle";
import { Construct } from "./Construct";
import { ScalePlan } from "./ScalePlan";
import { CoinStack } from "./CoinStack";
import { RootZoom } from "./RootZoom";
import { AbsLine } from "./AbsLine";
import { TwoChanges } from "./TwoChanges";
import { BoxSplit } from "./BoxSplit";
import { TableShares } from "./TableShares";
import { FitLine } from "./FitLine";
import { SampleField } from "./SampleField";
import { TTails } from "./TTails";
import { SecantRate } from "./SecantRate";
import { TestPoints } from "./TestPoints";
import { GrowthRace } from "./GrowthRace";
import { CompleteSquare } from "./CompleteSquare";
import { PolyShape } from "./PolyShape";
import { AsymptoteWalk } from "./AsymptoteWalk";
import { SquareCheck } from "./SquareCheck";
import { MoveGraph } from "./MoveGraph";
import { WheelWave } from "./WheelWave";
import { PinString } from "./PinString";
import { TracePath } from "./TracePath";
import { CloseIn } from "./CloseIn";
import { FoldBox } from "./FoldBox";
import { FillUnder } from "./FillUnder";
import { DropPoint } from "./DropPoint";
import { Estimate } from "./Estimate";
import { FracOrder } from "./FracOrder";
import { FractionWall } from "./FractionWall";
import { Geoboard } from "./Geoboard";
import { NumberLine } from "./NumberLine";
import { PrimeVenn } from "./PrimeVenn";
import { Patterns } from "./Patterns";
import { QuickLook } from "./QuickLook";
import { Rubik } from "./Rubik";
import { ShadeGame } from "./ShadeGame";
import { Stripes } from "./Stripes";
import { FoldStrip } from "./FoldStrip";
import { FitTiles } from "./FitTiles";
import { EqualBars } from "./EqualBars";
import { FindWhole } from "./FindWhole";
import { OverflowBars } from "./OverflowBars";
import { ShareBags } from "./ShareBags";
import { FrogJumps } from "./FrogJumps";
import { MakeOne } from "./MakeOne";
import { TileDrop } from "./TileDrop";
import { DoubleLine } from "./DoubleLine";
import { RuleBoard } from "./RuleBoard";
import { CondChain } from "./CondChain";
import { Liars } from "./Liars";
import { ArgMap } from "./ArgMap";
import { SetMap } from "./SetMap";
import { SuffHunt } from "./SuffHunt";
import { VennCount } from "./VennCount";
import { MotionRoad } from "./MotionRoad";
import { PairBars } from "./PairBars";
import { PassMark } from "./PassMark";
import { EssayPlan } from "./EssayPlan";
import { PizzaSlice } from "./PizzaSlice";
import { RuleCard } from "./RuleCard";
import { FracSteps } from "./FracSteps";
import { Balance } from "./Balance";
import { Machine } from "./Machine";
import { Growing } from "./Growing";
import { Cake } from "./Cake";
import { BlockShapes } from "./BlockShapes";
import { NumberShapes } from "./NumberShapes";
import { AlgebraTiles } from "./AlgebraTiles";
import { BaseTen } from "./BaseTen";
import { Cubes } from "./Cubes";
import { Rekenrek } from "./Rekenrek";
import { Rods } from "./Rods";
import { Tenths } from "./Tenths";
import { DecGrid } from "./DecGrid";
import { MeasureHand } from "./MeasureHand";
import { PercentHand } from "./PercentHand";
import { CircleHand } from "./CircleHand";
import { TrigFind } from "./TrigFind";
import { PowerFind } from "./PowerFind";
import { IneqFind } from "./IneqFind";
import { CxPlane } from "./CxPlane";
import { MatPlane } from "./MatPlane";
import { MeanBalance } from "./MeanBalance";
import { CountTree } from "./CountTree";
import { FairGame } from "./FairGame";
import { NormalCut } from "./NormalCut";
import { ShapeRead } from "./ShapeRead";
import { LadderRates } from "./LadderRates";
import { PartialSums } from "./PartialSums";
import { VecFind } from "./VecFind";
import { SimHand } from "./SimHand";
import { AreaBlocks } from "./AreaBlocks";
import { Counters } from "./Counters";
import { SignArrow } from "./SignArrow";
import { TimesNear } from "./TimesNear";
import { DivSteps } from "./DivSteps";
import { SignPattern } from "./SignPattern";
import { Cards } from "./Cards";
import { GeoLab } from "./GeoLab";
import { Space } from "./Space";
import { ExprMatch } from "./ExprMatch";
import { AngleGuess } from "./AngleGuess";
import { AngleHunt } from "./AngleHunt";
import { Mirror } from "./Mirror";
import { Views3d } from "./Views3d";
import { CubeNet } from "./CubeNet";
import { PlotPoint } from "./PlotPoint";
import { BarChart } from "./BarChart";
import { MakeDiagram } from "./MakeDiagram";
import { GraphStory } from "./GraphStory";
import { SlopeLine } from "./SlopeLine";
import { TrigBuild } from "./TrigBuild";
import { UnitCircleGame } from "./UnitCircleGame";
import { SlopeWalk } from "./SlopeWalk";
import { Solid } from "./Solid";
import { Turned } from "./Turned";
import { CubeMatrix } from "./CubeMatrix";
import { SohCahToa } from "./SohCahToa";
import { TrigDiscover } from "./TrigDiscover";
import { PythDiscover } from "./PythDiscover";
import { CircleDiscover } from "./CircleDiscover";
import { Tessellate } from "./Tessellate";
import { OneStroke } from "./OneStroke";
import { ColourMap } from "./ColourMap";
import { ShortestPath } from "./ShortestPath";
import { BeSort } from "./BeSort";
import { BeSearch } from "./BeSearch";
import { BeDp } from "./BeDp";
import { BeBinary } from "./BeBinary";
import { BePointers } from "./BePointers";
import { BeWindow } from "./BeWindow";
import { BeBacktrack } from "./BeBacktrack";
import { BeHeap } from "./BeHeap";
import { BeTree } from "./BeTree";
import { BeStack } from "./BeStack";
import { BeUnion } from "./BeUnion";
import { BeCache } from "./BeCache";
import { BeBalance } from "./BeBalance";
import { BeRing } from "./BeRing";
import { BeLimit } from "./BeLimit";
import { BeQuorum } from "./BeQuorum";
import { BeQueue } from "./BeQueue";
import { BeComp } from "./BeComp";
import { BeTopo } from "./BeTopo";
import { BeName } from "./BeName";
import { WhichTool } from "./WhichTool";
import { Crux } from "./Crux";
import { ConnectTowns } from "./ConnectTowns";
import { CircuitLab } from "./CircuitLab";
import { CpuLab } from "./CpuLab";
import { BaseDots } from "./BaseDots";
import { SystemLab } from "./SystemLab";
import { RaidLab } from "./RaidLab";
import { CacheLab } from "./CacheLab";
import { IoLab } from "./IoLab";
import { HammingLab } from "./HammingLab";
import { MineLab } from "./MineLab";
import { ChainLab } from "./ChainLab";
import { SignLab } from "./SignLab";
import { ForkLab } from "./ForkLab";
import { NetLab } from "./NetLab";
import { StakeLab } from "./StakeLab";
import { CoinLab } from "./CoinLab";
import { ContractLab } from "./ContractLab";
import { ToyChain } from "./ToyChain";
import { ShareBook } from "./ShareBook";
import { DiceRace } from "./DiceRace";
import { StampCheck } from "./StampCheck";
import { PipelineLab } from "./PipelineLab";
import { PagingLab } from "./PagingLab";
import { DescentLab } from "./DescentLab";
import { Surface } from "./Surface";
import { PcaLab } from "./PcaLab";
import { FitLab } from "./FitLab";
import { BatchLab } from "./BatchLab";
import { RocLab } from "./RocLab";
import { KnnLab } from "./KnnLab";
import { TreeLab } from "./TreeLab";
import { KmeansLab } from "./KmeansLab";
import { NnLab } from "./NnLab";
import { ConvLab } from "./ConvLab";
import { AttnLab } from "./AttnLab";
import { RnnLab } from "./RnnLab";
import { RlLab } from "./RlLab";
import { SoftmaxLab } from "./SoftmaxLab";
import { EmbedLab } from "./EmbedLab";
import { BackpropLab } from "./BackpropLab";
import { TensorLab } from "./TensorLab";
import { Soroban } from "./Soroban";
import { Target } from "./Target";

// The graph needs mathjs, so it loads the first time a board has one.
const LiveGraph = lazy(() => import("./LiveGraph").then((m) => ({ default: m.LiveGraph })));
// The interview problems are many solvers, so they load the first time a board has one.
const Problems = lazy(() => import("./Problems").then((m) => ({ default: m.Problems })));
// The solver likewise: its patterns and its formula language load the first time a board has one.
const Solver = lazy(() => import("./Solver").then((m) => ({ default: m.Solver })));

export const PIECES: { [K in LiveKind]: ComponentType<PieceProps<K>> } = {
  clock: Clock,
  dice: Dice,
  spinner: Spinner,
  coin: Coin,
  fractions: Fractions,
  tenFrame: TenFrame,
  hundred: Hundred,
  dots: Dots,
  graph: LiveGraph,
  chance: Chance,
  compare: Compare,
  compareFractions: CompareFractions,
  division: LongDivision,
  rubik: Rubik,
  soroban: Soroban,
  patterns: Patterns,
  problems: Problems,
  solver: Solver,
  numberLine: NumberLine,
  geoboard: Geoboard,
  estimate: Estimate,
  quickLook: QuickLook,
  target: Target,
  closerTo: CloserTo,
  divisible: Divisible,
  primeVenn: PrimeVenn,
  primeSlice: PrimeSlice,
  rectGcd: RectGcd,
  kakooma: Kakooma,
  rainPlus: NumberRain,
  rainTimes: NumberRain,
  runPlus: GateRun,
  runTimes: GateRun,
  joinSum: JoinUp,
  joinProduct: JoinUp,
  fractionWall: FractionWall,
  equivMatch: EquivMatch,
  shapeSort: ShapeSort,
  fracOrder: FracOrder,
  shadeFrac: ShadeGame,
  stripes: Stripes,
  foldStrip: FoldStrip,
  fitTiles: FitTiles,
  equalBars: EqualBars,
  findWhole: FindWhole,
  overflowBars: OverflowBars,
  shareBags: ShareBags,
  frogJumps: FrogJumps,
  makeOne: MakeOne,
  tileDrop: TileDrop,
  doubleLine: DoubleLine,
  ruleBoard: RuleBoard,
  condChain: CondChain,
  liars: Liars,
  argMap: ArgMap,
  setMap: SetMap,
  suffHunt: SuffHunt,
  vennCount: VennCount,
  motionRoad: MotionRoad,
  pairBars: PairBars,
  passMark: PassMark,
  essayPlan: EssayPlan,
  pizzaSlice: PizzaSlice,
  ruleCard: RuleCard,
  fracSteps: FracSteps,
  balance: Balance,
  machine: Machine,
  growing: Growing,
  cake: Cake,
  numberShapes: NumberShapes,
  blockShapes: BlockShapes,
  algebraTiles: AlgebraTiles,
  baseTen: BaseTen,
  cubes: Cubes,
  rekenrek: Rekenrek,
  rods: Rods,
  tenths: Tenths,
  decGrid: DecGrid,
  measureHand: MeasureHand,
  percentHand: PercentHand,
  simHand: SimHand,
  circleHand: CircleHand,
  trigFind: TrigFind,
  vecFind: VecFind,
  powerFind: PowerFind,
  ineqFind: IneqFind,
  cxPlane: CxPlane,
  matPlane: MatPlane,
  meanBalance: MeanBalance,
  countTree: CountTree,
  fairGame: FairGame,
  normalCut: NormalCut,
  shapeRead: ShapeRead,
  ladderRates: LadderRates,
  partialSums: PartialSums,
  areaBlocks: AreaBlocks,
  counters: Counters,
  signArrow: SignArrow,
  timesNear: TimesNear,
  divSteps: DivSteps,
  signPattern: SignPattern,
  cards: Cards,
  geoLab: GeoLab,
  space: Space,
  exprMatch: ExprMatch,
  angleGuess: AngleGuess,
  angleHunt: AngleHunt,
  mirror: Mirror,
  views3d: Views3d,
  cubeNet: CubeNet,
  plotPoint: PlotPoint,
  barChart: BarChart,
  makeDiagram: MakeDiagram,
  graphStory: GraphStory,
  slopeLine: SlopeLine,
  trigBuild: TrigBuild,
  unitCircleGame: UnitCircleGame,
  slopeWalk: SlopeWalk,
  parallelLab: ParallelLab,
  moveShape: MoveShape,
  buildTriangle: BuildTriangle,
  construct: Construct,
  scalePlan: ScalePlan,
  coinStack: CoinStack,
  rootZoom: RootZoom,
  absLine: AbsLine,
  twoChanges: TwoChanges,
  boxSplit: BoxSplit,
  tableShares: TableShares,
  fitLine: FitLine,
  sampleField: SampleField,
  tTails: TTails,
  secantRate: SecantRate,
  testPoints: TestPoints,
  growthRace: GrowthRace,
  completeSquare: CompleteSquare,
  polyShape: PolyShape,
  asymptoteWalk: AsymptoteWalk,
  squareCheck: SquareCheck,
  moveGraph: MoveGraph,
  wheelWave: WheelWave,
  pinString: PinString,
  tracePath: TracePath,
  closeIn: CloseIn,
  foldBox: FoldBox,
  fillUnder: FillUnder,
  dropPoint: DropPoint,
  solid: Solid,
  turned: Turned,
  cubeMatrix: CubeMatrix,
  sohcahtoa: SohCahToa,
  trigDiscover: TrigDiscover,
  pythDiscover: PythDiscover,
  circleDiscover: CircleDiscover,
  tessellate: Tessellate,
  oneStroke: OneStroke,
  colourMap: ColourMap,
  shortestPath: ShortestPath,
  connectTowns: ConnectTowns,
  beSort: BeSort,
  beSearch: BeSearch,
  beDp: BeDp,
  beBinary: BeBinary,
  bePointers: BePointers,
  beWindow: BeWindow,
  beBacktrack: BeBacktrack,
  beHeap: BeHeap,
  beTree: BeTree,
  beStack: BeStack,
  beUnion: BeUnion,
  beCache: BeCache,
  beBalance: BeBalance,
  beRing: BeRing,
  beLimit: BeLimit,
  beQuorum: BeQuorum,
  beQueue: BeQueue,
  beComp: BeComp,
  beTopo: BeTopo,
  beName: BeName,
  whichFrac: WhichTool,
  whichWord: WhichTool,
  whichEq: WhichTool,
  whichQuad: WhichTool,
  cruxWord: Crux,
  cruxEq: Crux,
  descentLab: DescentLab,
  circuitLab: CircuitLab,
  cpuLab: CpuLab,
  baseDots: BaseDots,
  systemLab: SystemLab,
  raidLab: RaidLab,
  cacheLab: CacheLab,
  ioLab: IoLab,
  hammingLab: HammingLab,
  mineLab: MineLab,
  chainLab: ChainLab,
  signLab: SignLab,
  forkLab: ForkLab,
  netLab: NetLab,
  stakeLab: StakeLab,
  coinLab: CoinLab,
  contractLab: ContractLab,
  toyChain: ToyChain,
  shareBook: ShareBook,
  diceRace: DiceRace,
  stampCheck: StampCheck,
  pipelineLab: PipelineLab,
  pagingLab: PagingLab,
  surface: Surface,
  pcaLab: PcaLab,
  softmaxLab: SoftmaxLab,
  embedLab: EmbedLab,
  backpropLab: BackpropLab,
  tensorLab: TensorLab,
  fitLab: FitLab,
  batchLab: BatchLab,
  rocLab: RocLab,
  knnLab: KnnLab,
  treeLab: TreeLab,
  kmeansLab: KmeansLab,
  nnLab: NnLab,
  convLab: ConvLab,
  attnLab: AttnLab,
  rnnLab: RnnLab,
  rlLab: RlLab,
};
