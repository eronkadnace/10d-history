export class AudioManager {
  constructor(){this.enabled=false;this.music=.18;this.effects=.25;this.context=null;}
  start(){if(!this.enabled)return;try{this.context??=new(window.AudioContext||window.webkitAudioContext)();this.context.resume();if(this.wind)return;const c=this.context,buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.3;this.wind=c.createBufferSource();this.wind.buffer=buffer;this.wind.loop=true;const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=350;this.gain=c.createGain();this.gain.gain.value=this.music*.25;this.wind.connect(filter).connect(this.gain).connect(c.destination);this.wind.start();}catch{this.enabled=false;}}
  setEnabled(value){this.enabled=value;if(value)this.start();else this.context?.suspend();}
  volume(music,effects){this.music=music;this.effects=effects;if(this.gain)this.gain.gain.value=music*.25;}
  tone(frequency=440,duration=.1){if(!this.enabled||!this.context)return;const c=this.context,o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=frequency;g.gain.setValueAtTime(this.effects*.12,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+duration);}
}
