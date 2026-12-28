import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'

const server=await createServer({server:{host:'127.0.0.1',port:4191},appType:'custom'})
server.middlewares.use('/studio',async(req,res)=>{
 const page=await server.transformIndexHtml('/studio','<div></div><script type="module" src="/tools/ThumbnailStudio.tsx"></script>')
 res.setHeader('Content-Type','text/html')
 res.end(page)
})
await server.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({reducedMotion:'reduce'})
 page.on('pageerror',error=>console.error(error.message))
 await mkdir('public/ingredients',{recursive:true})
 const ids=process.argv.length>2?process.argv.slice(2).map(Number):[0,1,2,3,4,5,49,50,51,6,7,8,25,26,27,28,29,19,20,21,30,31,32]
 for(const id of ids){
  await page.goto(server.resolvedUrls.local[0]+'studio?id='+id)
  await page.waitForSelector('canvas')
  await page.waitForFunction(()=>document.querySelector('canvas').toDataURL().length>4000)
  const image=await page.evaluate(()=>document.querySelector('canvas').toDataURL('image/webp',.92))
  await writeFile('public/ingredients/'+id+'.webp',Buffer.from(image.split(',')[1],'base64'))
  console.log(id)
 }
}finally{
 await browser.close()
 await server.close()
}
