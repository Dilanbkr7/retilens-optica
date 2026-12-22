/* Ícono de WhatsApp (globo con teléfono) para los botones que abren el chat. */
export default function WaIcon({size=18}:{size?:number}){
 return <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{flex:'none'}}>
  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.2 15.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8Z"/>
  {/* Teléfono algo más chico y centrado en el globo. */}
  <path transform="translate(12 12) scale(.72) translate(-12.88 -12.75)" d="M8.6 7.3c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.2 5 4.4 2.5 1 3 .8 3.5.7.6 0 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4l-.5-.3-1.8-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.6.1-.3-.1-1.1-.4-2.2-1.3-.8-.7-1.3-1.6-1.5-1.9-.1-.3 0-.4.1-.5l.4-.5.3-.5c.1-.2 0-.3 0-.5l-.8-2c-.2-.5-.4-.4-.6-.4h-.5Z"/>
 </svg>
}
