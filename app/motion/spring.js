import {tick} from './pool.js';import {isReduced} from './reduced.js';import {spring as cfg} from './tokens.js';
/** SpringEngine: retargeting keeps position and velocity, so an interrupted move bends instead of restarting. */
export class Spring{
 constructor(value=0,on=()=>{},opts={}){this.value=this.target=value;this.velocity=0;this.on=on;this.opts=opts;this.stopTick=null;this.done=null}
 to(target,{velocity,done}={}){this.target=target;if(velocity!==undefined)this.velocity=velocity;this.done=done||null;
  if(isReduced()){this.jump(target);this.done?.();return this}
  this.stopTick??=tick(dt=>this.step(dt));return this}
 step(dt){const {stiffness:k,damping:c,mass:m}={...cfg(),...this.opts};for(let i=0,h=dt/4;i<4;i++){this.velocity+=(-k*(this.value-this.target)-c*this.velocity)/m*h;this.value+=this.velocity*h}
  const e=this.opts.precision??.01;if(Math.abs(this.velocity)<e*10&&Math.abs(this.value-this.target)<e){this.value=this.target;this.velocity=0;this.stopTick=null;this.on(this.value,0);const d=this.done;this.done=null;d?.();return false}
  this.on(this.value,this.velocity)}
 jump(v){this.stop();this.value=this.target=v;this.on(v,0)}
 stop(){this.stopTick?.();this.stopTick=null;this.velocity=0}
}
