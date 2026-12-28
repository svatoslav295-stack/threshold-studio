#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),C=require('./src/core.js');
function usage(){console.log('Threshold Studio CLI\n  node cli.js generate [--seed NAME] [--width 21] [--height 15] [--cells 3] [--entities 1] [--theme industrial] [--out level.json]\n  node cli.js validate level.json\n  node cli.js export level.json [--out game.html]\n  node cli.js csv level.json [--out walls.csv]')}
function main(){let [cmd,...args]=process.argv.slice(2);if(!cmd||cmd==='--help'){usage();return}let options={},files=[];for(let i=0;i<args.length;i++){if(args[i].startsWith('--')){if(i+1===args.length)throw Error('Missing value for '+args[i]);options[args[i].slice(2)]=args[++i]}else files.push(args[i])}
function write(name,data){let dest=options.out||name;fs.writeFileSync(dest,data,{flag:'wx'});console.log('Wrote '+dest)}
if(cmd==='generate'){const l=C.generate(options),r=C.validate(l);if(!r.valid)throw Error(r.errors.join(' '));write('level.json',JSON.stringify(l,null,2));return}
if(!files[0])throw Error('A level JSON path is required.');
const l=C.parse(fs.readFileSync(files[0],'utf8')),r=C.validate(l);if(cmd==='validate'){console.log(JSON.stringify({valid:r.valid,reachable:r.reachable,cells:r.cells,entities:r.entities,suggestedSteps:r.steps},null,2))}
else if(cmd==='csv')write('walls.csv',C.csv(l));else if(cmd==='export'){let template=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),json=JSON.stringify(l).replace(/</g,'\\u003c');write('game.html',template.replace(/(<script id="initial-level" type="application\/json">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+json+b))}else throw Error('Unknown command: '+cmd)}
try{main()}catch(e){console.error(e.message);process.exitCode=1}
