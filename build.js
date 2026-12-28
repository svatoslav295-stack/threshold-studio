'use strict';
const fs=require('node:fs'),path=require('node:path'),r=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8');
let html=r('template.html');
for(const [token,name]of [['CSS','style.css'],['CORE','core.js'],['RENDERER','renderer.js'],['APP','app.js']])html=html.replace('/*__'+token+'__*/',()=>r(name));
html=html.replace('<!doctype html>','<!doctype html>\n<!--\n'+fs.readFileSync(path.join(__dirname,'LICENSE'),'utf8')+'-->');
fs.writeFileSync(path.join(__dirname,'index.html'),html);console.log('Built self-contained index.html');
