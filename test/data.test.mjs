import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { equal, ok } from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { matches, distanceKm } from '../geo.mjs';
const raw=readFileSync(new URL('../data/source.csv',import.meta.url));
const data=JSON.parse(readFileSync(new URL('../data/facilities.json',import.meta.url)));
const {facilities}=data;
test('all source facilities are represented with distinct coordinates and IDs',()=>{
 equal(data.sourceSha256,createHash('sha256').update(raw).digest('hex'));
 equal(facilities.length,raw.toString('utf8').trim().split(/\r?\n/).length-1);
 equal(new Set(facilities.map(r=>r.id)).size,facilities.length);
 for(const r of facilities){ok(r.name&&r.address&&r.lat>37.6&&r.lat<38.3&&r.lon>138.9&&r.lon<140);}
});
test('Japanese name, compound search and width normalization',()=>{
 equal(facilities.filter(r=>matches(r,'イクネス　諏訪町')).length,1);
 equal(facilities.filter(r=>matches(r,'Ｓｈｉｂａｔａ')).length,facilities.filter(r=>r.ssid.includes('Shibata')).length);
 equal(facilities.filter(r=>matches(r,'該当なしの文字列')).length,0);
});
test('nearest sort uses great-circle distance',()=>{
 const here=facilities[2];
 const sorted=[...facilities].sort((a,b)=>distanceKm(here,a)-distanceKm(here,b));
 equal(sorted[0].id,here.id);
 equal(distanceKm(here,here),0);
 ok(distanceKm(here,sorted.at(-1))>5);
});
test('prefecture dataset covers all 30 municipalities with Shibata replaced by the newer data',()=>{
 const niigata=JSON.parse(readFileSync(new URL('../data/niigata.json',import.meta.url)));
 equal(niigata.municipalities.length,30);
 equal(new Set(niigata.facilities.map(r=>r.city)).size,30);
 equal(new Set(niigata.facilities.map(r=>r.id)).size,niigata.facilities.length);
 equal(niigata.facilities.filter(r=>r.city==='新発田市').length,facilities.length);
 ok(niigata.facilities.filter(r=>r.city==='新発田市').every(r=>r.source==='shibata'));
 ok(niigata.facilities.some(r=>r.lat===null&&r.lon===null));
 ok(niigata.facilities.every(r=>r.name&&(r.lat===null&&r.lon===null||r.lat>36.6&&r.lat<38.7&&r.lon>137.6&&r.lon<140.1)));
});
