// Minecraft Pixel Hub - Sistema Completo con Persistencia
class MinecraftHub {
    constructor() {
        this.currentUser = null;
        this.currentPosts = [];
        this.filteredPosts = [];
        this.currentFilter = 'all';
        this.editingPost = null;
        this.MASTER_PASSWORD = "DevZynx321";
        this.currentPostId = null; // Para el modal actual
        this.currentSection = 'home';
        
        this.init();
    }
    
    init() {
        console.log('🎮 Minecraft Pixel Hub v2.0 iniciado');
        console.log('🔑 Contraseña de editor:', this.MASTER_PASSWORD);
        
        // Cargar datos persistentes
        this.loadPersistentData();
        
        // Cargar usuario
        this.loadUser();
        
        // Configurar eventos
        this.setupEventListeners();
        
        // Actualizar UI
        this.updateUI();
        
        // Mostrar sección inicial
        this.showSection('home');
        
        // Mostrar notificación de bienvenida
        setTimeout(() => {
            this.showNotification('✅ Sistema cargado correctamente', 'success');
        }, 500);
    }
    
    // ==================== PERSISTENCIA ====================
    loadPersistentData() {
        // Cargar posts del localStorage
        const savedPosts = localStorage.getItem('minecraft_posts');
        if (savedPosts) {
            this.currentPosts = JSON.parse(savedPosts);
            console.log('📂 Posts cargados del almacenamiento:', this.currentPosts.length);
        } else {
            // Datos iniciales si no hay nada guardado
            this.loadSampleData();
        }
        
        // Cargar fondo personalizado
        const savedBg = localStorage.getItem('minecraft_bg');
        if (savedBg) {
            this.changeBackground(savedBg, false);
        }
    }
    
    savePersistentData() {
        // Guardar posts en localStorage
        localStorage.setItem('minecraft_posts', JSON.stringify(this.currentPosts));
        
        // Guardar estadísticas
        const stats = {
            totalPosts: this.currentPosts.length,
            lastUpdate: new Date().toISOString()
        };
        localStorage.setItem('minecraft_stats', JSON.stringify(stats));
        
        console.log('💾 Datos guardados en almacenamiento local');
    }
    
    // ==================== USUARIO ====================
    loadUser() {
        const savedUser = localStorage.getItem('minecraft_user');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            console.log('👤 Usuario cargado:', this.currentUser.username);
        }
    }
    
    saveUser() {
        if (this.currentUser) {
            localStorage.setItem('minecraft_user', JSON.stringify(this.currentUser));
        }
    }
    
    verifyPassword(password) {
        // Verificar contraseña de editor
        return password === this.MASTER_PASSWORD;
    }
    
    loginAsEditor() {
        const password = document.getElementById('passwordInput').value;
        
        if (this.verifyPassword(password)) {
            // Crear usuario editor
            this.currentUser = {
                id: Date.now(),
                username: 'Editor_' + Math.floor(Math.random() * 1000),
                isEditor: true,
                isAdmin: false,
                loginTime: new Date().toISOString()
            };
            
            // Guardar usuario
            this.saveUser();
            
            // Actualizar UI
            this.updateUIForLoggedUser();
            
            // Cerrar modal
            this.closeLoginModal();
            
            // Mostrar notificación
            this.showNotification('✅ ¡Acceso de editor concedido!', 'success');
            
            // Mostrar opciones de editor
            this.showEditorOptions();
            
            return true;
        } else {
            // Contraseña incorrecta - NO revelar información
            this.showNotification('❌ Acceso denegado', 'error');
            document.getElementById('passwordInput').value = '';
            document.getElementById('passwordInput').focus();
            return false;
        }
    }
    
    logout() {
        this.currentUser = null;
        localStorage.removeItem('minecraft_user');
        
        // Actualizar UI
        this.updateUIForGuest();
        
        // Ocultar opciones de editor
        this.hideEditorOptions();
        
        this.showNotification('👋 Sesión cerrada correctamente', 'success');
    }
    
    // ==================== UI ====================
    updateUI() {
        if (this.currentUser?.isEditor) {
            this.updateUIForLoggedUser();
            this.showEditorOptions();
        } else {
            this.updateUIForGuest();
            this.hideEditorOptions();
        }
        
        this.updateStats();
        this.displayPosts();
    }
    
    updateUIForLoggedUser() {
        const guestUser = document.getElementById('guestUser');
        const loggedUser = document.getElementById('loggedUser');
        const usernameDisplay = document.getElementById('usernameDisplay');
        const bgToggle = document.getElementById('bgToggle');
        
        if (guestUser) guestUser.style.display = 'none';
        if (loggedUser) loggedUser.style.display = 'block';
        if (usernameDisplay) usernameDisplay.textContent = this.currentUser.username;
        if (bgToggle) bgToggle.style.display = 'flex';
    }
    
    updateUIForGuest() {
        const guestUser = document.getElementById('guestUser');
        const loggedUser = document.getElementById('loggedUser');
        const bgToggle = document.getElementById('bgToggle');
        
        if (guestUser) guestUser.style.display = 'flex';
        if (loggedUser) loggedUser.style.display = 'none';
        if (bgToggle) bgToggle.style.display = 'none';
        
        // Ocultar selector de fondo
        document.getElementById('bgSelector').style.display = 'none';
    }
    
    showEditorOptions() {
        // Mostrar botón de cambiar fondo
        document.getElementById('bgToggle').style.display = 'flex';
        
        // Añadir opción en dropdown
        const dropdown = document.getElementById('userDropdown');
        if (dropdown && !dropdown.innerHTML.includes('Cambiar Fondo')) {
            const bgOption = document.createElement('a');
            bgOption.href = '#';
            bgOption.innerHTML = '<i class="fas fa-palette"></i> Cambiar Fondo';
            bgOption.onclick = (e) => {
                e.preventDefault();
                this.toggleBgSelector();
            };
            
            // Insertar después de "Mi Contenido"
            const firstItem = dropdown.querySelector('a');
            if (firstItem) {
                firstItem.parentNode.insertBefore(bgOption, firstItem.nextSibling);
            }
        }
    }
    
    hideEditorOptions() {
        // Ocultar botón de cambiar fondo
        document.getElementById('bgToggle').style.display = 'none';
        
        // Ocultar selector de fondo
        document.getElementById('bgSelector').style.display = 'none';
    }
    
    updateStats() {
        const totalDownloads = this.currentPosts.reduce((sum, post) => sum + (post.downloads || 0), 0);
        const activeEditors = this.currentUser?.isEditor ? 1 : 0;
        
        document.getElementById('totalDownloads').textContent = totalDownloads.toLocaleString();
        document.getElementById('totalUsers').textContent = this.getActiveUsers();
        document.getElementById('totalPosts').textContent = this.currentPosts.length;
        document.getElementById('activeEditors').textContent = activeEditors;
    }
    
    getActiveUsers() {
        // Simular usuarios activos basados en posts
        const uniqueAuthors = [...new Set(this.currentPosts.map(p => p.author))];
        return uniqueAuthors.length || 1;
    }
    
    // ==================== POSTS ====================
    loadSampleData() {
        if (this.currentPosts.length === 0) {
            this.currentPosts = [
                {
                    id: 1,
                    title: "Better Survival Plugin",
                    description: "Plugin que mejora la experiencia de supervivencia añadiendo nuevas mecánicas, objetos y eventos.",
                    category: "plugins",
                    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=200&fit=crop&auto=format",
                    url: "https://www.spigotmc.org/resources/bettersurvival.12345/",
                    author: "DevZynx",
                    date: "2024-01-15",
                    downloads: 1250
                },
                {
                    id: 2,
                    title: "Epic Adventure Map",
                    description: "Mapa de aventura con historia épica, mazmorras detalladas y jefes finales desafiantes.",
                    category: "maps",
                    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=200&fit=crop&auto=format",
                    url: "https://www.planetminecraft.com/project/epic-adventure-map/",
                    author: "MapMaster",
                    date: "2024-01-10",
                    downloads: 850
                },
                {
                    id: 3,
                    title: "SkyBlock Network",
                    description: "Servidor SkyBlock con economía activa, misiones diarias y eventos semanales.",
                    category: "servers",
                    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=200&fit=crop&auto=format",
                    url: "https://skyblocknetwork.com",
                    author: "ServerPro",
                    date: "2024-01-05",
                    downloads: 2100
                },
                {
                    id: 4,
                    title: "Redstone Masterclass",
                    description: "Tutorial completo de redstone desde lo básico hasta construcciones avanzadas.",
                    category: "videos",
                    image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400&h=200&fit=crop&auto=format",
                    url: "https://youtube.com/watch?v=redstone-tutorial",
                    author: "RedstoneMaster",
                    date: "2024-01-01",
                    downloads: 3200
                },
                {
                    id: 5,
                    title: "Premium Hosting",
                    description: "Servicio de hosting premium con 99.9% uptime, soporte 24/7 y backups automáticos.",
                    category: "host",
                    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&h=200&fit=crop&auto=format",
                    url: "https://hostingminecraft.com/premium",
                    author: "HostPro",
                    date: "2023-12-28",
                    downloads: 450
                }
            ];
            
            this.savePersistentData();
        }
    }
    
    filterPosts(category) {
        this.currentFilter = category;
        
        // Actualizar botones activos
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Activar el botón correspondiente
        document.querySelectorAll('.filter-btn').forEach(btn => {
            if ((category === 'all' && btn.textContent.includes('Todo')) ||
                (category === 'plugins' && btn.textContent.includes('Plugins')) ||
                (category === 'maps' && btn.textContent.includes('Mapas')) ||
                (category === 'servers' && btn.textContent.includes('Servers')) ||
                (category === 'videos' && btn.textContent.includes('Videos')) ||
                (category === 'host' && btn.textContent.includes('Host'))) {
                btn.classList.add('active');
            }
        });
        
        // Filtrar posts
        if (category === 'all') {
            this.filteredPosts = [...this.currentPosts];
        } else {
            this.filteredPosts = this.currentPosts.filter(post => post.category === category);
        }
        
        // Mostrar en la sección actual
        if (this.currentSection === 'home') {
            this.displayPosts();
        } else {
            this.displayCategoryContent(category);
        }
    }
    
    displayPosts() {
        const container = document.getElementById('postsContainer');
        if (!container) return;
        
        if (this.filteredPosts.length === 0) {
            container.innerHTML = `
                <div class="loading">
                    <i class="fas fa-box-open" style="font-size: 4rem; color: #00ff00; margin-bottom: 1rem;"></i>
                    <h3>No hay contenido disponible</h3>
                    <p>¡Sé el primero en subir contenido!</p>
                    ${this.currentUser?.isEditor ? 
                        `<button class="btn-primary pixel-btn" onclick="minecraftHub.showUploadModal()" style="margin-top: 1rem;">
                            <i class="fas fa-plus"></i> Subir Contenido
                        </button>` : 
                        `<button class="btn-primary pixel-btn" onclick="minecraftHub.showLoginModal()" style="margin-top: 1rem;">
                            <i class="fas fa-key"></i> Acceder como Editor
                        </button>`
                    }
                </div>
            `;
            return;
        }
        
        let html = '';
        const isEditor = this.currentUser?.isEditor;
        
        this.filteredPosts.forEach(post => {
            html += `
                <div class="pixel-card" data-post-id="${post.id}">
                    <div class="card-header">
                        <img src="${post.image}" alt="${post.title}" 
                             onerror="this.src='https://via.placeholder.com/400x200/00ff00/000000?text=${post.category}'">
                        <span class="card-category">${post.category}</span>
                        ${isEditor ? `
                            <div class="card-actions-admin">
                                <button class="btn-edit" onclick="minecraftHub.editPost(${post.id})" 
                                        title="Editar">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn-delete" onclick="minecraftHub.deletePost(${post.id})" 
                                        title="Eliminar">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        ` : ''}
                    </div>
                    <div class="card-content">
                        <h3 class="card-title">${post.title}</h3>
                        <p class="card-description">${post.description.length > 100 ? 
                            post.description.substring(0, 100) + '...' : post.description}</p>
                        <div class="card-stats">
                            <span><i class="fas fa-download"></i> ${post.downloads || 0}</span>
                            <span><i class="fas fa-user"></i> ${post.author}</span>
                            <span><i class="fas fa-calendar"></i> ${post.date}</span>
                            <span><i class="fas fa-tag"></i> ${post.category}</span>
                        </div>
                        <div class="card-actions">
                            <button class="card-btn btn-download" onclick="minecraftHub.viewPost(${post.id})">
                                <i class="fas fa-external-link-alt"></i> Visitar Sitio
                            </button>
                            <button class="card-btn btn-details" onclick="minecraftHub.showPostDetails(${post.id})">
                                <i class="fas fa-info-circle"></i> Detalles
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }
    
    displayCategoryContent(category) {
        const containerId = category + 'Content';
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const categoryPosts = this.currentPosts.filter(post => post.category === category);
        
        if (categoryPosts.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 3rem; color: #888;">
                    <i class="fas fa-inbox" style="font-size: 4rem; margin-bottom: 1rem;"></i>
                    <h3>No hay ${category} disponibles</h3>
                    <p>¡Sé el primero en subir contenido de ${category}!</p>
                </div>
            `;
            return;
        }
        
        let html = '<div class="posts-container">';
        
        categoryPosts.forEach(post => {
            html += `
                <div class="pixel-card" data-post-id="${post.id}">
                    <div class="card-header">
                        <img src="${post.image}" alt="${post.title}">
                        <span class="card-category">${post.category}</span>
                    </div>
                    <div class="card-content">
                        <h3 class="card-title">${post.title}</h3>
                        <p class="card-description">${post.description.substring(0, 80)}...</p>
                        <div class="card-actions">
                            <button class="card-btn btn-download" onclick="minecraftHub.viewPost(${post.id})">
                                <i class="fas fa-external-link-alt"></i> Visitar
                            </button>
                            <button class="card-btn btn-details" onclick="minecraftHub.showPostDetails(${post.id})">
                                <i class="fas fa-info-circle"></i> Detalles
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }
    
    // ==================== GESTIÓN DE POSTS ====================
    createPost(data) {
        const newPost = {
            id: Date.now(),
            title: data.title,
            description: data.description,
            category: data.category,
            url: data.url,
            image: data.imageUrl || `https://via.placeholder.com/400x200/00ff00/000000?text=${data.category}`,
            author: this.currentUser?.username || 'Editor',
            date: new Date().toISOString().split('T')[0],
            downloads: 0
        };
        
        this.currentPosts.unshift(newPost);
        this.savePersistentData();
        this.updateUI();
        
        this.showNotification('✅ Publicación creada correctamente', 'success');
        return newPost;
    }
    
    updatePost(postId, data) {
        const index = this.currentPosts.findIndex(p => p.id === postId);
        if (index === -1) return false;
        
        const oldPost = this.currentPosts[index];
        this.currentPosts[index] = {
            ...oldPost,
            title: data.title,
            description: data.description,
            category: data.category,
            url: data.url,
            image: data.imageUrl || oldPost.image,
            date: new Date().toISOString().split('T')[0]
        };
        
        this.savePersistentData();
        this.updateUI();
        
        this.showNotification('✅ Publicación actualizada correctamente', 'success');
        return true;
    }
    
    deletePost(postId) {
        if (!this.currentUser?.isEditor) {
            this.showNotification('❌ Solo los editores pueden eliminar contenido', 'error');
            return false;
        }
        
        if (!confirm('¿Estás seguro de que quieres eliminar esta publicación? Esta acción no se puede deshacer.')) {
            return false;
        }
        
        const index = this.currentPosts.findIndex(p => p.id === postId);
        if (index === -1) return false;
        
        this.currentPosts.splice(index, 1);
        this.savePersistentData();
        this.updateUI();
        
        this.showNotification('✅ Publicación eliminada correctamente', 'success');
        this.closeModal();
        return true;
    }
    
    // ==================== MODALES ====================
    showLoginModal() {
        const modal = document.getElementById('loginModal');
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        document.getElementById('passwordInput').focus();
    }
    
    closeLoginModal() {
        document.getElementById('loginModal').style.display = 'none';
        document.body.style.overflow = 'auto';
        document.getElementById('passwordInput').value = '';
    }
    
    showUploadModal(postId = null) {
        if (!this.currentUser?.isEditor) {
            this.showLoginModal();
            return;
        }
        
        const modal = document.getElementById('uploadModal');
        const title = document.getElementById('uploadModalTitle');
        const form = document.getElementById('postForm');
        
        if (postId) {
            // Modo edición
            this.editingPost = this.currentPosts.find(p => p.id === postId);
            if (this.editingPost) {
                title.innerHTML = '<i class="fas fa-edit"></i> Editar Publicación';
                document.getElementById('postTitle').value = this.editingPost.title;
                document.getElementById('postDescription').value = this.editingPost.description;
                document.getElementById('postCategory').value = this.editingPost.category;
                document.getElementById('postUrl').value = this.editingPost.url;
                document.getElementById('postImageUrl').value = '';
                
                // Mostrar preview
                const preview = document.getElementById('imagePreview');
                preview.innerHTML = `
                    <img src="${this.editingPost.image}" style="max-width: 200px; border: 2px solid #00ff00; margin: 10px 0;">
                    <p style="color: #888;">Imagen actual</p>
                `;
            }
        } else {
            // Modo creación
            this.editingPost = null;
            title.innerHTML = '<i class="fas fa-cloud-upload-alt"></i> Subir Contenido';
            form.reset();
            document.getElementById('imagePreview').innerHTML = '';
        }
        
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
    
    closeUploadModal() {
        document.getElementById('uploadModal').style.display = 'none';
        document.body.style.overflow = 'auto';
        this.editingPost = null;
        document.getElementById('postForm').reset();
        document.getElementById('imagePreview').innerHTML = '';
    }
    
    showPostDetails(postId) {
        const post = this.currentPosts.find(p => p.id === postId);
        if (!post) return;
        
        this.currentPostId = postId;
        
        const modal = document.getElementById('postModal');
        const isEditor = this.currentUser?.isEditor;
        
        document.getElementById('modalTitle').textContent = post.title;
        document.getElementById('modalImage').src = post.image;
        document.getElementById('modalImage').onerror = function() {
            this.src = 'https://via.placeholder.com/400x200/00ff00/000000?text=' + post.category;
        };
        document.getElementById('modalDate').textContent = post.date;
        document.getElementById('modalAuthor').textContent = post.author;
        document.getElementById('modalCategory').textContent = post.category;
        document.getElementById('modalLink').textContent = this.getDomain(post.url);
        document.getElementById('modalDescription').textContent = post.description;
        
        // Guardar URL para visita
        document.getElementById('modalDownloadBtn').dataset.url = post.url;
        
        // Mostrar/ocultar botones de edición
        const editBtn = document.getElementById('modalEditBtn');
        const deleteBtn = document.getElementById('modalDeleteBtn');
        
        if (isEditor) {
            editBtn.style.display = 'inline-block';
            deleteBtn.style.display = 'inline-block';
            editBtn.dataset.postId = postId;
            deleteBtn.dataset.postId = postId;
        } else {
            editBtn.style.display = 'none';
            deleteBtn.style.display = 'none';
        }
        
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
    
    closeModal() {
        document.getElementById('postModal').style.display = 'none';
        document.body.style.overflow = 'auto';
        this.currentPostId = null;
    }
    
    // ==================== EVENTOS DE FORMULARIO ====================
    submitPost(event) {
        event.preventDefault();
        
        const title = document.getElementById('postTitle').value.trim();
        const description = document.getElementById('postDescription').value.trim();
        const category = document.getElementById('postCategory').value;
        const url = document.getElementById('postUrl').value.trim();
        const imageUrl = document.getElementById('postImageUrl').value.trim();
        
        if (!title || !description || !category || !url) {
            this.showNotification('❌ Todos los campos marcados con * son obligatorios', 'error');
            return;
        }
        
        if (this.editingPost) {
            // Actualizar publicación existente
            this.updatePost(this.editingPost.id, { title, description, category, url, imageUrl });
        } else {
            // Crear nueva publicación
            this.createPost({ title, description, category, url, imageUrl });
        }
        
        this.closeUploadModal();
    }
    
    editPost(postId) {
        if (!this.currentUser?.isEditor) {
            this.showNotification('❌ Solo los editores pueden editar contenido', 'error');
            return;
        }
        
        this.showUploadModal(postId);
    }
    
    editCurrentPost() {
        if (this.currentPostId) {
            this.editPost(this.currentPostId);
        }
    }
    
    deleteCurrentPost() {
        if (this.currentPostId) {
            this.deletePost(this.currentPostId);
        }
    }
    
    viewPost(postId) {
        const post = this.currentPosts.find(p => p.id === postId);
        if (post && post.url) {
            // Incrementar contador de descargas
            const index = this.currentPosts.findIndex(p => p.id === postId);
            if (index !== -1) {
                this.currentPosts[index].downloads = (this.currentPosts[index].downloads || 0) + 1;
                this.savePersistentData();
                this.updateStats();
            }
            
            // Abrir enlace
            window.open(post.url, '_blank');
        }
    }
    
    handleModalDownload() {
        const url = document.getElementById('modalDownloadBtn').dataset.url;
        if (url) {
            window.open(url, '_blank');
            
            // Incrementar contador si hay post actual
            if (this.currentPostId) {
                const index = this.currentPosts.findIndex(p => p.id === this.currentPostId);
                if (index !== -1) {
                    this.currentPosts[index].downloads = (this.currentPosts[index].downloads || 0) + 1;
                    this.savePersistentData();
                    this.updateStats();
                }
            }
        }
    }
    
    // ==================== SECCIONES ====================
    showSection(sectionId) {
        this.currentSection = sectionId;
        
        // Ocultar todas las secciones
        document.querySelectorAll('.section').forEach(section => {
            section.style.display = 'none';
            section.classList.remove('active');
        });
        
        // Mostrar sección seleccionada
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.style.display = 'block';
            targetSection.classList.add('active');
            
            // Scroll al inicio de la sección
            window.scrollTo({ top: targetSection.offsetTop - 80, behavior: 'smooth' });
        }
        
        // Actualizar enlaces activos
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}`) {
                link.classList.add('active');
            }
        });
        
        // Cerrar menú móvil si está abierto
        const navMenu = document.getElementById('navMenu');
        if (navMenu && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
        }
        
        // Cargar contenido de la sección
        if (sectionId !== 'home') {
            const category = sectionId; // plugins, maps, etc.
            this.displayCategoryContent(category);
        } else {
            this.filterPosts('all');
        }
    }
    
    // ==================== FONDO PERSONALIZADO ====================
    toggleBgSelector() {
        const selector = document.getElementById('bgSelector');
        selector.style.display = selector.style.display === 'block' ? 'none' : 'block';
    }
    
    changeBackground(bgValue, save = true) {
        const body = document.getElementById('pageBody');
        
        if (bgValue.startsWith('http') || bgValue.startsWith('https')) {
            // Es una imagen URL
            body.style.backgroundImage = `url('${bgValue}')`;
            body.style.backgroundColor = 'rgba(10, 10, 10, 0.95)';
        } else if (bgValue.startsWith('linear-gradient')) {
            // Es un gradiente
            body.style.backgroundImage = bgValue;
            body.style.backgroundColor = 'transparent';
        } else {
            // Es un color sólido
            body.style.backgroundImage = 'none';
            body.style.backgroundColor = bgValue;
        }
        
        // Actualizar opciones activas
        document.querySelectorAll('.bg-option').forEach(opt => {
            opt.classList.remove('active');
        });
        
        // Guardar preferencia
        if (save) {
            localStorage.setItem('minecraft_bg', bgValue);
            this.showNotification('🎨 Fondo cambiado correctamente', 'success');
        }
    }
    
    // ==================== UTILIDADES ====================
    getDomain(url) {
        try {
            const domain = new URL(url).hostname;
            return domain.replace('www.', '');
        } catch {
            return url.length > 30 ? url.substring(0, 27) + '...' : url;
        }
    }
    
    scrollToContent() {
        const postsSection = document.querySelector('.posts-container');
        if (postsSection) {
            postsSection.scrollIntoView({ behavior: 'smooth' });
        }
    }
    
    showNotification(message, type = 'info') {
        const container = document.getElementById('notificationContainer') || 
                         document.createElement('div');
        
        if (!container.id) {
            container.id = 'notificationContainer';
            document.body.appendChild(container);
        }
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 
                              type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(notification);
        
        // Eliminar después de 3 segundos
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
    
    setupEventListeners() {
        // Menú hamburguesa
        const menuToggle = document.getElementById('menuToggle');
        const navMenu = document.getElementById('navMenu');
        
        if (menuToggle && navMenu) {
            menuToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                navMenu.classList.toggle('active');
            });
        }
        
        // Cerrar menú al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (navMenu && !navMenu.contains(e.target) && 
                menuToggle && !menuToggle.contains(e.target)) {
                navMenu.classList.remove('active');
            }
            
            // Cerrar selector de fondo
            const bgSelector = document.getElementById('bgSelector');
            const bgToggle = document.getElementById('bgToggle');
            if (bgSelector && bgToggle && 
                !bgSelector.contains(e.target) && 
                !bgToggle.contains(e.target)) {
                bgSelector.style.display = 'none';
            }
        });
        
        // Botón de cambiar fondo
        const bgToggle = document.getElementById('bgToggle');
        if (bgToggle) {
            bgToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleBgSelector();
            });
        }
    }
}

// ==================== INICIALIZACIÓN ====================
let minecraftHub;

document.addEventListener('DOMContentLoaded', () => {
    minecraftHub = new MinecraftHub();
});

// ==================== FUNCIONES GLOBALES ====================
// Para uso en eventos onclick del HTML
window.filterPosts = (category) => minecraftHub.filterPosts(category);
window.showPostDetails = (id) => minecraftHub.showPostDetails(id);
window.showLoginModal = () => minecraftHub.showLoginModal();
window.closeLoginModal = () => minecraftHub.closeLoginModal();
window.verifyPassword = () => minecraftHub.loginAsEditor();
window.handleUpload = () => minecraftHub.showUploadModal();
window.closeUploadModal = () => minecraftHub.closeUploadModal();
window.submitPost = (e) => minecraftHub.submitPost(e);
window.editPost = (id) => minecraftHub.editPost(id);
window.deletePost = (id) => minecraftHub.deletePost(id);
window.editCurrentPost = () => minecraftHub.editCurrentPost();
window.deleteCurrentPost = () => minecraftHub.deleteCurrentPost();
window.viewPost = (id) => minecraftHub.viewPost(id);
window.handleModalDownload = () => minecraftHub.handleModalDownload();
window.closeModal = () => minecraftHub.closeModal();
window.showSection = (section) => minecraftHub.showSection(section);
window.scrollToContent = () => minecraftHub.scrollToContent();
window.logout = () => minecraftHub.logout();
window.toggleBgSelector = () => minecraftHub.toggleBgSelector();
window.changeBackground = (bg) => minecraftHub.changeBackground(bg);

// Funciones de ejemplo para otros botones
window.showCommunity = () => minecraftHub.showNotification('📜 Cargando normas de la comunidad...', 'info');
window.showContributors = () => minecraftHub.showNotification('👥 Información de contribuyentes', 'info');
window.showDiscord = () => {
    window.open('https://discord.gg/minecraft', '_blank');
    minecraftHub.showNotification('🎮 Redirigiendo a Discord...', 'success');
};
window.showForum = () => minecraftHub.showNotification('💬 Foro de discusión', 'info');
window.showHelp = () => minecraftHub.showNotification('❓ Centro de ayuda', 'info');
window.showFAQ = () => minecraftHub.showNotification('📋 Preguntas frecuentes', 'info');
window.showContact = () => minecraftHub.showNotification('📧 Información de contacto', 'info');
window.showReport = () => minecraftHub.showNotification('🚨 Sistema de reportes', 'info');
window.showMyContent = () => {
    if (minecraftHub.currentUser?.isEditor) {
        const userPosts = minecraftHub.currentPosts.filter(p => p.author === minecraftHub.currentUser.username);
        minecraftHub.showNotification(`📁 Tienes ${userPosts.length} publicaciones`, 'success');
    } else {
        minecraftHub.showNotification('🔒 Necesitas ser editor para ver tu contenido', 'error');
    }
};

// Teclas rápidas
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'e' && minecraftHub.currentUser?.isEditor) {
        e.preventDefault();
        minecraftHub.showUploadModal();
    }
    if (e.key === 'Escape') {
        minecraftHub.closeModal();
        minecraftHub.closeLoginModal();
        minecraftHub.closeUploadModal();
    }
});

console.log('🚀 Minecraft Pixel Hub v2.0 cargado');
console.log('🎯 Características:');
console.log('   ✅ Solo editores pueden subir/editar/eliminar');
console.log('   ✅ Persistencia total (localStorage)');
console.log('   ✅ Secciones funcionales');
console.log('   ✅ Selector de fondo personalizable');
console.log('   ✅ Contraseña protegida: DevZynx321');