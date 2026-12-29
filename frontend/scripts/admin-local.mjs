// Crea un admin de prueba en los EMULADORES (no toca el proyecto real).
const email = 'admin@prueba.test';
const password = 'prueba-local';
const alta = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password, returnSecureToken: true }),
}).then((r) => r.json());
if (!alta.localId) throw new Error(JSON.stringify(alta));
const campos = { nombre: 'Admin', apellido: '', email, rol: 'ADMIN' };
const fields = Object.fromEntries(Object.entries(campos).map(([k, v]) => [k, { stringValue: v }]));
fields.aprobado = { booleanValue: true };
const r = await fetch(`http://127.0.0.1:8080/v1/projects/demo-nanos/databases/(default)/documents/usuarios/${alta.localId}`, {
  method: 'PATCH', headers: { Authorization: 'Bearer owner' }, body: JSON.stringify({ fields }),
});
console.log(r.ok ? `Admin local: ${email} / ${password}` : await r.text());
