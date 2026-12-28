import assert from 'node:assert/strict'
import {deal,act,bot,settle,score,category,options} from './public/poker.mjs'
const cards=s=>s.split(' ')
assert.equal(category(cards('A0 K0 Q0 J0 T0 90 91')),9)
assert.equal(category(cards('A0 A1 A2 K0 K1 K2 30')),6)
assert(score(cards('A0 21 32 43 50'))<score(cards('60 21 32 43 50')))
const g={button:2,board:cards('20 31 72 83 J2'),players:['A0 A1','K0 K1','Q0 Q1'].map((h,i)=>({hole:cards(h),stack:0,total:[60,100,100][i]}))}
settle(g);assert.deepEqual(g.result,[180,80,0])
g.board=cards('A0 K0 Q0 J0 T0')
settle(g);assert.deepEqual(g.result,[60,100,100])
for(let n=2;n<=4;n++){
 let prev=null
 for(let k=0;k<500;k++){
  const game=deal(['A','B','C','D'].slice(0,n),prev)
  let steps=0
  while(!game.result){
   assert(++steps<200)
   const o=options(game)
   assert(o.call>=0)
   if(o.raise&&Math.random()<.08)act(game,'raise',o.max)
   else bot(game)
  }
  assert.equal(new Set([...game.deck,...game.board,...game.players.flatMap(p=>p.hole)]).size,52)
  assert.equal(game.players.reduce((sum,p)=>sum+p.stack,0),n*2500)
  prev=game.over?null:game
 }
}
console.log('Passed hand rankings, side pots, ties and 1500 hands')
const round=deal(['A','B','C'])
assert(act(round,'raise',60))
assert(act(round,'call'))
assert(act(round,'call'))
assert.equal(round.board.length,3)
assert.deepEqual(round.history.map(a=>[a.action,a.amount]),[['SB',10],['BB',20],['Raise',60],['Call',50],['Call',40]])
assert(act(round,'call'))
assert.equal(round.history.at(-1).action,'Check')
for(const n of [2,3,4]){
 const names=['A','B','C','D'].slice(0,n)
 let hand=deal(names)
 for(let i=0;i<n;i++){
  const roles=[hand.button,hand.sb,hand.bb]
  assert.deepEqual(roles,[(i+n-1)%n,n===2?(i+1)%2:i,n===2?i:(i+1)%n])
  assert.equal(hand.players[hand.sb].bet,10)
  assert.equal(hand.players[hand.bb].bet,20)
  while(!hand.result)act(hand,'call')
  assert.deepEqual([hand.button,hand.sb,hand.bb],roles)
  hand=deal(names,hand)
 }
}
const practice=deal(['A','B','C','D'],null,true)
assert.deepEqual([practice.button,practice.sb,practice.bb],[3,0,1])
practice.players[1].stack=0
const shortTable=deal(['A','B','C','D'],practice)
assert.deepEqual([shortTable.button,shortTable.sb,shortTable.bb],[0,2,3])
console.log('Blind rotation passed')
