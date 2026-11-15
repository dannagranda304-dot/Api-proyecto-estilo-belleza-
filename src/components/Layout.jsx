import React from 'react';
export const sections=['Inicio','Clientes','Empleados','Servicios','Citas','Productos','Ventas y pagos','Reportes'];
const icons=['⌂','♧','♙','✂','▦','◈','▤','▥'];
export function Header({onLogout,displayName="Administración"}){return <header className="top"><div className="top-title"><span className="eyebrow">ESPACIO DE ADMINISTRACIÓN</span><h1>Tu salón, en armonía <span className="top-sparkle">✦</span></h1></div><div className="topright"><div className="avatar">{displayName.charAt(0).toUpperCase()}</div><div className="user-meta"><strong>{displayName}</strong><small>Cuenta administrativa</small></div><button className="ghost logout" onClick={onLogout}>Salir ↗</button></div></header>}
export function Sidebar({active,onNavigate}){return <aside className="sidebar"><div className="brand"><img src="/logo-original.png" alt="Logotipo original de Estilo y Belleza"/><div><strong>Estilo <em>&</em> Belleza</strong><small>GESTIÓN DE SALÓN</small></div></div><div className="sidecaption">EXPLORA TU ESPACIO</div><nav aria-label="Navegación principal">{sections.map((s,i)=><button key={s} className={active===s?'active':''} onClick={()=>onNavigate(s)}><span className="navicon">{icons[i]}</span><span>{s}</span>{active===s&&<span className="navarrow">›</span>}</button>)}</nav><div className="sidefoot"><div className="sidefoot-icon">✧</div><strong>Todo en un mismo lugar</strong><span>Organiza cada detalle de tu salón con cariño.</span><small>Proyecto formativo · SENA</small></div></aside>}
// Registro local para esta etapa de frontend; no reemplaza una autenticación de servidor.
const USERS_KEY='eyb_usuarios';
const getUsers=()=>{try{const users=JSON.parse(localStorage.getItem(USERS_KEY)||'[]');return Array.isArray(users)?users:[]}catch{return []}};
const normalize=value=>value.trim().toLowerCase();
async function passwordDigest(password){const bytes=new TextEncoder().encode(password);const hash=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')}
export function Login({onLogin}){
 const [mode,setMode]=React.useState('login');const [user,setUser]=React.useState('');const [pass,setPass]=React.useState('');const [name,setName]=React.useState('');const [confirm,setConfirm]=React.useState('');const [error,setError]=React.useState('');const [success,setSuccess]=React.useState('');const [busy,setBusy]=React.useState(false);
 const switchMode=next=>{setMode(next);setError('');setSuccess('');setPass('');setConfirm('')};
 const submit=async e=>{e.preventDefault();setError('');setSuccess('');setBusy(true);try{
  if(mode==='register'){
   if(name.trim().length<3){setError('Escribe tu nombre completo.');return}
   if(pass.length<8){setError('La contraseña debe tener al menos 8 caracteres.');return}
   if(pass!==confirm){setError('Las contraseñas no coinciden.');return}
   const email=normalize(user);const users=getUsers();
   if(users.some(u=>u.email===email)){setError('Este correo ya tiene una cuenta registrada.');return}
   users.push({name:name.trim(),email,passwordHash:await passwordDigest(pass)});
   localStorage.setItem(USERS_KEY,JSON.stringify(users));setMode('login');setPass('');setConfirm('');setSuccess('Cuenta creada correctamente. Ya puedes iniciar sesión.');return;
  }
  const email=normalize(user);
  if(user.trim()==='admin'&&pass==='Admin2026*'){onLogin('Administración');return}
  const found=getUsers().find(u=>u.email===email);
  if(found&&found.passwordHash===await passwordDigest(pass)){onLogin(found.name);return}
  setError('Usuario o contraseña incorrectos.');
 }catch{setError('No se pudo completar la operación en este navegador.')}finally{setBusy(false)}};
 return <div className="loginbg"><div className="login-aside"><div className="login-deco">✳</div><img src="/logo-original.png" alt="Logotipo de Estilo y Belleza"/><span className="eyebrow">BIENVENIDA A TU ESPACIO</span><h2>La belleza está<br/>en los <em>detalles.</em></h2><p>Clientes, citas y servicios organizados para que tu salón brille cada día.</p><div className="login-aside-foot">ESTILO & BELLEZA · SISTEMA DE GESTIÓN</div></div><form className="login" onSubmit={submit}><div className="login-mini-brand">✦ Estilo & Belleza</div><span className="eyebrow">{mode==='register'?'REGISTRO DE USUARIOS':'PANEL ADMINISTRATIVO'}</span><h1>{mode==='register'?'Crea tu cuenta':'¡Qué gusto'}{mode==='register'?null:<><br/>tenerte aquí!</>}</h1><p>{mode==='register'?'Completa tus datos para acceder a la gestión del salón.':'Ingresa tus datos para continuar con la gestión del salón.'}</p>
 <div className="login-switch" role="group" aria-label="Opciones de acceso">
  <button type="button" className="login-switch-button" aria-pressed={mode==='login'} disabled={busy} onClick={()=>switchMode('login')}>Iniciar sesión</button>
  <button type="button" className="login-switch-button" aria-pressed={mode==='register'} disabled={busy} onClick={()=>switchMode('register')}>Registrarse</button>
 </div>
 {mode==='register'&&<label>Nombre completo<input value={name} onChange={e=>setName(e.target.value)} placeholder="Escribe tu nombre" autoComplete="name" required/></label>}
 <label>{mode==='register'?'Correo electrónico':'Usuario o correo electrónico'}<input value={user} onChange={e=>setUser(e.target.value)} type={mode==='register'?'email':'text'} placeholder={mode==='register'?'ejemplo@correo.com':'Escribe tu usuario o correo'} autoComplete={mode==='register'?'email':'username'} required/></label>
 <label>Contraseña<input value={pass} onChange={e=>setPass(e.target.value)} type="password" placeholder="Escribe tu contraseña" autoComplete={mode==='register'?'new-password':'current-password'} required minLength={mode==='register'?8:undefined}/></label>
 {mode==='register'&&<label>Confirmar contraseña<input value={confirm} onChange={e=>setConfirm(e.target.value)} type="password" placeholder="Repite tu contraseña" autoComplete="new-password" required/></label>}
 {error&&<div className="error" role="alert">{error}</div>}{success&&<div className="login-success" role="status">{success}</div>}
 <button className="primary full" disabled={busy}>{busy?'Procesando...':mode==='register'?'Crear cuenta':'Ingresar al sistema'} <span>→</span></button>
 </form></div>
}
