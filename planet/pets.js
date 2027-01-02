// Every pet of the public card. A pet is one entry here and its GLB in models/<key>.glb (same bones, same five clips).
// Pets that must not be public stay out of git: private/pets.json (same fields) with models in private/models/. PLANET_PRIVATE=<folder> reads another folder.
// high: height a pet was tuned with; left out, it is measured from its model. from: any word; marks a pet whose height is measured and whose party hat is fitted from its own skin (every added pet)
// The bandana keeps the colour stored in the model (its part named cloth), or gets the one the card asks for. like: who stands in while the model is missing.
// zoom: ground speed of that clip at the model's own size, where it was measured more closely than the card does it
// voice: f base note in Hz, wave, speed letters a second, every how many letters a blip sounds, long seconds, glide end/start of the note, loud 1 = as Niji. Never a bark or a meow.
// syl (may be left out): a voice with a mouth instead of a plain note, sound.js: wave, form [Hz, narrow, strength] resonances, mouth and bend factors at start, middle, end, wob [times a second, depth], steps in half notes, tail: what is different in the last syllable of a sentence
// trick: what it does when tapped, one of tricks.js. Who has zoomies of its own does those instead, unless it is the one being played
// eyes: lifted out of the fur by so much [out to the side, up, forward] and made wider (round): for a curly face whose curls cut into them. The model stays as it is
// skull: height without the ears, for a pet whose big ears stand far above its head: a size in the card then means the skull, not the ear tips
// tall, rad, shadow, print follow from the height; the three here keep the numbers they were tuned with.
import fs from 'fs';import path from 'path'
const LIGHT={shade:[.88,.80,.74],rim:0}
// Niji small and nasal, a pleading "nyeh"; Kumo round and slow, "bwoh". His low notes are felt through the harmonics near 500 Hz, a phone plays nothing below 300
const NIJI={f:660,wave:'triangle',speed:25,every:3,loud:.62,syl:{wave:'sawtooth',form:[[880,4,1],[1500,6,.55]],mouth:[.72,1.12,.95],bend:[.78,1.26,.96],wob:[13,.035],long:.135,steps:[0,4,7,2,9,-1],tail:{long:.52,mid:.50,bend:[.85,1.55,.62],wob:[8,.06]}}}
const KUMO={f:172,wave:'triangle',speed:15,every:2,loud:1.15,syl:{wave:'sawtooth',form:[[520,2.6,1],[980,4,.35]],mouth:[.55,1.15,.62],bend:[1.04,1.10,.90],wob:[6.5,.022],long:.150,steps:[0,2,3,5,2,-1],tail:{long:.46,mid:.30,bend:[1.12,1.0,.55],wob:[7,.05]}}}
const OWN={
 niji:{trick:'spin',name:'Niji',high:.63,tall:.72,rad:.22,shadow:.30,print:.050,look:{shade:[.76,.70,.72],rim:.008},voice:NIJI},
 kumo:{trick:'roll',name:'Kumo',eyes:{lift:[.002,.008,.024],round:1.16},high:1.13,tall:1.15,rad:.30,shadow:.40,print:.075,look:LIGHT,voice:KUMO},
 sunny:{trick:'paw',name:'Sunny',high:.94,tall:.95,rad:.27,shadow:.36,print:.062,look:{shade:[.92,.80,.62],rim:0},voice:{f:400,wave:'triangle',speed:22,every:2,long:.07,glide:1.12,loud:1.1}},
}
export const PRIVATE=path.resolve(process.env.PLANET_PRIVATE||path.join(import.meta.dirname,'private'))
// private/pets.json: {"pets":{"<key>":{...}},"defaults":{"<role>":"<key>"}} ; defaults: who takes a role (hero, friend, keeper, waits) when a card does not say
// Nothing private is read until usePrivate(): build.mjs calls it for a real card only, never for a sample
export const PETS={...OWN},DEFAULTS={},isPet=k=>Object.hasOwn(PETS,k),isOwn=k=>Object.hasOwn(OWN,k)
export let privateOn=false
export function usePrivate(){const file=path.join(PRIVATE,'pets.json'),more=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{}
  const taken=Object.keys(more.pets||{}).filter(isOwn);if(taken.length)throw Error(`private pets.json: "${taken.join('", "')}" is a public pet, give yours another key`)
  Object.assign(PETS,more.pets);Object.assign(DEFAULTS,more.defaults);privateOn=true}
