// a phone in Chrome: 390x844, touch. Needs Google Chrome; CHROME=<path of the program> picks another one.
import {chromium} from 'playwright-core';import path from 'path';import {pathToFileURL} from 'url'
export const browser=(args=process.platform==='darwin'?['--use-angle=metal','--enable-gpu']:['--enable-gpu'])=>chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'}),headless:true,args})
export async function open({page}){const b=await browser();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await c.newPage();const log=[]
 p.on('pageerror',e=>log.push('ERR '+e.message));p.on('console',m=>['error','warning'].includes(m.type())&&log.push(m.type()+' '+m.text()))
 await p.goto(pathToFileURL(path.resolve(page)).href);await p.waitForFunction('window.ready||window.failed',null,{timeout:20000});return{b,c,p,log}}
