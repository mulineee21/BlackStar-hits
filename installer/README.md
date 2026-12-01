# Instalador de Black Star Hits

## Instalación

1. Descarga el repositorio como ZIP desde GitHub y descomprímelo.
2. Abre la carpeta `installer` y ejecuta `Install-BlackStarHits.bat`.
3. Si faltan, el instalador ofrece instalar Node.js, Git y GitHub CLI mediante `winget`.
4. Inicia sesión con una cuenta de GitHub que tenga permiso para actualizar el repositorio.
5. Elige un usuario y una contraseña de administración. Al terminar, se abrirá el panel local.

El panel queda en `http://127.0.0.1:3000` (o en el siguiente puerto libre si el 3000 ya está ocupado) y solo es accesible desde este ordenador. El instalador crea el acceso directo **Black Star Hits** en el escritorio: inicia el servidor local cuando hace falta y abre el panel en una ventana independiente, como una aplicación.

## Publicación de conciertos

Cada concierto añadido, editado, eliminado o cambio de estado se guarda localmente y se envía al repositorio de GitHub. Si falla la conexión, los datos permanecen guardados en el ordenador; vuelve a conectarte y usa **Sincronizar repositorio** para reintentarlo. GitHub Pages publica automáticamente la agenda actualizada.

El botón **Cómo ir** de cada concierto abre Google Maps con la dirección guardada en esa ficha.

La contraseña y la clave de sesión se guardan en el archivo `.env` local, excluido del repositorio. No compartas ese archivo.

## Edición de la banda y galería

En el panel, las pestañas **La banda** y **Galería** permiten cambiar la portada, editar la información y las fotos de los integrantes, y gestionar las fotos actuales de la galería. Puedes subir imágenes JPG, PNG o WebP de hasta 10 MB desde el ordenador, editar títulos y descripciones, añadir fotos nuevas o eliminar las que ya no quieras mostrar. Al guardar, los datos y las imágenes se suben a GitHub.

En la pantalla de acceso, **Iniciar sesión y sincronizar repositorio** solicita las credenciales de administrador antes de subir cambios locales a GitHub.
