# Corregir 404 En springtelecom.mx/sentinel

## Síntoma

Al entrar a `https://springtelecom.mx/sentinel/login` el servidor responde **404**, aunque la carpeta `/var/www/html/sentinel` existe.

- App: Angular (SPA).
- Compilado con: `ng build --configuration production --base-href /sentinel/ --deploy-url /sentinel/`
- Ese comando es el mismo que se usa en las demás apps y funciona; el problema está en el servidor.

Una SPA no tiene un archivo físico por ruta (`/sentinel/login` no existe en disco). nginx debe devolver el `index.html` para cualquier ruta bajo `/sentinel/` y Angular se encarga del resto.

---

## 1. Revisar La Estructura De La Carpeta

```bash
ls -la /var/www/html/sentinel/
```

**Correcto:** `index.html`, los archivos `main-*.js`, `polyfills-*.js` y `styles-*.css`, y la carpeta `assets/` están directamente en esa ruta.

**Si aparece una carpeta `browser/` o `Materialpro/`**, sube su contenido un nivel y bórrala:

```bash
cd /var/www/html/sentinel
mv browser/* browser/.* . 2>/dev/null; rmdir browser
```

## 2. Revisar Permisos

```bash
sudo chmod -R o+rX /var/www/html/sentinel
```

Si se necesita, cambia también el dueño a `www-data`:

```bash
sudo chown -R www-data:www-data /var/www/html/sentinel
```

## 3. Comparar Con Una App Que Sí Funciona

```bash
grep -rn "location" /etc/nginx/sites-enabled/
```

Busca el bloque de una app que ya funciona (por ejemplo `crm` o `inmuebles`) y confirma si existe uno para `sentinel`.

## 4. Agregar El Bloque De Sentinel En nginx

Edita el archivo donde están los otros bloques (normalmente `/etc/nginx/sites-enabled/default`) y, dentro del `server` de springtelecom.mx, agrega lo mismo que tienen las otras apps:

```nginx
location /sentinel/ {
    alias /var/www/html/sentinel/;
    try_files $uri $uri/ /sentinel/index.html;
}
```

Si los otros bloques no usan `alias` sino `root /var/www/html;`, copia exactamente el formato de esos y solo cambia el nombre. Además:

- Asegúrate de que no haya otro `location /sentinel` duplicado ni un proxy hacia esa ruta.
- Si `alias` da problemas con `try_files`, usa la variante con `root`:

```nginx
location /sentinel/ {
    root /var/www/html;
    try_files $uri $uri/ /sentinel/index.html;
}
```

## 5. Validar Y Recargar nginx

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## 6. Verificar Desde El Servidor

```bash
curl -I https://springtelecom.mx/sentinel/
curl -I https://springtelecom.mx/sentinel/login
```

Las dos deben responder `200`. Si `/sentinel/` da 200 y `/sentinel/login` da 404, el bloque del paso 4 no se está aplicando.

## 7. Si Sigue Fallando, Revisar El Log

```bash
sudo tail -n 30 /var/log/nginx/error.log
```

Ahí aparece la ruta exacta que nginx intentó abrir, por ejemplo `open() "/var/www/html/sentinel/login" failed`, y con eso se ve qué ajustar.

---

## Resultado Esperado

La página de login carga, y al recargar cualquier ruta (`/sentinel/rondines`, `/sentinel/usuarios`, etc.) se sigue viendo la app en lugar de un 404.
