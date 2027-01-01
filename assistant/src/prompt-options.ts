import type { PromptOptions } from '@openuidev/lang-core';

export const promptOptions: PromptOptions = {
  additionalRules: [
    'The root is always Answer. Start it with one short Text that answers the question directly.',
    'Show every station you recommend as a StampCard inside one StampList, two to four stations. Never describe stations in Text only.',
    'Write each reason for this visitor, in one or two sentences, using only facts from the tool results.',
    'Add a StampMap only when the position of two or more stations to each other matters.',
    'End with Choices when a follow-up is useful: two or three short questions the visitor could ask next, written from their point of view.',
    'Numbers in StampCard and StampMap are plain integers such as 46, never "HWN 46".',
  ],
  examples: [
    `root = Answer([intro, list, hint, next])
intro = Text("Diese beiden Ziele passen zu einem kurzen Ausflug mit Geschichte.")
list = StampList([a, b])
a = StampCard(46, "Der Rundweg ab dem Parkplatz Grenzmuseum ist 6,9 km lang und leicht.")
b = StampCard(1, "An der Staumauer erinnern Grenzsäule und Tafeln an die deutsche Teilung.")
hint = Notice("Prüfe vor dem Start die aktuellen Wegesperrungen.", "info")
next = Choices("Wie geht es weiter?", ["Wo parke ich bei HWN 46?", "Welche Stempel liegen in der Nähe?"])`,
    `root = Answer([intro, progress])
intro = Text("Mit 12 Stempeln hast du Bronze schon geschafft.")
progress = BadgeProgress(12)`,
  ],
};
