// Skin, hair and cloth share a draw call. Use bind-space coordinates so fine detail
// remains attached to the skin when a head turns or the ponytail swings.
function studentSurface(material,room=0){
 material.customProgramCacheKey=()=>'student-finish-'+room;
 material.onBeforeCompile=shader=>{
   shader.vertexShader='attribute vec4 studentDetail; varying vec4 vStudent;\n'+shader.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\nvStudent=studentDetail;');
   shader.fragmentShader='varying vec4 vStudent;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 hp=vStudent.xyz;
      float skinWeightMask=1.-smoothstep(.01,.22,abs(vStudent.w-1.));
      float hairWeight=smoothstep(1.7,1.99,vStudent.w);
      vec3 sub=hp*vec3(301.,240.,315.);
      float grain=fract(sin(dot(floor(sub),vec3(17.93,39.17,55.73)))*3154.36)-.5;
      float resolvable=1.-smoothstep(.55,3.8,length(fwidth(sub)));
      vec2 cheek=(vec2(abs(hp.x),hp.y)-vec2(.049,.077))/vec2(.026,.017);
      float flushFace=exp(-dot(cheek,cheek))*smoothstep(.045,.079,hp.z);
      float beardShade=1.-smoothstep(-.012,.044,hp.y);
      diffuseColor.rgb*=1.+skinWeightMask*(vec3(.036,-.131,-.10)*flushFace+vec3(.017,-.021,-.023)*beardShade+.067*grain*resolvable);
      // Combed locks bend around the crown and break into strands at the tips.
      float lock=atan(hp.x,hp.z+.00001)+.4*hp.y+.096*sin(16.*hp.y+hp.x*12.);
      float fineLock=sin(lock*121.+1.39*sin(47.*lock))* (1.-smoothstep(.45,3.4,121.*fwidth(lock)));
      float bundle=sin(lock*33.+.51*sin(lock*11.));
      float shine=.5+.5*sin(hp.y*45.+hp.x*7.+.25*bundle);
      diffuseColor.rgb*=1.+hairWeight*(.22*bundle+.18*fineLock+.18*shine-.14);
    `)
    .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=mix(roughnessFactor,.69,skinWeightMask);
      roughnessFactor=mix(roughnessFactor,.62-.18*shine+.06*bundle,hairWeight);
    `)
    .replace('#include <opaque_fragment>',`
      ${room?'outgoingLight=outgoingLight*.68+diffuseColor.rgb*('+room.toFixed(2)+'+.44*max(0.,dot(normal,normalize(viewMatrix[1].xyz))))*vec3(1.,.94,.82);':''}
      float grazing=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
      float lit=clamp(1.75*dot(outgoingLight,vec3(.25,.62,.13)),.0,1.);
      outgoingLight+=skinWeightMask*(vec3(.059,.021,.013)*grazing+diffuseColor.rgb*vec3(.052,.035,.031))*(.34+.66*lit);
      outgoingLight+=hairWeight*vec3(.034,.027,.023)*(.25+.75*shine)*(.18+grazing)*(.68+.28*bundle+.2*fineLock);
      #include <opaque_fragment>
    `);
 };
 return material;
}
