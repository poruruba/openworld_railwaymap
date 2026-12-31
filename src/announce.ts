/**
 * What is heard on a Shinkansen as it leaves a station and as it comes to the next: a chime
 * (public/sounds/chime_shinkansen.wav) and then a few words in the browser's own voice.
 */
import type { Track } from './track';
import type { Train } from './train';

const BEFORE = 3000; // metres short of a station at which its coming is told
const AT = 200; // metres from a station's mark within which a standing train is at it
const PAUSE = 2000; // ms of quiet between the chime and the words
const AFTER = 20; // seconds after leaving before the leaving is told
const LOUD = 0.5; // how loud the chime is played, 1 as it was recorded

export class Announce {
  private standing = ''; // the station stood at, until it has been left
  private told = ''; // the station whose coming has been told
  private since = 0;
  private due: { text: string; in: number } | null = null; // what is to be told in a little while
  private chime = new Audio('sounds/chime_shinkansen.wav');
  private busy = 0; // which announcement is being made; 0 when none is
  private made = 0;
  private pause = 0;
  private words: SpeechSynthesisUtterance | null = null; // kept: a browser may drop one nothing holds on to

  /** `on`: whether sound is on. */
  constructor(private track: Track, private on: () => boolean) {}

  /** Forget where the train was, and fall silent: for a new start. */
  reset() {
    this.standing = this.told = '';
    this.hush();
  }

  hush() {
    this.due = null;
    this.busy = 0;
    clearTimeout(this.pause);
    this.chime.pause();
    this.words = null;
    window.speechSynthesis?.cancel();
  }

  /** `end`: the station the run ends at, if one has been chosen: nothing is told of what lies beyond it. */
  update(dt: number, train: Train, end: string) {
    if (!train.shinkansen) return;
    if (!this.on()) return this.busy || this.due ? this.hush() : undefined;
    if (this.due && (this.due.in -= dt) <= 0) this.say(this.due.text);
    if ((this.since += dt) < 0.25) return;
    this.since = 0;
    if (train.speed < 0.1) {
      const here = this.track.nextStop(train.middle, AT);
      if (here && Math.abs(here.distance) < AT) this.standing = here.name;
      return;
    }
    if (this.standing) {
      if (train.speed < 1) return;
      const from = this.standing, next = this.track.nextStop(train.middle, 150000, from);
      this.standing = this.told = '';
      const line = train.name.match(/[^\s（）()・]*新幹線/)?.[0] ?? '新幹線';
      this.hush();
      this.due = { text: `本日も、${line}をご利用いただき、ありがとうございます。${next ? `次の停車駅は、${next.name}です。` : ''}`, in: AFTER };
      return;
    }
    const next = this.track.nextStop(train.middle, BEFORE);
    if (!next || next.distance < AT || next.name === this.told) return;
    this.told = next.name;
    const after = next.name === end ? null : this.track.nextStop(train.middle, 150000, next.name);
    this.say(`まもなく、${next.name}に到着します。お降りのお客様は、お忘れ物のないようお支度ください。${after ? `${next.name}の次は、${after.name}に停まります。` : ''}`);
  }

  /** The chime, a moment of quiet, then the words. */
  private say(text: string) {
    this.hush();
    const now = (this.busy = ++this.made);
    const speak = () => {
      if (this.busy !== now || !window.speechSynthesis) return;
      const words = (this.words = new SpeechSynthesisUtterance(text));
      words.lang = 'ja-JP';
      words.voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith('ja')) ?? null;
      words.onend = () => this.busy === now && ((this.busy = 0), (this.words = null));
      speechSynthesis.speak(words);
    };
    const later = () => {
      if (this.busy === now) this.pause = window.setTimeout(speak, PAUSE);
    };
    this.chime.volume = LOUD;
    this.chime.currentTime = 0;
    this.chime.onended = later;
    // without the chime (no file, or not yet allowed to play) the words still come
    this.chime.play().catch(later);
  }
}
