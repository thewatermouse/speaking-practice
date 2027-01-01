// Real people for the video call, in the order they join.
// f: file in clips/, name: label on the tile (invented), moods: who joins first for that mood, x: horizontal focus in percent.
// v: voice, f or m. talks: the clip shows them speaking, so they ask more of the questions.
// Everyone can join in any mood; the best matches come first. While this list is empty, the call falls back to the drawn audience.
// Clips: Mixkit Stock Video Free License, https://mixkit.co/license/ (the number in the file name is Mixkit's clip number).
const CLIPS=[
  {f:'4834.mp4',name:'Mei',v:'f',talks:true,moods:['neutral'],x:50},
  {f:'4535.mp4',name:'Samuel',v:'m',moods:['warm'],x:50},
  {f:'4796.mp4',name:'Jonas',v:'m',moods:['neutral'],x:50},
  {f:'4756.mp4',name:'Clara',v:'f',moods:['warm'],x:45},
  {f:'10457.mp4',name:'Malik',v:'m',talks:true,moods:['warm','neutral'],x:50},
  {f:'41202.mp4',name:'Nia',v:'f',moods:['restless'],x:85},
  {f:'4760.mp4',name:'Tunde',v:'m',moods:['warm'],x:50},
  {f:'4623.mp4',name:'Victor',v:'m',talks:true,moods:['neutral'],x:60},
  {f:'52195.mp4',name:'Helen',v:'f',talks:true,moods:['restless','neutral'],x:50},
  {f:'4859.mp4',name:'Laura',v:'f',moods:['warm'],x:50},
  {f:'4815.mp4',name:'Ingrid',v:'f',moods:['warm'],x:42},
  {f:'10448.mp4',name:'Elias',v:'m',talks:true,moods:['neutral'],x:25},
  {f:'4761.mp4',name:'Ken',v:'m',moods:['restless'],x:45},
  {f:'4526.mp4',name:'Ana',v:'f',moods:['restless'],x:35},
  {f:'25575.mp4',name:'Sara',v:'f',moods:['restless'],x:40}
];
