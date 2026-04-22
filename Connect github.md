# Plan: Crear Repositorio en GitHub con Llave Temporal

## Objetivo
Configurar un repositorio en GitHub para el proyecto de Dashboards ubicado en `/Users/miguel/Documents/Dashboards` y establecer autenticación mediante un Personal Access Token (PAT) temporal.

---

## Paso 1: Verificar Instalación de Git

**Acción:** Verificar si Git está instalado en tu Mac.

**Comando a ejecutar:**
```bash
git --version
```

**Resultado esperado:**
- Si Git está instalado: verás algo como `git version 2.x.x`
- Si no está instalado: verás un mensaje de error

---

## Paso 2: Instalar Git (si es necesario)

### Opción A: Usando Homebrew (Recomendado)
```bash
# Instalar Homebrew si no lo tienes
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Instalar Git
brew install git
```

### Opción B: Descarga Directa
1. Visita: https://git-scm.com/download/mac
2. Descarga el instalador
3. Ejecuta el instalador y sigue las instrucciones

---

## Paso 3: Configurar Git

**Comandos a ejecutar:**
```bash
# Configurar tu nombre (reemplaza con tu nombre)
git config --global user.name "Tu Nombre"

# Configurar tu email (usa el mismo email de tu cuenta GitHub)
git config --global user.email "tu-email@ejemplo.com"

# Verificar la configuración
git config --list
```

---

## Paso 4: Crear Repositorio en GitHub (Interfaz Web)

1. **Ir a GitHub:** https://github.com
2. **Iniciar sesión** con tu cuenta
3. **Hacer clic** en el botón `` (esquina superior derecha)
4. **Seleccionar** "New repository"
5. **Configurar el repositorio:**
   - **Repository name:** `dashboards-project` (o el nombre que prefieras)
   - **Description:** "Proyecto de dashboards y visualización de datos"
   - **Visibility:** Selecciona Public o Private según tu preferencia
   - **NO marcar** "Initialize this repository with a README" (ya tienes archivos locales)
   - **NO agregar** .gitignore ni license por ahora
6. **Hacer clic** en "Create repository"

**Resultado:** GitHub te mostrará una página con instrucciones. **Guarda esta URL**, la necesitarás más adelante.

---

## Paso 5: Generar Personal Access Token (PAT) Temporal

### ¿Qué es un PAT?
Un Personal Access Token es una llave temporal que reemplaza tu contraseña para operaciones Git. Es más seguro porque:
- Puedes establecer una fecha de expiración
- Puedes limitar los permisos
- Puedes revocarlo en cualquier momento

### Pasos para crear el PAT:

1. **Ir a Settings:**
   - Haz clic en tu foto de perfil (esquina superior derecha)
   - Selecciona "Settings"

2. **Navegar a Developer Settings:**
   - En el menú lateral izquierdo, baja hasta el final
   - Haz clic en "Developer settings"

3. **Crear Token:**
   - Haz clic en "Personal access tokens"
   - Selecciona "Tokens (classic)"
   - Haz clic en "Generate new token" → "Generate new token (classic)"

4. **Configurar el Token:**
   - **Note:** "Token temporal para Dashboards Project"
   - **Expiration:** Selecciona "7 days", "30 days" o "Custom" según necesites
   - **Select scopes:** Marca las siguientes opciones:
     - ✅ `repo` (acceso completo a repositorios privados)
     - ✅ `workflow` (si usarás GitHub Actions)
   
5. **Generar y Copiar:**
   - Haz clic en "Generate token" (botón verde al final)
   - **¡IMPORTANTE!** Copia el token inmediatamente
   - **Guárdalo en un lugar seguro** (no podrás verlo de nuevo)

**Formato del token:** `ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

---

## Paso 6: Inicializar Repositorio Local

**Navegar al directorio del proyecto:**
```bash
cd /Users/miguel/Documents/Dashboards
```

**Inicializar Git:**
```bash
git init
```

**Resultado esperado:** `Initialized empty Git repository in /Users/miguel/Documents/Dashboards/.git/`

---

## Paso 7: Crear Archivo .gitignore

**Propósito:** Evitar subir archivos innecesarios o sensibles a GitHub.

**Crear el archivo:**
```bash
cat > .gitignore << 'EOF'
# macOS
.DS_Store
.AppleDouble
.LSOverride

# Thumbnails
._*

# Files that might appear in the root of a volume
.DocumentRevisions-V100
.fseventsd
.Spotlight-V100
.TemporaryItems
.Trashes
.VolumeIcon.ico
.com.apple.timemachine.donotpresent

# Directories potentially created on remote AFP share
.AppleDB
.AppleDesktop
Network Trash Folder
Temporary Items
.apdisk

# Node modules (si usas Node.js)
node_modules/

# Logs
*.log

# Environment variables
.env
.env.local

# IDE
.vscode/
.idea/

# Archivos temporales
*.tmp
*.temp
EOF
```

---

## Paso 8: Hacer el Primer Commit

**Agregar todos los archivos:**
```bash
git add .
```

**Verificar qué se agregará:**
```bash
git status
```

**Crear el commit:**
```bash
git commit -m "Initial commit: Dashboard project with data visualization files"
```

**Resultado esperado:** Verás un resumen de los archivos agregados.

---

## Paso 9: Conectar con el Repositorio Remoto

**Agregar el repositorio remoto:**
```bash
git remote add origin https://github.com/TU-USUARIO/dashboards-project.git
```

**Reemplaza:**
- `TU-USUARIO` con tu nombre de usuario de GitHub
- `dashboards-project` con el nombre que elegiste en el Paso 4

**Verificar la conexión:**
```bash
git remote -v
```

---

## Paso 10: Hacer Push Usando el Personal Access Token

### Método 1: Usando el Token en la URL (Temporal)

```bash
git push -u origin main
```

**Cuando te pida credenciales:**
- **Username:** Tu nombre de usuario de GitHub
- **Password:** Pega tu Personal Access Token (NO tu contraseña de GitHub)

### Método 2: Configurar el Token en la URL (Más Directo)

```bash
git remote set-url origin https://TU-TOKEN@github.com/TU-USUARIO/dashboards-project.git
git push -u origin main
```

**Reemplaza:**
- `TU-TOKEN` con tu Personal Access Token
- `TU-USUARIO` con tu nombre de usuario
- `dashboards-project` con el nombre de tu repositorio

**Nota:** Si tu rama principal se llama `master` en lugar de `main`, usa:
```bash
git branch -M main  # Renombrar a main
git push -u origin main
```

---

## Paso 11: Verificar la Subida

1. **Ir a tu repositorio en GitHub:**
   ```
   https://github.com/TU-USUARIO/dashboards-project
   ```

2. **Verificar que veas:**
   - Todos tus archivos HTML
   - Los archivos CSV
   - Los scripts JavaScript
   - La carpeta VClaude/
   - El archivo .gitignore

3. **Revisar el commit:**
   - Deberías ver tu mensaje "Initial commit: Dashboard project..."
   - La fecha y hora del commit

---

## Paso 12: Documentar y Asegurar el Token

### Guardar el Token de Forma Segura

**Opción A: Usar el Keychain de macOS (Recomendado)**
```bash
# Git puede guardar credenciales en el keychain
git config --global credential.helper osxkeychain
```

**Opción B: Crear un archivo de notas seguro**
1. Crea un archivo en una ubicación segura (NO en el repositorio)
2. Guarda:
   - El token
   - La fecha de expiración
   - Para qué repositorio es

**Ejemplo de nota:**
```
GitHub Personal Access Token
Token: ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Creado: 21/04/2026
Expira: 21/05/2026
Repositorio: dashboards-project
Permisos: repo, workflow
```

### Revocar el Token (Cuando ya no lo necesites)

1. Ve a GitHub → Settings → Developer settings
2. Personal access tokens → Tokens (classic)
3. Encuentra tu token
4. Haz clic en "Delete"

---

## Comandos Útiles para el Futuro

### Hacer cambios y subirlos:
```bash
# Ver estado de los archivos
git status

# Agregar archivos modificados
git add .

# Crear commit
git commit -m "Descripción de los cambios"

# Subir cambios
git push
```

### Descargar cambios del repositorio:
```bash
git pull
```

### Ver historial de commits:
```bash
git log --oneline
```

### Crear una nueva rama:
```bash
git checkout -b nombre-de-rama
```

---

## Diagrama de Flujo del Proceso

```mermaid
graph TD
    A[Inicio] --> B{Git instalado?}
    B -->|No| C[Instalar Git]
    B -->|Sí| D[Configurar Git]
    C --> D
    D --> E[Crear repo en GitHub web]
    E --> F[Generar Personal Access Token]
    F --> G[Inicializar repo local]
    G --> H[Crear .gitignore]
    H --> I[Hacer primer commit]
    I --> J[Conectar con remoto]
    J --> K[Push con PAT]
    K --> L[Verificar en GitHub]
    L --> M[Documentar token]
    M --> N[Fin]
```

---

## Solución de Problemas Comunes

### Error: "remote: Support for password authentication was removed"
**Solución:** Asegúrate de usar el Personal Access Token, NO tu contraseña de GitHub.

### Error: "fatal: 'origin' does not appear to be a git repository"
**Solución:** Verifica que agregaste correctamente el remoto con `git remote add origin URL`

### Error: "Updates were rejected because the remote contains work"
**Solución:** 
```bash
git pull origin main --rebase
git push origin main
```

### El token expiró
**Solución:** Genera un nuevo token siguiendo el Paso 5 y actualiza la URL:
```bash
git remote set-url origin https://NUEVO-TOKEN@github.com/TU-USUARIO/repo.git
```

---

## Recursos Adicionales

- **Documentación oficial de Git:** https://git-scm.com/doc
- **GitHub Docs - Personal Access Tokens:** https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token
- **Git Cheat Sheet:** https://education.github.com/git-cheat-sheet-education.pdf

---

## Notas de Seguridad

⚠️ **IMPORTANTE:**
- Nunca compartas tu Personal Access Token públicamente
- No lo incluyas en el código fuente
- No lo subas al repositorio
- Usa tokens con permisos mínimos necesarios
- Establece fechas de expiración razonables
- Revoca tokens que ya no uses

---

**Fecha de creación del plan:** 21 de abril de 2026
**Proyecto:** Dashboards - Visualización de Datos
**Ubicación:** /Users/miguel/Documents/Dashboards