import fs from 'fs';
import {MeshoptDecoder as D} from './three/examples/jsm/libs/meshopt_decoder.module.js';
await D.ready;
const f=fs.readFileSync('pk/open-anatomy-3d-0.1.0/package/models/anatomy-male.glb');
const n=f.readUInt32LE(12),j=JSON.parse(f.subarray(20,20+n)),bin=f.subarray(28+n);
const bv={};const view=i=>{if(bv[i])return bv[i];const b=j.bufferViews[i],e=b.extensions?.EXT_meshopt_compression;let r;if(e){r=new Uint8Array(e.count*e.byteStride);D.decodeGltfBuffer(r,e.count,e.byteStride,bin.subarray(e.byteOffset||0,(e.byteOffset||0)+e.byteLength),e.mode,e.filter)}else r=bin.subarray(b.byteOffset||0,(b.byteOffset||0)+b.byteLength);return bv[i]={d:new DataView(r.buffer,r.byteOffset,r.byteLength),s:e?e.byteStride:b.byteStride}};
const SZ={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
const acc=i=>{const a=j.accessors[i],{d,s}=view(a.bufferView),c=N[a.type],z=SZ[a.componentType],st=s||c*z,o=[];for(let k=0;k<a.count;k++)for(let q=0;q<c;q++){const p=(a.byteOffset||0)+k*st+q*z;let v={5120:()=>d.getInt8(p),5121:()=>d.getUint8(p),5122:()=>d.getInt16(p,true),5123:()=>d.getUint16(p,true),5125:()=>d.getUint32(p,true),5126:()=>d.getFloat32(p,true)}[a.componentType]();if(a.normalized)v/={5122:32767,5123:65535,5120:127,5121:255}[a.componentType];o.push(v)}return o};
fs.mkdirSync('obj',{recursive:true});
for(const nd of j.nodes){if(!['heart','coronary_arteries','aorta','pulmonary_vessels','vena_cava_inferior','vena_cava_superior'].includes(nd.name))continue;
 const s=nd.scale||[1,1,1],t=nd.translation||[0,0,0];let out='',off=1,mn=[9,9,9],mx=[-9,-9,-9];
 j.meshes[nd.mesh].primitives.forEach((p,pi)=>{const P=acc(p.attributes.POSITION),I=acc(p.indices);out+=`g p${pi}\n`;for(let i=0;i<P.length;i+=3){const v=[0,1,2].map(k=>P[i+k]*s[k]+t[k]);v.forEach((x,k)=>{mn[k]=Math.min(mn[k],x);mx[k]=Math.max(mx[k],x)});out+=`v ${v.map(x=>x.toFixed(6)).join(' ')}\n`}for(let i=0;i<I.length;i+=3)out+=`f ${I[i]+off} ${I[i+1]+off} ${I[i+2]+off}\n`;off+=P.length/3});
 fs.writeFileSync(`obj/${nd.name}.obj`,out);console.log(nd.name,nd.rotation||'',mn.map(x=>x.toFixed(3)),mx.map(x=>x.toFixed(3)))}
