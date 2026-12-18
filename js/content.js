/* ==========================================================================
   content.js — EVERY word a viewer reads lives in this file.
   --------------------------------------------------------------------------
   index.html (the scroll journey) and text.html (the printable version) both
   read from here, so a change in this file shows up in both places.

   Text sits between backticks ` `. Start a new paragraph with a blank line.
   Inside paragraphs you can use:
     *words*            italics
     [words](https://…) a link
     {hori}             a citation, shown as (Hori) and linked to that entry in
                        Works Cited. Keys are the `id`s in `sources` below.
                        Two at once: {suzuki, senzaki}

   After editing, run  node tools/bake-text.mjs  to refresh the copy of the
   text that text.html shows when JavaScript is unavailable.
   ========================================================================== */

const VERSE_CREDIT = "Adapted from the Chinese of Kuòān Shīyuǎn (12th c.)";

/* ---------- Intro (before Stage 1) ---------- */
export const intro = {
  title: "The Ten Ox-Herding Pictures",
  subtitle: "A journey through the Zen path to awakening",
  body: `The Ten Ox-Herding Pictures are a Zen teaching told in ten short poems, each with its own picture. This site follows the verses of Kuòān Shīyuǎn, a Chinese Chan (Zen) master of the twelfth century {met}. They begin with a herdboy who has lost his ox.

Scroll to follow him. Take a moment with each picture before you read; some of them respond to a cursor or a touch. “What it means” follows Kuòān’s text and its translators. “In this version” explains choices that belong only to this site.`,
  scrollCue: "scroll to begin",
};

/* ---------- The ten stages ----------
   picture      what is physically in the scene
   explanation  the traditional meaning, with sources
   version      this site's own interpretation, kept separate on purpose */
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
      "a cicada’s thin song.",
    verseCredit: VERSE_CREDIT,
    picture: `A small boy stands alone among huge, misty mountains. He has brought a rope, but there is no ox to use it on. The trail under his feet is faint and broken. Beside him is a maple tree with a cicada on its trunk.`,
    explanation: `The ox is usually read as the boy’s own true nature, the capacity for awakening that Buddhists call Buddha-nature. He thinks it has run away, so he goes out into the world to find it. Kuòān’s preface corrects him in its first line: the ox was never lost. The boy turned away from himself, and that is why it seems so far off {hori}.

This makes the search a strange one. The boy really is lost, yet what he wants is closer than anything he is walking toward. Kuòān says he is worn down by wanting to gain, fearing to lose, and sorting everything into right and wrong {suzuki}. Only when his strength runs out does he hear the cicada. Nothing has been solved, but for a moment he is paying attention to what is already there. He will need that kind of attention to notice the tracks.`,
    version: `The mist that thickens when you hurry is this site’s addition. It turns the preface’s idea into something you can do: rushing is part of what hides the ox.`,
    imageAlt:
      "A small boy with a rope stands alone among vast, mist-covered ink mountains, beside a maple tree. A faint, broken brushstroke trail runs under his feet.",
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
    picture: `The boy walks beside a stream, with a pine in the distance. Ahead of him a line of hoofprints appears along the path in wet ink. The ox itself is nowhere in sight.`,
    explanation: `The tracks are the first evidence that the ox is real. Kuòān’s preface says what they stand for: the sutras and the study of Buddhist teaching {hori}. Other people have gone this way and left a record of it.

The preface also sets a limit. The boy has not entered the gate yet, and he still can’t tell true from false {suzuki}. He knows there is an ox the way you can know about swimming from a book. Even so, the verse is confident, because an animal with its nose in the air can’t stay hidden, however deep the hills. In Stage 1 the boy looked everywhere except where he was. Now he is looking at the ground in front of him, and it leads him close enough to hear and see for himself.`,
    version: `When you touch a hoofprint, the ink spreads until the print is harder to make out. This site takes that as a caution about teachings. If you fix on the sign for too long, you can lose what it was pointing to.`,
    imageAlt:
      "The boy walks beside a stream. A line of ox hoofprints runs ahead of him along the path.",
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
    picture: `A willow hangs over a riverbank and an oriole sits on a pine branch. Behind the pine, the pale shape of an ox shows through the mist. The boy has stopped to look.`,
    explanation: `The tracks were secondhand. Now the boy meets the ox directly. Kuòān’s preface says he finds it by following a sound, and that the other senses would have worked just as well. The ox is in ordinary seeing and hearing the way salt is in water: you can’t pick it out, but it is there in every drop {hori, suzuki}. Rinzai Zen puts special weight on sudden moments of insight like this one, known as *kenshō* {nagatomo}.

So the plain spring scenery is part of the meaning. A bird, some sun and a few willows are enough, and the preface adds that what the boy sees is no other than himself {suzuki}. Then the verse holds something back: no artist could draw those horns. A glimpse can be completely real and still be impossible to keep or to hand to someone else. That is why the next picture needs a rope.`,
    version: `The mist is added here. In the poem the day is clear and the ox has nowhere to hide. On this site it stays half covered, and any gap you open closes behind you, to show how brief a first glimpse can be. It is also a way of admitting what the poem says, that the ox can’t really be drawn.`,
    imageAlt:
      "Through drifting mist, the pale shape of an ox is half visible behind a pine where an oriole perches. The boy stands watching.",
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
    picture: `The boy has a rope on the ox and leans back with his whole weight. The ox braces its legs and pulls the other way. Behind them a high plateau rises into cloud.`,
    explanation: `This picture seems to contradict the first three. If the ox is the boy’s awakened nature, why is it wild? Kuòān calls it as stubborn as ever and says it still longs for its old field of sweet grass {suzuki}. That sounds much more like an undisciplined mind.

The two meanings fit together if the ox is the boy’s one mind, met under different conditions. What he saw in Stage 3 was real, but his habits haven’t caught up with it. He still reaches his own nature through years of craving and distraction, so it feels like something that fights him. Peter Hershock’s account of Chan helps here. He describes Buddha-nature as less like an object hidden inside a person and more like a quality that shows in how they act {hershock}. On that view you can have it and still need to practice it.

So the symbol changes as the boy does. The missing ox was a nature he had ignored. The wild ox is that nature tangled up with habit. The tame ox will be the same animal with the fight gone out of it. Some other ox-herding series show the ox gradually turning white, but Kuòān’s has no such change {suzuki}. One way to read that is that the ox was never what needed fixing.`,
    version: `Press and hold, and the boy draws the ox in. Let go, and it wanders off. Kuòān’s preface calls for the whip at this point. This site asks for a steady grip instead, because daily practice seems closer to that than to winning one big fight.`,
    imageAlt:
      "The boy leans back on a rope tied to the ox, which braces and strains away from him. A high plateau rises into cloud behind them.",
  },
  {
    id: 5,
    title: "Taming the Ox",
    verse:
      "Never once do I set down whip or rope,\n" +
      "afraid it will stray into the dust of the world.\n" +
      "Tended long enough, it softens.\n" +
      "Then, with no tether at all,\n" +
      "it follows me on its own.",
    verseCredit: VERSE_CREDIT,
    picture: `The boy walks ahead and the ox comes after him at the same pace. The rope is still in his hand, but it sags between them. The mist has thinned and the hills are low and clear.`,
    explanation: `The boy keeps hold of the rope, but he hardly has to use it. Kuòān’s preface turns here to how thoughts behave. One arises and another follows, and whether they lead to truth or confusion depends on the mind they come from, not on the world outside {suzuki}. The work has changed to match. In Stage 4 the boy was fighting the ox. Now he only has to notice when it begins to drift.

The “dust” in the verse stands for desire and distraction {hori}. The ox could still wander into it, so he doesn’t put the rope down. But this kind of discipline has an odd result. If he keeps it up for long enough, he stops needing it. The ox follows with nothing holding it, and an ox like that can be ridden.`,
    version: `The breathing guide is not in Kuòān’s text. Settling the breath is a basic step in seated Zen meditation {nagatomo}, and it works a little like this rope: held loosely, and picked up again whenever the mind strays.`,
    imageAlt:
      "The boy walks along the path with the ox following quietly behind him, the rope slack between them. The mist is thinning.",
  },
  {
    id: 6,
    title: "Riding the Ox Home",
    verse:
      "On the ox’s back I wander slowly home.\n" +
      "A reed flute sees the evening clouds away.\n" +
      "Each beat, each song, a meaning with no end.\n" +
      "To one who already knows the tune,\n" +
      "why speak a word?",
    verseCredit: VERSE_CREDIT,
    picture: `The boy sits on the ox’s back and plays a flute as they cross open country. There is no rope anywhere in the picture. A few birds fly over the low hills.`,
    explanation: `Kuòān’s preface begins by saying that the struggle is over and that gain and loss no longer trouble the boy {suzuki}. In Stage 1 those same worries burned like fire. Now he sings woodcutters’ songs and children’s tunes. He isn’t steering, because the ox knows the way.

Home is where he started. The first preface described it getting farther away with every wrong turn {suzuki}, so this ride closes a distance that he made himself. The verse also explains why the picture is so quiet. Someone who knows the tune doesn’t need it put into words. Still, there is a rider here and an animal being ridden. However well they get along, they are two.`,
    version: `The scene is silent until you turn the sound on. Your browser then makes up the flute melody as it plays, so it is different on every visit. That suits a song whose meaning, in the poem, has no end.`,
    imageAlt:
      "The boy sits on the ox’s back playing a flute as they cross open country under a wide evening sky.",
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
    picture: `The boy sits by himself outside a small thatched hut, under a full moon. The whip and rope have been left beside the wall. The ox is gone, and nothing in the scene suggests that he is looking for it.`,
    explanation: `Kuòān explains the missing ox with a comparison. A snare is for catching a rabbit and a net is for catching a fish, and neither one is the thing you were after {hori}. The ox worked in the same way. While the boy was divided from himself, he needed a name for what was missing. Now nothing is missing, so the name can go.

The verse sets this in daylight. The sun is already high and he is still dreaming, with nothing left to chase. The whip and rope he needed in Stages 4 and 5 lie unused.

But the title says that the self remains. The boy is at peace, and he is still somebody who has arrived, with a story about how he got there. That is harder to notice than an ox, and harder to put down.`,
    version: `The poem has a red sun and this picture has a full moon. The moon comes from Kuòān too. In the preface to this same stage he compares the moment to the moon coming out from behind clouds, with a light older than the world {suzuki}. This site draws the preface instead of the verse. The moon also leaves the boy facing a light that is still outside him, which hints at what is unfinished here.`,
    imageAlt:
      "The boy sits alone outside a small thatched hut beneath a full moon. A whip and rope are left beside the wall. The ox is nowhere to be seen.",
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
    picture: `The view pulls back and the path turns out to be part of a large brushstroke circle, an *ensō*. The earlier pictures stand around its outside: the mountains, the tracks, the struggle, the ride, the hut. Inside the circle there is nothing.`,
    explanation: `Stage 7 left one thing standing, and that was the boy. He had been the one looking for the ox. With no ox to look for, that role has nothing to rest on. The seeker and the thing he sought only made sense as a pair, so they go together.

The verse calls this empty, and the word is easy to misunderstand. Emptiness, *śūnyatā* in Sanskrit, does not mean that nothing exists. For the Indian philosopher Nāgārjuna, things are empty *of* something in particular: a fixed nature that they would have all on their own {westerhoff}. A fire depends on its fuel. A person depends on a body, on memories, on other people. Nāgārjuna’s school denied that anything exists independently, and it rejected nihilism just as clearly {westerhoff}.

Kuòān seems to have worried about the same mistake. Earlier ox-herding series ended with the empty circle {suzuki, senzaki}. According to D. T. Suzuki, he thought that was misleading, because people might take mere emptiness for the goal {suzuki}. So he kept the circle and added two more pictures after it. His preface says that even the idea of holiness is gone here {suzuki}. A thought like “I am enlightened” would last about as long as the snowflake does on the stove.`,
    version: `Traditionally this picture is an empty circle and nothing else. Here the circle is the path you have been following, and the earlier drawings are still standing around it. Nothing was destroyed. What has gone is the center, the separate someone that all of it seemed to belong to.`,
    imageAlt:
      "The view pulls back to show a great brushstroke circle, with small ink drawings of the earlier stages around its outside. The inside of the circle is empty.",
  },
  {
    id: 9,
    title: "Returning to the Source",
    verse:
      "Coming back to the root, back to the source—\n" +
      "already too much effort.\n" +
      "Better, from the start, to be as if blind and deaf.\n" +
      "Inside the hut, you do not see what stands before it:\n" +
      "the river runs wide by itself,\n" +
      "the flowers are red by themselves.",
    verseCredit: VERSE_CREDIT,
    picture: `A wide river flows past one tree in full blossom and a few rocks. There are no people and there is no ox.`,
    explanation: `If emptiness meant that nothing exists, the story would have stopped at Stage 8. Instead there is a river, and a tree in flower. To call them empty is to say that they have no separate, fixed core. It was never a claim that they aren’t there. They exist by depending on other things, the river on rain and the blossom on its branch. Emptiness and the ordinary world turn out to be two ways of describing the same place.

A saying credited to the Chan master Qīngyuán puts this in three steps. Before practice, mountains are mountains. During practice, they are not. After awakening, they are mountains again {nagatomo}. In the verse of Stage 1, rivers and mountains were what stood in the boy’s way. Now the river is only a river, and he is not in the way of it either.

This is why the poem can joke that coming back was too much effort. He never had anywhere else to be. Being “as if blind and deaf” doesn’t have to mean shutting the world out. It can mean no longer searching it for something more. The earliest known illustrated Japanese scroll of these verses, from 1278, leaves the boy and the ox out of this scene altogether {met}. The landscape is complete without them, but a landscape can’t help anybody. The last picture can.`,
    version: `Every other scene on this site is painted stroke by stroke as you scroll. This one fades in already finished, because at this point nothing is being made or achieved.`,
    imageAlt:
      "A wide river flows past a single blossoming tree and a few rocks. No people, no ox, only the landscape as it is.",
  },
  {
    id: 10,
    title: "Entering the Marketplace with Helping Hands",
    verse:
      "Bare-chested, barefoot, I wander into town,\n" +
      "smudged with dust and ash, grinning ear to ear.\n" +
      "No secret arts of the immortals—\n" +
      "and still the withered trees\n" +
      "burst into flower.",
    verseCredit: VERSE_CREDIT,
    picture: `A round-bellied wanderer walks toward a small village with a staff, a sack and a gourd. As he passes, the villagers turn to look at him.`,
    explanation: `The boy has become a laughing wanderer, and tradition gives him a name. In the scroll of 1278 he becomes one with Budai, a figure understood as a form of Maitreya, the Buddha of the future {met}. Kuòān sends him among the drinkers and the fish sellers, and he wakes them all up to their own Buddhahood {hori}.

He doesn’t look like a holy man, and that matters. He is barefoot, dirty and half dressed. The gourd he carries is, for Suzuki, a symbol of emptiness {suzuki}. Stage 8 let go of holiness, and this is what that looks like on a person. If he came in fine robes, people might admire him from a distance. Looking like this, he can sit down beside them. It costs him something, since he gives up being recognized. Kuòān says that even the wisest don’t know him {suzuki}.

This is the bodhisattva ideal, in which wisdom and compassion can’t be separated {hershock}. A bodhisattva’s awakening is for everyone else’s sake too. The idea grows out of emptiness. If nobody is a sealed-off, separate self, then another person’s suffering was never completely somebody else’s problem. The withered trees can be read as people who had given up and come back to life. The poem insists that he uses no magic. He goes where people are, with his hands open.`,
    version: `The villagers turn one at a time, and only when he comes near. The drawing shows no miracle because the poem says he doesn’t use one. Whatever he changes, he changes by being there.`,
    imageAlt:
      "A round-bellied wanderer with a staff, a sack and a gourd walks toward a small village, where people turn to look at him.",
  },
];

/* ---------- Finale (after Stage 10) ---------- */
export const finale = {
  heading: "The Circle",
  reflection: `The wanderer ends up a short step from the place where the boy set out. Kuòān’s pictures run in order from one to ten, and joining them into a circle is this site’s own idea. It has some support, though. Zen uses the circle as an image of wholeness, and of the movement that carries insight back into everyday life {nagatomo}.

Read as a circle, the story isn’t something you finish. A single sitting of meditation can hold most of it. Your mind wanders off, you notice, you bring it back, and for a few breaths nobody seems to be doing the bringing. Then you lose it and you are at Stage 1 again. The same loop runs through an ordinary day. You get pulled into a worry or an argument, you realize how long you have been gone, and what you come back to is the dish in your hands or the person who is talking to you.

But the circle doesn’t close on the boy alone. In one Zen story a monk is making tea, and a friend asks who it is for. Someone wants it, the monk says. Can’t they make it themselves? “Fortunately, I am here to do it for him” {nagatomo}. He gives no speech about emptiness. Somebody is thirsty and he is nearby. Kuòān said at the start that the ox was never lost. Maybe a cup of tea for someone else is what it looks like when you find it.`,
};

/* ---------- After the journey ----------
   MLA style, alphabetical. `id` is the key used in {citations}; `cite` is
   what the reader sees in the parentheses. */
export const sources = {
  heading: "Works Cited",
  items: [
    {
      id: "hershock",
      cite: "Hershock",
      entry: `Hershock, Peter. “Chan Buddhism.” *The Stanford Encyclopedia of Philosophy*, Metaphysics Research Lab, Stanford University, 1 Apr. 2015, rev. 2 Mar. 2019, [plato.stanford.edu/entries/buddhism-chan](https://plato.stanford.edu/entries/buddhism-chan/).`,
    },
    {
      id: "hori",
      cite: "Hori",
      entry: `Hori, Victor Sōgen, translator. “Ten Oxherding Pictures.” By Kuòān Shīyuǎn, *Ordinary Zen Sangha*, [ordinaryzensangha.org/ten-oxherding-pictures](https://ordinaryzensangha.org/ten-oxherding-pictures/).`,
    },
    {
      id: "nagatomo",
      cite: "Nagatomo",
      entry: `Nagatomo, Shigenori. “Japanese Zen Buddhist Philosophy.” *The Stanford Encyclopedia of Philosophy*, Metaphysics Research Lab, Stanford University, 28 June 2006, rev. 7 Mar. 2024, [plato.stanford.edu/entries/japanese-zen](https://plato.stanford.edu/entries/japanese-zen/).`,
    },
    {
      id: "senzaki",
      cite: "Senzaki and Reps",
      entry: `Senzaki, Nyogen, and Paul Reps, translators. “10 Bulls.” By Kakuan [Kuòān Shīyuǎn]. *Zen Flesh, Zen Bones: A Collection of Zen and Pre-Zen Writings*, compiled by Paul Reps, Charles E. Tuttle, 1957, pp. 163–86. *Terebess Asia Online*, [terebess.hu/english/Kuoan3.html](https://terebess.hu/english/Kuoan3.html).`,
    },
    {
      id: "suzuki",
      cite: "Suzuki",
      entry: `Suzuki, D. T., translator. “The Ten Oxherding Pictures.” By Kaku-an Shi-en [Kuòān Shīyuǎn]. *Manual of Zen Buddhism*, Grove Press, 1960, pp. 150–71. *Terebess Asia Online*, [terebess.hu/english/Kuoan1.html](https://terebess.hu/english/Kuoan1.html).`,
    },
    {
      id: "chungtai",
      cite: "“Ten Ox Herding Poems”",
      entry: `“The Ten Ox Herding Poems.” By Kuo An [Kuòān Shīyuǎn], translated by the Chung Tai Translation Committee, Ocean Sky Chan Monastery, July 2007, [oceanskyzen.org/dharmateachings_oxherding.html](https://oceanskyzen.org/dharmateachings_oxherding.html).`,
    },
    {
      id: "met",
      cite: "*Ten Verses*",
      entry: `*Ten Verses on Oxherding*. 1278, Metropolitan Museum of Art, New York, [metmuseum.org/art/collection/search/53660](https://www.metmuseum.org/art/collection/search/53660).`,
    },
    {
      id: "westerhoff",
      cite: "Westerhoff",
      entry: `Westerhoff, Jan Christoph. “Nāgārjuna.” *The Stanford Encyclopedia of Philosophy*, Metaphysics Research Lab, Stanford University, 10 Feb. 2010, rev. 31 May 2026, [plato.stanford.edu/entries/nagarjuna](https://plato.stanford.edu/entries/nagarjuna/).`,
    },
  ],
};

export const credits = {
  heading: "Credits",
  body: `*Verses.* The English verses were adapted for this project from Kuòān’s Chinese, as printed by Ocean Sky Chan Monastery {chungtai}, and compared with the translations by Hori, Senzaki and Reps, and Suzuki. They are free adaptations, not scholarly translations.

*Illustrations.* The ink drawings are original to this site and are drawn in code. They follow the verses and prefaces and don’t reproduce any historical set.

*Tools.* Animation uses [GSAP](https://gsap.com/) and [Lenis](https://lenis.darkroom.engineering/). The typefaces are Cormorant Garamond and Shippori Mincho.`,
};

/* ---------- Interface wording ---------- */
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
  sectionVersion: "In this version",
  breatheIn: "breathe in…",
  breatheOut: "breathe out…",
  breathingStart: "Begin breathing guide",
  breathingStop: "Stop breathing guide",
  soundOn: "Sound on",
  soundOff: "Sound off",
  holdToPull: "press and hold to draw the ox in",
  hintPrints: "touch a hoofprint",
  hintMist: "move through the mist",
  progressNavLabel: "Journey progress",
  journeyLabel: "The ten stages", // read by screen readers
  goToStage: "Go to stage", // used as "Go to stage 3: Seeing the Ox"
};
