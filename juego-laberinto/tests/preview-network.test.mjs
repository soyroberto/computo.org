import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createPreviewServer } from '../preview-server.mjs';

async function listen(server) {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  return `http://127.0.0.1:${server.address().port}`;
}
async function close(server) { await new Promise(resolve => server.close(resolve)); }

test('El proxy reenvía sólo la red del juego, conserva método y origen, y no captura APIs del portal', async () => {
  const calls=[];
  const backend=createServer(async (request,response) => {
    let text=''; for await(const chunk of request)text+=chunk;
    calls.push({url:request.url,method:request.method,origin:request.headers.origin,text});
    response.writeHead(201,{'Content-Type':'application/json'}); response.end(JSON.stringify({roomId:'prueba-local'}));
  });
  const backendUrl=await listen(backend);
  const preview=createPreviewServer({backendUrl});
  const origin=await listen(preview);
  try{
    const result=await fetch(origin+'/prototipos/laberinto/api/rooms',{method:'POST',headers:{Origin:'http://cliente.local','Content-Type':'application/json'},body:'{"version":"prueba"}'});
    assert.equal(result.status,201);assert.equal((await result.json()).roomId,'prueba-local');
    assert.deepEqual(calls,[{url:'/api/rooms',method:'POST',origin:'http://cliente.local',text:'{"version":"prueba"}'}]);
    assert.equal((await fetch(origin+'/api/rooms')).status,404);
    assert.equal(calls.length,1);
  }finally{await close(preview);await close(backend);}
});

test('Sin backend el fallo de salas es explícito y el individual continúa accesible',async()=>{
  const preview=createPreviewServer();const origin=await listen(preview);
  try{
    assert.equal((await fetch(origin+'/prototipos/laberinto/api/rooms',{method:'POST',body:'{}'})).status,503);
    assert.equal((await fetch(origin+'/prototipos/laberinto/')).status,200);
  }finally{await close(preview);}
});

test('El proxy no acepta servidores externos o credenciales de acceso',()=>{
  assert.throws(()=>createPreviewServer({backendUrl:'https://ejemplo.com'}));
  assert.throws(()=>createPreviewServer({backendUrl:'http://persona:secreto@localhost:8787'}));
});
