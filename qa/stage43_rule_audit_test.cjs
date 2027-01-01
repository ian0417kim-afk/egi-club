'use strict';
const assert=require('node:assert/strict'),{audit}=require('../tools/stage43-rule-audit.cjs');
const rules=require('./deletion_lock_rules.cjs');
const clone=()=>structuredClone(rules);
const lock="auth != null && !root.child('accountDeletion43').child(auth.uid).exists() && !root.child('accountDeletionLock43').child(auth.uid).exists()";
function removeGuards(n){for(const [k,v] of Object.entries(n)){if(k==='.write'&&typeof v==='string'&&v.endsWith(' && ('+lock+')'))n[k]=v.slice(0,-(' && ('+lock+')').length);else if(k==='.write'&&typeof v==='string'&&v.startsWith(lock+' && '))n[k]='auth != null && '+v.slice((lock+' && ').length);else if(k==='.write'&&v===lock)n[k]='auth != null';else if(v&&typeof v==='object')removeGuards(v)}}
const fresh=clone();removeGuards(fresh.rules);delete fresh.rules.accountDeletion43;delete fresh.rules.accountDeletionLock43;
const before=JSON.stringify(fresh),res=audit(fresh);assert.equal(JSON.stringify(fresh),before);assert.equal(res.changes.filter(x=>x.kind==='existing grant narrowed').length,9);
assert(res.output.rules.accountDeletion43&&res.output.rules.accountDeletionLock43);
assert.equal(res.output.rules.beta5.bottles['$uid'].text['.validate'],fresh.rules.beta5.bottles['$uid'].text['.validate']);
assert.equal(audit(res.output).changes.length,0);
for(const mutate of [
 r=>{r.rules['.write']='auth != null'},
 r=>{r.rules.beta5['.write']='auth != null'},
 r=>{r.rules.beta5.extra={'.write':'auth != null'}},
 r=>{delete r.rules.beta58},
 r=>{r.rules.unreviewed={'.write':'auth != null'}},
 r=>{r.rules.accountDeletion43={'.write':true}}
]){const r=structuredClone(fresh);mutate(r);assert.throws(()=>audit(r))}
console.log('PASS strict offline rule audit narrows nine known grants, preserves legacy validation, rejects parent grants/missing/unreviewed paths, idempotent');
