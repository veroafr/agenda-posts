import { createClient } from 'npm:@supabase/supabase-js@2';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS'};
const fail=(message:string,status:number)=>new Response(JSON.stringify({error:message}),{status,headers:{...cors,'Content-Type':'application/json'}});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers:cors}); if(req.method!=='POST')return fail('Método inválido',405);
 try{
 const token=req.headers.get('Authorization'); if(!token)return fail('No autorizado',401);
 const sb=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:token}}});
 const {data:{user},error}=await sb.auth.getUser();if(error||!user)return fail('No autorizado',401);
 const {tipo,red,fecha,contexto,imagen,anterior}=await req.json();
 if(!['video','banner','foto'].includes(tipo)||!['Instagram','Facebook','TikTok','LinkedIn','X','YouTube','Otra'].includes(red))return fail('Datos inválidos',400);
 if(imagen && (typeof imagen!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(imagen)||imagen.length>3000000))return fail('Imagen inválida o demasiado grande',400);
 const {data:m,error:me}=await sb.from('marca').select('*').eq('user_id',user.id).maybeSingle();if(me)return fail('No se pudo leer la marca',500);
 const prompt=`Eres social media manager profesional. Escribe la descripción de un post para ${red}. Formato: ${tipo}. Fecha: ${fecha}. Marca: ${m?.nombre||''}, ${m?.que_hace||''}. Tono: ${m?.tono||''}. Público: ${m?.publico||''}. Idioma: ${m?.idioma||'Español'}. Qué se quiere comunicar: ${String(contexto||'').slice(0,4000)}. Hashtags fijos (inclúyelos al final): ${m?.hashtags_fijos||''}. ${imagen?'Te adjunto la imagen de la pieza (si es un video, es un fotograma); usa lo que se ve y el texto que aparezca.':'No hay imagen adjunta; usa solo el contexto.'} Reglas: primera línea con gancho, estilo y largo propios de ${red}, emojis con moderación, una llamada a la acción clara, entre 3 y 8 hashtags relevantes además de los fijos, y no inventes precios, fechas ni datos. Responde SOLO con el texto final, listo para pegar. ${anterior?'Escribe una versión diferente de esta: '+String(anterior).slice(0,4000):''}`;
 const key=Deno.env.get('ANTHROPIC_API_KEY');if(!key)return fail('Falta configurar la clave de IA',503);
 const content:any[]=[{type:'text',text:prompt}];if(imagen)content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:imagen.split(',')[1]}});
 const response=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':key,'anthropic-version':'2023-06-01','Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-5-5',max_tokens:1500,stream:true,messages:[{role:'user',content}]}),signal:req.signal});
 if(!response.ok)return fail('Claude devolvió un error ('+response.status+')',502);
 return new Response(response.body,{headers:{...cors,'Content-Type':'text/event-stream','Cache-Control':'no-cache'}});
 }catch{return fail('No se pudo generar la descripción',500)}
});
