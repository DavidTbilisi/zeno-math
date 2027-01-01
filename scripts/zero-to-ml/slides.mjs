// The words and pictures of the "zero to machine learning" slideshow, an ad for Zeno. One idea per slide, in the order
// of the course's eight stages (src/model/course.ts). Each picture is a real live piece in the state given here;
// `crop` is [x, y, width, height] in the piece's own design pixels.
const eight = (second) => ({ cells: [1, 1, 1, 1, 1, second, second, second, ...Array(12).fill(0)] });
const arrows = [["cat", [3, 0.9]], ["dog", [2.3, 2]], ["car", [-2.6, 1.6]]].map(([id, v]) => ({ id, v }));
const samples = [20, 40, 10, 30, 50].map((v) => ({ v, hand: false }));

export const STAGES = ["Number", "Algebra", "Calculus", "Linear algebra", "Statistics", "Optimisation", "Machine learning", "Neural networks"];

export const SLIDES = [
  { stage: 0, title: "How many dots? Don’t count.", text: "The answer is on the next slide.",
    pics: [{ kind: "tenFrame", state: eight(1), crop: [102, 53, 276, 122], alt: "A ten frame with eight red dots" }] },
  { stage: 0, title: "You saw 5 and 3. That’s number sense.", text: "<b>Number sense</b> is feeling how big a number is, how it breaks apart, and whether an answer makes sense.",
    pics: [{ kind: "tenFrame", state: eight(2), crop: [102, 53, 276, 122], alt: "The same eight dots, five red and three yellow" }] },
  { stage: 0, title: "It makes hard sums easy.", text: "8 + 7? Jump 2 to reach 10, then jump the other 5. You land on 15.",
    pics: [{ kind: "numberLine", state: { to: 20, marks: [8, 10, 15] }, crop: [213, 138, 436, 160], alt: "A number line with jumps from 8 to 10 to 15" }] },
  { stage: 0, title: "It spots a wrong answer.", text: "14 × 10 is 140, so 14 × 12 must be a bit more. 168 fits. 1,680 can’t be right.",
    pics: [{ kind: "areaBlocks", state: { a: 14, b: 12, filled: ["tt", "to", "ot", "oo"] }, crop: [14, 64, 362, 412], alt: "14 times 12 as a rectangle of blocks, 168 in all" }] },
  { stage: 1, title: "Then a number hides.", text: "The scales balance. What does the blue box weigh? Working that out is <b>algebra</b>.",
    pics: [{ kind: "balance", state: {}, crop: [180, 106, 320, 176], alt: "Scales: a blue box and 3 balance 9" }] },
  { stage: 2, title: "Then things start to change.", text: "From A to B the curve climbs 2.5 for 1 across. <b>Calculus</b> finds how steep it is at any single point.",
    pics: [{ kind: "secantRate", state: { a: 0, b: 1 }, crop: [4, 12, 452, 356], alt: "A curve with a line through two points, rising 2.5 for 1 across" }] },
  { stage: 3, title: "Words turn into arrows.", text: "Cat and dog point nearly the same way. Car doesn’t. <b>Linear algebra</b> lets a computer compare meanings.",
    pics: [{ kind: "embedLab", state: { mode: "free", vecs: arrows }, crop: [31, 132, 384, 250], alt: "Arrows for cat and dog close together, car pointing away" }] },
  { stage: 4, title: "A few fish describe the pond.", text: "Scoop 10 of the 100 fish and guess how many are red. Five tries said 20, 40, 10, 30 and 50. Their average, 30, is exactly right. That’s <b>statistics</b>.",
    pics: [{ kind: "sampleField", state: { picked: [58, 69, 84, 33, 11, 23, 25, 71, 8, 6], samples, draws: 5 }, crop: [14, 24, 414, 264], alt: "A pond of a hundred fish, ten of them picked at random" }] },
  { stage: 5, title: "Mistakes roll downhill.", text: "Height is how wrong you are. Every step goes down the slope, towards the smallest mistake. That’s <b>optimisation</b>.",
    pics: [{ kind: "descentLab", state: { steps: 4, eta: 0.15 }, crop: [20, 146, 626, 290], alt: "A ball stepping down a curve towards the bottom" }] },
  { stage: 6, title: "Now the computer learns.", text: "It moves the line until the red squares are as small as they can be. That’s <b>machine learning</b>.",
    pics: [{ kind: "fitLine", state: { y0: 2, y1: 2 }, crop: [14, 60, 334, 322], alt: "Before: a flat line with large red squares", label: "Before" },
           { kind: "fitLine", state: { y0: 1.4, y1: 9.8 }, crop: [14, 60, 334, 322], alt: "After: a line through the points with tiny squares", label: "After" }] },
  { stage: 7, title: "Then it learns to bend.", text: "After 1,500 tiny steps, this <b>neural network</b> drew a curved border around the orange dots.",
    pics: [{ kind: "nnLab", state: { mode: "free", data: "circle", hidden: 6, eta: 1 }, train: 1500, crop: [46, 133, 405, 405], alt: "A trained network's orange region around the orange points" }] },
  { stage: 8, title: "It all started with 8 dots.", text: "Zeno takes you there one small step at a time. It’s free.", end: "davidtbilisi.github.io/zeno-math",
    pics: [{ kind: "tenFrame", state: eight(2), crop: [102, 53, 276, 122], alt: "The eight dots from the first slide" },
           { kind: "nnLab", state: { mode: "free", data: "circle", hidden: 6, eta: 1 }, train: 1500, crop: [46, 133, 405, 405], alt: "The trained network from the last slide" }] },
];
