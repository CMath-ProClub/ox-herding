/* ==========================================================================
   content.js — EVERY word a viewer reads lives in this file.
   --------------------------------------------------------------------------
   Edit freely. Both index.html (the scroll journey) and text.html (the
   plain, printable version) read from here, so a change in this file
   shows up in both places.

   Line breaks inside a verse: use "\n". Paragraph breaks inside longer
   text (picture, explanation, intro, etc.): use a blank line "\n\n".

   The text below is a first draft: revise it into your own words.
   ========================================================================== */

const VERSE_CREDIT =
  "After Kuòān Shīyuǎn (12th c.); English rendering written for this project";

/* ---------- Intro (before Stage 1) ---------- */
export const intro = {
  title: "The Ten Ox-Herding Pictures",
  subtitle: "A journey through the Zen path to awakening",
  body:
    "The Ten Ox-Herding Pictures are a set of short poems and paintings from Zen Buddhism. The best-known version comes from Kuòān Shīyuǎn, a Chinese Chan master of the 12th century. They tell a pretty simple story: a young herdsman loses his ox, searches for it, catches it, tames it, and rides it home. Then the ox disappears, the herdsman disappears, and the story ends with him walking back into town.\n\nThe ox stands for the herdsman's own true nature, the awakened mind that Zen says everyone already has. The herdsman is anyone who goes looking for it, which is really just all of us at some point.\n\nTo move through the pictures, scroll. The path you travel along is a single brushstroke circle called an ensō. At each stage, take a minute to look at the picture and then read what it means. Some pictures respond when you move your cursor or tap, so poke around. You can also use the arrow keys or the dots on the right, or read everything as plain text.",
  scrollCue: "scroll to begin",
};

/* ---------- The ten stages ---------- */
export const stages = [
  {
    id: 1,
    title: "Seeking the Ox",
    verse:
      "Parting the tall grass, I keep on searching.\n" +
      "Rivers widen, mountains fall away,\n" +
      "the trail sinks deeper still.\n" +
      "Bone-tired, heart-worn, nothing found—\n" +
      "only, from the evening maples,\n" +
      "a cicada's thin song.",
    verseCredit: VERSE_CREDIT,
    picture: "A small boy stands alone on a trail in a huge landscape of misty mountains. He carries a rope, but there is no ox anywhere. The trail under his feet is faint and broken, as if it has barely been drawn. A maple tree stands beside him, and a cicada clings to its trunk. If you move your cursor quickly, the mist grows thicker.",
    explanation: "Everything starts with a feeling that something is missing. The boy has lost his ox, his true self, so he heads out into the world to find it. The mountains and rivers only make him more lost, and the faint trail shows he has no real idea where he is going. Most of us know that feeling of searching hard without knowing what for.\n\nThe irony is that in Kuòān's telling the ox was never really lost. The boy just turned away from it. The harder he hunts outside himself, the farther away it seems. The interaction makes the same point: rushing around only thickens the fog. All he hears is a cicada singing, which is a small sign that the present moment is right there, if he would only notice it.",
    imageAlt:
      "A small boy stands alone among vast, mist-covered ink mountains. A faint, broken brushstroke trail fades into the fog ahead of him.",
  },
  {
    id: 2,
    title: "Finding the Tracks",
    verse:
      "By the water, beneath the trees—\n" +
      "hoofprints, everywhere hoofprints,\n" +
      "pressed into the bent sweet grass.\n" +
      "Go to the farthest fold of the hills:\n" +
      "a muzzle lifted to the open sky\n" +
      "cannot be hidden there.",
    verseCredit: VERSE_CREDIT,
    picture: "The boy walks along a stream with grass and a pine tree nearby. In front of him, a line of hoofprints appears on the path, as if pressed into wet ink. He still cannot see the ox, but now he has something to follow. Touching a hoofprint makes it spread like a drop of ink on paper.",
    explanation: "Now the boy finds evidence that the ox exists, and that changes everything. In Kuòān's commentary, the tracks are the teachings: the sutras and the words of teachers. They point toward awakening and show the path is real.\n\nBut tracks are not the ox. The boy understands with his head that he has a true nature, but he has not actually experienced it yet. It is like reading every book about swimming without ever getting in the water. Still, this stage is a hopeful one. Once you can see the prints, you at least know which direction to walk.",
    imageAlt:
      "A line of ox hoofprints appears in ink along the path, leading through grass beside a stream and into the trees.",
  },
  {
    id: 3,
    title: "Seeing the Ox",
    verse:
      "On the branch an oriole calls and calls.\n" +
      "Warm sun, a gentle wind,\n" +
      "willows greening along the bank.\n" +
      "There is no corner left for it to slip into—\n" +
      "yet that dark bulk of head and horn\n" +
      "refuses every brush.",
    verseCredit: VERSE_CREDIT,
    picture: "Willows grow along a riverbank and an oriole sits in a tree. Behind the tree, half hidden in mist, is the dark shape of the ox. Only its head and horns come through clearly. Moving your cursor clears a small window in the mist, but the ox never shows itself completely.",
    explanation: "For the first time the boy actually sees the ox. This is a first glimpse of his true nature, and it is a direct experience instead of an idea from a book. In Zen this kind of sudden seeing is sometimes called kenshō.\n\nThe glimpse is real, but it is only partial. The mist still covers most of the animal, just like the boy's understanding is still clouded by habit and confusion. Notice that the scenery is totally ordinary: birdsong, sunlight, willows. The ox was not hiding anywhere special. It was in the everyday world the whole time, and now the boy has started to see it there.",
    imageAlt:
      "Through drifting mist, the dark shape of an ox is half visible behind a gnarled tree. Only its head and horns emerge clearly.",
  },
  {
    id: 4,
    title: "Catching the Ox",
    verse:
      "Every power I had, I spent to hold it.\n" +
      "Its will is fierce, its body hard as stone;\n" +
      "it will not be broken.\n" +
      "Now it bolts up to the high plateau,\n" +
      "now it is gone again,\n" +
      "deep inside the cloud.",
    verseCredit: VERSE_CREDIT,
    picture: "The boy has a rope around the ox's neck and is leaning back with all his weight. The ox is braced and pulling away toward a cloud-covered ridge. The rope is stretched tight between them. If you press and hold, the boy slowly reels the ox in. If you let go, it drifts away again.",
    explanation: "Catching the ox is a struggle, and that is kind of the point. The boy has found his true nature, but it is wild and will not stay put. The ox stands for the mind, still full of old habits, cravings and distractions, and it keeps trying to run back to the hills.\n\nThis stage is about discipline. Insight is not enough on its own, it has to be held onto through steady effort, like meditation practiced every day. The press-and-hold interaction shows this: the second you stop holding on, the ox pulls away. Anyone who has tried to build a new habit, or sit down and study when they would rather do literally anything else, knows this tug-of-war.",
    imageAlt:
      "The boy grips a taut rope tied to the ox, which strains away from him toward a misty ridge.",
  },
  {
    id: 5,
    title: "Taming the Ox",
    verse:
      "Never once do I set down whip or rope,\n" +
      "afraid it will stray into the world's red dust.\n" +
      "Tended long enough, it softens.\n" +
      "Then, with no tether at all,\n" +
      "it walks beside me on its own.",
    verseCredit: VERSE_CREDIT,
    picture: "The boy and the ox walk calmly side by side along the path. The rope is still in the boy's hand, but it hangs loose. The mist has thinned and the hills look gentle and clear. An optional breathing guide lets you slow down and breathe along with their steady walking.",
    explanation: "After a long effort the ox finally becomes gentle. The boy still holds the rope and does not let his attention slip, because an untrained mind could wander back into the \"red dust\" of the world, meaning distraction and desire. But the fight is over.\n\nWhat changes here is that practice goes from forcing to tending. The rope is slack because the ox now follows on its own. In the same way, calm and awareness that once took a lot of effort start to feel natural. The breathing guide reflects this quieter kind of discipline: not pulling, just paying attention.",
    imageAlt:
      "The boy walks calmly along the path, the rope slack in his hand, the ox following quietly. The mist is thinning.",
  },
  {
    id: 6,
    title: "Riding the Ox Home",
    verse:
      "On the ox's back I wander slowly home.\n" +
      "A reed flute sees the evening clouds away.\n" +
      "Each beat, each song, a meaning with no end.\n" +
      "To one who already knows the tune,\n" +
      "why speak a word?",
    verseCredit: VERSE_CREDIT,
    picture: "The boy sits on the ox's back, playing a flute as they cross open country under a wide evening sky. There is no rope and no struggle, because the ox knows the way. You can turn on the sound to hear a simple flute melody as they travel.",
    explanation: "The boy rides home in peace. The struggle is finished, and he and the ox move together as one. Playing music instead of steering shows that he is no longer trying to control anything.\n\n\"Home\" here means the place he started from: his own original nature. Awakening is described as coming home, not traveling somewhere new. The verse ends by asking why anyone would need words to explain this. When something is fully understood, it is simply lived, the way you enjoy a song without stopping to analyze it.",
    imageAlt:
      "The boy sits on the ox's back playing a flute as they cross open country under a wide evening sky.",
  },
  {
    id: 7,
    title: "The Ox Forgotten, Self Remains",
    verse:
      "The ox has carried me to my home hills.\n" +
      "The ox is empty now; I am at ease.\n" +
      "The red sun stands high and I am still dreaming.\n" +
      "Whip and rope lie forgotten\n" +
      "in the grass-roofed hut.",
    verseCredit: VERSE_CREDIT,
    picture: "The boy sits alone outside a small thatched hut under a full moon. The ox is gone. The whip and rope lie forgotten in the grass. Everything is still, and the scene stays on screen a little longer than the others.",
    explanation: "Once the boy is home, the ox disappears. He does not need it anymore, because the ox was only ever a way of talking about his own mind. A common Buddhist comparison is a raft: once you have crossed the river, you do not carry the raft around on your back.\n\nThe boy is at ease, but there is one thing left, and that is the boy himself. He still has a sense of being someone who reached a goal. The full moon, a frequent Zen image of enlightenment, is shining, yet there is still a \"self\" sitting there looking at it. The next stage lets go of that too.",
    imageAlt:
      "The boy sits alone outside a small thatched hut beneath a full moon. The ox is nowhere to be seen.",
  },
  {
    id: 8,
    title: "Both Ox and Self Forgotten",
    verse:
      "The rope, the whip, the ox, the one who held them—\n" +
      "all of it, empty.\n" +
      "The sky is too wide for any word to cross.\n" +
      "Snow falling on a red-hot stove: what is left?\n" +
      "Only here\n" +
      "does one stand with the old teachers.",
    verseCredit: VERSE_CREDIT,
    picture: "The camera pulls back and, for the first time, you see the whole journey at once. The path turns out to be a large brushstroke circle, and every earlier picture stands around its outside: the boy in the mountains, the tracks, the ox in the mist, the struggle, the ride home, the hut. The middle of the circle is completely empty.",
    explanation: "This is the turning point of the whole series. Both the ox and the self are forgotten. There is no seeker and nothing being sought, and no separation between the two. Many Zen traditions call this emptiness: the realization that the solid, separate \"me\" was never really there to begin with.\n\nIn the traditional pictures, this stage is just an empty circle, an ensō. Here, everything from the first seven pictures sits on the outside of the circle, and the inside is left blank on purpose. The verse compares it to snow falling on a red-hot stove: any idea you try to hold onto vanishes instantly. Words and images can't capture it, so nothing is drawn in the middle.",
    imageAlt:
      "The view pulls back to show the whole brushstroke circle, with small ink drawings of the earlier stages around its outside. The inside of the circle is empty.",
  },
  {
    id: 9,
    title: "Returning to the Source",
    verse:
      "Coming back to the root, back to the source—\n" +
      "already too much effort.\n" +
      "Far better never to have looked or listened.\n" +
      "From inside the hut, nothing outside is sought:\n" +
      "the river runs wide by itself,\n" +
      "the flowers are red by themselves.",
    verseCredit: VERSE_CREDIT,
    picture: "Nature comes back. A river flows quietly past a single tree full of blossoms. There are still no people and no ox, only the landscape. Unlike the other pictures, this one is not painted stroke by stroke. It simply fades in, already complete.",
    explanation: "After emptiness, the world returns, but it looks different. The river flows and the flowers bloom by themselves, without anyone needing to watch or explain them. The verse even says that all the effort of searching was too much, because things were already this way.\n\nThis stage shows that awakening is not about escaping the world. It is seeing the world as it truly is, without the self getting in the way. That is why the picture fades in instead of being painted: nothing is being made or achieved here. It is just what was always there.",
    imageAlt:
      "A quiet river flows past a single blossoming tree. No people, no ox, only the landscape as it is.",
  },
  {
    id: 10,
    title: "Entering the Marketplace with Helping Hands",
    verse:
      "Bare-chested, barefoot, I wander into town,\n" +
      "smudged with dust and ash, grinning ear to ear.\n" +
      "No secret arts of the immortals—\n" +
      "I just pass by,\n" +
      "and withered branches open into flower.",
    verseCredit: VERSE_CREDIT,
    picture: "A cheerful, round-bellied wanderer with a staff, a sack and a gourd walks barefoot toward a small village. He looks dusty and happy. As he comes into town, the villagers turn around to greet him.",
    explanation: "The story ends where ordinary life is: in the marketplace. The herdsman has become an older, laughing traveler, often drawn like Budai, the jolly wandering monk of Chinese folklore. He does not preach or perform anything special. He just walks among people, and \"withered trees burst into flower\" wherever he goes.\n\nTo me this is the best part. The point of awakening is to share it. In Buddhism, this is the bodhisattva ideal: returning to help others out of compassion. The villagers turning to face him show how his presence quietly affects the people around him. Enlightenment ends up looking ordinary, joyful, and kind.",
    imageAlt:
      "A cheerful wanderer with a staff and a gourd walks toward a small village, where people turn to greet him.",
  },
];

/* ---------- Finale (after Stage 10) ---------- */
export const finale = {
  heading: "The Circle",
  reflection: "With the last picture, the ensō closes and the journey turns out to be a circle. The boy left home to find something he already had, and the wanderer ends up back among ordinary people, right where the boy started.\n\nThat is the complete story of the Ox-Herding Pictures: searching, glimpsing, struggling, settling, forgetting, and finally returning. Read as a circle, the ten stages are not a ladder you climb once. They are a pattern that can start over at any moment, every time we notice we have been looking for something that was never lost.",
};

/* ---------- After the journey (normal scrolling) ---------- */
export const sources = {
  heading: "Sources",
  // One string per source. A plain line is fine; a URL can go at the end.
  items: [
    "Kakuan [Kuòān Shīyuǎn]. \"10 Bulls.\" Translated by Nyogen Senzaki and Paul Reps. Zen Flesh, Zen Bones: A Collection of Zen and Pre-Zen Writings, compiled by Paul Reps, Charles E. Tuttle, 1957.",
    "\"Ten Bulls.\" Wikipedia, https://en.wikipedia.org/wiki/Ten_Bulls. Includes the 15th-century pictures attributed to Tenshō Shūbun.",
  ],
};

/* ---------- Small interface wording (not graded content) ---------- */
export const ui = {
  siteTitle: "The Ten Ox-Herding Pictures",
  textPageTitle: "The Ten Ox-Herding Pictures — Text Version",
  readAsText: "Read as text",
  backToJourney: "Back to the scroll journey",
  printThis: "Print / save as PDF",
  stageLabel: "Stage", // used as "Stage 3"
  sectionVerse: "Verse",
  sectionPicture: "In the picture",
  sectionMeaning: "What it means",
  breatheIn: "breathe in…",
  breatheOut: "breathe out…",
  breathingStart: "Begin breathing guide",
  breathingStop: "Stop breathing guide",
  soundOn: "Sound on",
  soundOff: "Sound off",
  holdToPull: "press and hold to draw the rope in",
  hintPrints: "touch a hoofprint",
  hintMist: "move through the mist",
  progressNavLabel: "Journey progress",
  journeyLabel: "The ten stages", // read by screen readers
  goToStage: "Go to stage", // used as "Go to stage 3: Seeing the Ox"
};
