export const DOODLINGS = [
{id:'sunny',name:'Sunny',color:'#f6c84f',accent:'#ff9b3d'},
{id:'blaze',name:'Blaze',color:'#ff5b45',accent:'#b92e32'},
{id:'aqua',name:'Aqua',color:'#39c8ff',accent:'#1979d5'},
{id:'mochi',name:'Mochi',color:'#ff8dc7',accent:'#c74791'},
{id:'leafy',name:'Leafy',color:'#7ddd65',accent:'#278d55'},
{id:'cosmo',name:'Cosmo',color:'#a77bff',accent:'#5933c4'},
{id:'puffy',name:'Puffy',color:'#f7f5ef',accent:'#9cb9d9'},
{id:'shadow',name:'Shadow',color:'#33344f',accent:'#a98aff'}];
export function getDoodling(id){return DOODLINGS.find((item)=>item.id===id)||DOODLINGS[0];}
export default function CharacterAvatar({characterId='sunny',size=40,className=''}) {
 const c=getDoodling(characterId), dark=c.id==='shadow';
 return <svg className={className} width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={c.name}>
 <ellipse cx="32" cy="57" rx="17" ry="3.5" fill="#020617" opacity=".24"/>
 {c.id==='leafy'&&<path d="M25 14C12 7 14 1 27 5C32 7 32 12 32 17Z" fill="#47bd62" stroke="#17683f" strokeWidth="1.5"/>}
 {c.id==='mochi'&&<path d="M18 19C8 5 21 2 28 15M37 15C44 2 57 7 47 20" fill="none" stroke={c.accent} strokeWidth="4" strokeLinecap="round"/>}
 {c.id==='aqua'&&<g fill="none" stroke="#d7f5ff" strokeWidth="2.5"><circle cx="22" cy="20" r="8"/><circle cx="42" cy="20" r="8"/><path d="M30 20h4"/></g>}
 {c.id==='cosmo'&&<path d="M45 12l2.4 5.1 5.6.8-4 3.9.9 5.5-4.9-2.6-5 2.6 1-5.5-4-3.9 5.5-.8Z" fill="#ffe08a"/>}
 {c.id==='shadow'&&<path d="M19 13L23 3 31 13 40 3 44 15" fill="none" stroke="#8b82c9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>}
 {c.id==='blaze'&&<path d="M21 17L18 5 30 13 37 3 44 17" fill={c.accent} stroke="#8f2630" strokeWidth="1.5" strokeLinejoin="round"/>}
 {c.id==='sunny'&&<path d="M25 17L33 2 40 17Z" fill="#ffdc85" stroke="#b66b34" strokeWidth="1.5"/>}
 {c.id==='puffy'&&<path d="M22 14C12 5 20 1 29 12M39 12C48 2 56 7 44 16" fill="#fff" stroke="#c8d7e8" strokeWidth="1.5"/>}
 <path d="M17 39C11 38 8 43 12 48L20 47M47 39C54 38 57 43 52 48L44 47" fill={c.color} stroke={c.accent} strokeWidth="2" strokeLinecap="round"/>
 <path d="M16 31C16 20 23 14 32 14C42 14 49 21 49 32V42C49 49 42 53 32 53C22 53 15 49 15 42Z" fill={c.color} stroke={c.accent} strokeWidth="2"/>
 <ellipse cx="25" cy="33" rx="3" ry="4" fill={dark?'#f5eaff':'#17243b'}/><ellipse cx="39" cy="33" rx="3" ry="4" fill={dark?'#f5eaff':'#17243b'}/>
 <circle cx="26" cy="32" r="1" fill="#fff"/><circle cx="40" cy="32" r="1" fill="#fff"/>
 <ellipse cx="20" cy="39" rx="3.5" ry="2" fill={dark?'#a78bfa':'#ff9da8'} opacity=".8"/><ellipse cx="44" cy="39" rx="3.5" ry="2" fill={dark?'#a78bfa':'#ff9da8'} opacity=".8"/>
 <path d="M26 40Q32 47 38 40" fill="none" stroke={dark?'#f5eaff':'#17243b'} strokeWidth="2.5" strokeLinecap="round"/>
 <path d="M24 51L21 57M40 51L43 57" stroke={c.accent} strokeWidth="4" strokeLinecap="round"/>
 {c.id==='sunny'&&<path d="M49 24l4-3m-3 10 5 0M11 25l-4-3" stroke="#ffd56d" strokeWidth="2" strokeLinecap="round"/>}
 </svg>;
}
export function CharacterPicker({value,onChange}) {
 return <div className="dr-character-picker" role="group" aria-label="Choose your Doodling">
 <div className="dr-character-picker-head"><span>CHOOSE YOUR DOODLING</span><strong>{getDoodling(value).name}</strong></div>
 <div className="dr-character-options">{DOODLINGS.map(c=><button type="button" key={c.id} className={'dr-character-option '+(value===c.id?'is-selected':'')} onClick={()=>onChange(c.id)} aria-label={'Choose '+c.name} aria-pressed={value===c.id}><CharacterAvatar characterId={c.id} size={39}/><span>{c.name}</span></button>)}</div>
 </div>;
}
