/** Where the generated stems live (public/audio) and how loud each sits in the mix. */
export const AUDIO = {
  enabled: true,
  music: "audio/reserve-music.wav",
  sfx: "audio/reserve-sfx.wav",
  /** Narration: not recorded yet. Drop a recording at this path and set voiceover to true. */
  vo: "audio/reserve-vo.wav",
  voiceover: false,
  musicVolume: 1,
  sfxVolume: 1,
  /** music ducks under narration once a voiceover is present */
  duckUnderVo: 0.55,
};
