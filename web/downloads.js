"use strict";
(() => {
  const status = document.getElementById('download-status');
  const message = status.querySelector('span');
  const cancel = document.getElementById('cancel-download');
  let controller = null;
  const language = () => document.documentElement.lang.startsWith('zh');
  const say = (en, zh) => { status.hidden=false; message.textContent=language()?zh:en; };
  const hash = async buffer => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)), n=>n.toString(16).padStart(2,'0')).join('');
  cancel.addEventListener('click',()=>controller?.abort());
  for(const link of document.querySelectorAll('[data-external-download]')) link.addEventListener('click',()=>{const target=new URL(link.href);target.searchParams.set('lang',language()?'zh':'en');link.href=target.href;});
  for(const link of document.querySelectorAll('[data-download-manifest]')) {
    link.addEventListener('click',async event=>{
      event.preventDefault();
      if(controller){say('A download is already in progress. Finish or cancel it first.','已有文件正在下载，请完成或取消后继续。');return;}
      controller=new AbortController(); const signal=controller.signal;
      link.setAttribute('aria-busy','true'); cancel.hidden=false;
      try {
        say('Preparing download…','正在准备下载…');
        const manifestURL = new URL(link.dataset.downloadManifest,location.href);
        const response = await fetch(manifestURL,{signal});
        if(!response.ok) throw new Error('Manifest '+response.status);
        const manifest = await response.json();
        const buffers=[]; let received=0;
        for (const part of manifest.parts) {
          let buffer;
          for(let attempt=0;attempt<3;attempt++){
            try{
              const result=await fetch(new URL(part.path,manifestURL),{signal});
              if(!result.ok)throw new Error('HTTP '+result.status);
              buffer=await result.arrayBuffer();
              if(buffer.byteLength!==part.size || await hash(buffer)!==part.sha256)throw new Error('File integrity');
              break;
            }catch(error){if(signal.aborted || attempt===2)throw error;}
          }
          buffers.push(buffer);received+=buffer.byteLength;
          const percent=Math.round(received/manifest.size*100);
          say('Downloading '+percent+'% · '+(received/1e6).toFixed(1)+' / '+(manifest.size/1e6).toFixed(1)+' MB','下载中 '+percent+'% · '+(received/1e6).toFixed(1)+' / '+(manifest.size/1e6).toFixed(1)+' MB');
        }
        if(received!==manifest.size)throw new Error('File size');
        if(signal.aborted)throw new DOMException('Aborted','AbortError');
        const blob=new Blob(buffers,{type:manifest.mime});
        const url=URL.createObjectURL(blob);const save=document.createElement('a');
        save.href=url;save.download=manifest.filename;document.body.append(save);save.click();save.remove();
        setTimeout(()=>URL.revokeObjectURL(url),120000);
        say('Ready · '+manifest.filename+' · Save the file in your browser.','文件已就绪 · '+manifest.filename+' · 请在浏览器中保存。');
      }catch(error){
        say(signal.aborted?'Download cancelled. You can try again.':'Download failed. Please try again on a stable connection.',signal.aborted?'已取消，可重新下载。':'下载未完成，请在网络稳定时重试。');
      }finally{controller=null;link.removeAttribute('aria-busy');cancel.hidden=true;}
    });
  }
})();
