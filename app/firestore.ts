'use client'
// Inicialización opcional. La portada funciona sin credenciales ni lecturas.
export async function getRetilensDb(){
 const config = {
  projectId:process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId:process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  apiKey:process.env.NEXT_PUBLIC_FIREBASE_API_KEY
 }
 if(!config.projectId || !config.appId || !config.apiKey) throw new Error('Falta la configuración web de Firebase')
 const {initializeApp,getApps}=await import('firebase/app')
 const {getFirestore}=await import('firebase/firestore')
 const app=getApps().find(a=>a.name==='retilens')??initializeApp(config,'retilens')
 return getFirestore(app)
}
