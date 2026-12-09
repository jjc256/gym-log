const assert=require('node:assert/strict');
const {rowsOf,weeklyActivity,niceAxis}=require('../site/app.js');
const {converted,comparisonKey,comparisonLoad,impliedOneRM,strengthSeries,recordSeries}=require('../site/strength.js');
const fixture=require('./fixtures/workout.json');

const rows=rowsOf({workouts:[fixture]});
assert.equal(rows.length,2);
assert.equal(rows[0].side,'left');
assert.equal(rows[1].side,'n/a');
assert.equal(converted(20,'kg','lb').toFixed(6),'44.092452');
assert.equal(comparisonLoad(rows[0],'lb'),20);

const base={id:'a',workout:'w-a',date:'2026-09-01',location:'gym-a',exercise:'curl',equipment:'machine-a',side:'n/a',load:100,unit:'lb',reps:8,rir:2};
assert.equal(comparisonKey({...base,side:undefined}),comparisonKey(base));
assert.notEqual(comparisonKey({...base,side:'left'}),comparisonKey(base));
assert.notEqual(comparisonKey({...base,location:'gym-b'}),comparisonKey(base));
assert.notEqual(comparisonKey({...base,equipment:'machine-b'}),comparisonKey(base));
assert.notEqual(comparisonKey({...base,exercise:'row'}),comparisonKey(base));

assert.ok(Math.abs(impliedOneRM(100,8,2)-133.33333333333331)<1e-9);
assert.equal(impliedOneRM(100,8,undefined),null);
assert.equal(impliedOneRM(200,0,0),null);
const failedAttempt=strengthSeries([{...base,load:200,reps:0,rir:0}])[0];
assert.equal(failedAttempt.bestEstimate,null);
assert.equal(failedAttempt.actualPR,null);
let groups=strengthSeries([
  base,
  {...base,id:'b',workout:'w-b',date:'2026-09-02',load:110},
  {...base,id:'c',workout:'w-c',location:'gym-b',load:999},
  {...base,id:'d',workout:'w-d',equipment:'machine-b',load:999},
  {...base,id:'e',workout:'w-e',side:'left',load:999}
]);
assert.equal(groups.length,4);
const same=groups.find(g=>g.row.location==='gym-a'&&g.row.equipment==='machine-a'&&g.row.side==='n/a');
assert.equal(same.days.length,2);

const noEffort=strengthSeries([
  {...base,id:'effort',load:175,reps:7,rir:1},
  {...base,id:'blank',load:100,reps:8,rir:undefined,notes:'fast twitch'}
])[0];
assert.equal(noEffort.days[0].estimate.row.id,'effort');

const increasing=strengthSeries([
  {...base,id:'inc-a',workout:'w-inc-a',date:'2026-09-01',load:100,reps:8,rir:2},
  {...base,id:'inc-b',workout:'w-inc-b',date:'2026-09-02',load:95,reps:8,rir:2},
  {...base,id:'inc-c',workout:'w-inc-c',date:'2026-09-03',load:100,reps:8,rir:2},
  {...base,id:'inc-d',workout:'w-inc-d',date:'2026-09-04',load:105,reps:8,rir:2}
])[0];
assert.deepEqual(increasing.days.map(day=>day.estimatePR?.row.id||null),['inc-a',null,null,'inc-d']);
assert.ok(increasing.days.filter(day=>day.estimatePR).every((day,i,list)=>i===0||day.estimatePR.value>list[i-1].estimatePR.value));

assert.equal(recordSeries([{...base,reps:1,rir:undefined},{...base,id:'l',workout:'wl',side:'left',reps:1,rir:undefined}]).length,2);


const chestPress=strengthSeries([
  {...base,id:'warmup',load:235,reps:1,rir:undefined,kind:'warmup'},
  {...base,id:'working',load:245,reps:2,rir:0,kind:'working'}
])[0];
assert.equal(chestPress.actualPR.value,245);
assert.equal(chestPress.actualPR.row.id,'working');
assert.ok(Math.abs(chestPress.bestEstimate.value-245*(1+2/30))<1e-9);
const testedMax=strengthSeries([
  {...base,id:'max',load:200,reps:1,rir:0},
  {...base,id:'submax',load:210,reps:1,rir:1},
  {...base,id:'unknown',load:220,reps:1,rir:undefined},
  {...base,id:'warmup',load:230,reps:1,rir:undefined,kind:'warmup'},
  {...base,id:'drop',load:240,reps:1,rir:0,kind:'drop'}
])[0];
assert.equal(testedMax.actualPR.row.id,'drop');
assert.equal(testedMax.actualPR.value,240);
const demonstratedMax=strengthSeries([
  {...base,id:'multi',load:245,reps:2,rir:0},
  {...base,id:'failed',load:255,reps:0,rir:0},
  {...base,id:'single',load:235,reps:1,rir:undefined,kind:'warmup'}
])[0];
assert.equal(demonstratedMax.actualPR.value,245);

const workout=(date,kinds)=>({date,exercises:[{sets:kinds.map(kind=>({kind}))}]});
const weeks=weeklyActivity([workout('2026-09-06',['working','warmup']),workout('2026-09-10',['working'])],new Date(2026,8,10));
assert.equal(weeks.at(-1).sets,2);
assert.deepEqual(niceAxis(42),{top:50,ticks:[0,10,20,30,40,50]});
console.log('Simplified identity, side, unit conversion, and dashboard checks passed.');
