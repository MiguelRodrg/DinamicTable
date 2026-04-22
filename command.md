¡Claro! Aquí tienes una **chuleta práctica de los comandos más útiles de Git en consola**, organizada justo como lo pediste:

***

## 1️⃣ Comandos más usados para **commits**

### Inicialización y estado

```bash
git init
```

Inicializa un repositorio Git en el directorio actual.

```bash
git status
```

Muestra el estado de los archivos (modificados, staged, sin trackear).

***

### Agregar cambios al staging

```bash
git add archivo.txt
```

Agrega un archivo específico al *staging area*.

```bash
git add .
```

Agrega **todos** los cambios (archivos nuevos y modificados).

```bash
git add -p
```

Agrega cambios de forma interactiva (muy útil para commits limpios).

***

### Hacer commits

```bash
git commit -m "mensaje del commit"
```

Crea un commit con mensaje corto.

```bash
git commit
```

Abre el editor para escribir un mensaje más detallado.

```bash
git commit -am "mensaje"
```

Agrega y commitea **solo archivos ya trackeados** (no nuevos).

***

### Historial de commits

```bash
git log
```

Historial completo de commits.

```bash
git log --oneline
```

Historial resumido (ideal para el día a día).

```bash
git log --graph --oneline --all
```

Vista gráfica del historial (muy útil con branches).

***

## 2️⃣ Comandos para **branches**

### Ver y crear branches

```bash
git branch
```

Lista las ramas locales.

```bash
git branch nombre-rama
```

Crea una nueva rama.

```bash
git branch -a
```

Muestra ramas locales y remotas.

***

### Cambiar de branch

```bash
git checkout nombre-rama
```

Cambia a otra rama.

```bash
git checkout -b nombre-rama
```

Crea y cambia a la rama en un solo paso.

👉 En versiones nuevas de Git:

```bash
git switch nombre-rama
git switch -c nombre-rama
```

***

### Eliminar branches

```bash
git branch -d nombre-rama
```

Elimina una rama (solo si ya fue mergeada).

```bash
git branch -D nombre-rama
```

Elimina la rama **forzadamente**.

***

### Merge

```bash
git merge nombre-rama
```

Integra `nombre-rama` en la rama actual.

***

## 3️⃣ Comandos más usados y/o **importantes en general**

### Repositorios remotos

```bash
git clone url-del-repo
```

Clona un repositorio remoto.

```bash
git remote -v
```

Muestra los remotos configurados.

***

### Sincronización

```bash
git pull
```

Trae cambios del remoto y hace merge automáticamente.

```bash
git fetch
```

Trae cambios **sin** mezclarlos.

```bash
git push
```

Sube tus commits al remoto.

```bash
git push origin nombre-rama
```

Sube una rama específica.

***

### Deshacer cambios (MUY importantes)

```bash
git restore archivo.txt
```

Descarta cambios locales en un archivo.

```bash
git restore --staged archivo.txt
```

Quita un archivo del staging.

```bash
git reset --soft HEAD~1
```

Deshace el último commit pero conserva los cambios.

```bash
git reset --hard HEAD~1
```

⚠️ Elimina commit y cambios (usar con cuidado).

***

### Comparar cambios

```bash
git diff
```

Muestra cambios no staged.

```bash
git diff --staged
```

Muestra cambios staged.

***

### Guardar trabajo temporalmente

```bash
git stash
```

Guarda cambios sin commitear.

```bash
git stash pop
```

Recupera los cambios guardados.

***

### Identidad

```bash
git config --global user.name "Tu Nombre"
git config --global user.email "tu@email.com"
```

***

Si quieres, puedo:

*   Prepararte una **chuleta en PDF**
*   Explicarte un **flujo típico de trabajo (feature branch, PR, etc.)**
*   O adaptar la lista a **GitHub / GitLab / Bitbucket**

¿Para qué nivel lo necesitas: **junior, intermedio o avanzado**?
