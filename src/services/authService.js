// ========================================
// services/authService.js - VERSION CORRIGÉE
// ========================================

class AuthService {
  constructor() {
    this.adminUsers = this._loadAdminUsers();
  }

  // ✅ CORRECTION : Utiliser des getters pour les propriétés
  get isAuthenticated() {
    try {
      const session = this.getCurrentSession();
      if (!session) return false;

      const now = new Date();
      const expires = new Date(session.expiresAt);
      
      if (now > expires) {
        this.logout();
        return false;
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  get currentUser() {
    const session = this.getCurrentSession();
    return session ? session.user : null;
  }

  // ✅ INIT - Charger les utilisateurs admin
  _loadAdminUsers() {
    try {
      const stored = localStorage.getItem('museumAdminUsers');
      if (stored) {
        return JSON.parse(stored);
      }
      
      // Utilisateurs par défaut
      const defaultUsers = [
        {
          id: 1,
          username: 'admin',
          password: this._hashPassword('admin123'),
          email: 'admin@musee.virtuel',
          role: 'superadmin',
          createdAt: new Date().toISOString(),
          lastLogin: null
        },
        {
          id: 2,
          username: 'curator',
          password: this._hashPassword('curator123'),
          email: 'curateur@musee.virtuel',
          role: 'curator',
          createdAt: new Date().toISOString(),
          lastLogin: null
        }
      ];
      
      this._saveAdminUsers(defaultUsers);
      return defaultUsers;
    } catch (error) {
      console.error('❌ Erreur chargement utilisateurs:', error);
      return [];
    }
  }

  // ✅ LOGIN - Authentification
  async login(username, password) {
    try {
      console.log(`🔐 Tentative connexion: ${username}`);
      
      if (!username || !password) {
        throw new Error('Identifiants requis');
      }

      const user = this.adminUsers.find(u => 
        u.username === username && 
        u.password === this._hashPassword(password)
      );

      if (!user) {
        throw new Error('Identifiants invalides');
      }

      // Mettre à jour dernière connexion
      user.lastLogin = new Date().toISOString();
      this._saveAdminUsers(this.adminUsers);

      // Créer session
      const session = {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        },
        token: this._generateToken(user),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24h
      };

      localStorage.setItem('adminSession', JSON.stringify(session));
      console.log(`✅ Connexion réussie: ${user.username} (${user.role})`);
      
      return session;
    } catch (error) {
      console.error('❌ Erreur connexion:', error);
      throw new Error(`Échec connexion: ${error.message}`);
    }
  }

  // ✅ LOGOUT - Déconnexion
  logout() {
    localStorage.removeItem('adminSession');
    console.log('🔒 Déconnexion réussie');
  }

  // ✅ GET CURRENT SESSION - Session actuelle
  getCurrentSession() {
    try {
      const stored = localStorage.getItem('adminSession');
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      return null;
    }
  }

  // ✅ ADD USER - Ajouter utilisateur admin
  async addUser(userData) {
    try {
      if (!this.isAuthenticated) {
        throw new Error('Authentification requise');
      }

      const currentUser = this.currentUser;
      if (currentUser.role !== 'superadmin') {
        throw new Error('Permissions insuffisantes');
      }

      // Validation
      if (!userData.username || !userData.password) {
        throw new Error('Username et password requis');
      }

      // Vérifier username unique
      if (this.adminUsers.find(u => u.username === userData.username)) {
        throw new Error('Username déjà utilisé');
      }

      const newUser = {
        id: Date.now(),
        username: userData.username,
        password: this._hashPassword(userData.password),
        email: userData.email || '',
        role: userData.role || 'curator',
        createdAt: new Date().toISOString(),
        lastLogin: null
      };

      this.adminUsers.push(newUser);
      this._saveAdminUsers(this.adminUsers);

      console.log(`✅ Utilisateur ${newUser.username} créé`);
      return newUser;
    } catch (error) {
      console.error('❌ Erreur création utilisateur:', error);
      throw new Error(`Échec création: ${error.message}`);
    }
  }

  // ✅ UPDATE USER - Modifier utilisateur
  async updateUser(userId, updates) {
    try {
      if (!this.isAuthenticated) {
        throw new Error('Authentification requise');
      }

      const userIndex = this.adminUsers.findIndex(u => u.id === userId);
      if (userIndex === -1) {
        throw new Error('Utilisateur non trouvé');
      }

      // Mise à jour sécurisée
      if (updates.password) {
        updates.password = this._hashPassword(updates.password);
      }

      this.adminUsers[userIndex] = { ...this.adminUsers[userIndex], ...updates };
      this._saveAdminUsers(this.adminUsers);

      console.log(`✅ Utilisateur ${userId} mis à jour`);
      return this.adminUsers[userIndex];
    } catch (error) {
      console.error('❌ Erreur modification utilisateur:', error);
      throw new Error(`Échec modification: ${error.message}`);
    }
  }

  // ✅ DELETE USER - Supprimer utilisateur
  async deleteUser(userId) {
    try {
      if (!this.isAuthenticated) {
        throw new Error('Authentification requise');
      }

      const currentUser = this.currentUser;
      if (currentUser.id === userId) {
        throw new Error('Impossible de supprimer votre propre compte');
      }

      this.adminUsers = this.adminUsers.filter(u => u.id !== userId);
      this._saveAdminUsers(this.adminUsers);

      console.log(`✅ Utilisateur ${userId} supprimé`);
      return true;
    } catch (error) {
      console.error('❌ Erreur suppression utilisateur:', error);
      throw new Error(`Échec suppression: ${error.message}`);
    }
  }

  // ✅ LIST USERS - Lister tous les utilisateurs
  async getAllUsers() {
    try {
      if (!this.isAuthenticated) {
        throw new Error('Authentification requise');
      }

      // Ne pas retourner les mots de passe
      return this.adminUsers.map(user => ({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
      }));
    } catch (error) {
      console.error('❌ Erreur liste utilisateurs:', error);
      throw new Error('Échec récupération utilisateurs');
    }
  }

  // 🔒 MÉTHODES PRIVÉES DE SÉCURITÉ
  _hashPassword(password) {
    // Hachage simple (dans un vrai projet, utiliser bcrypt)
    return btoa(password + 'museum_salt_2024');
  }

  _generateToken(user) {
    return btoa(JSON.stringify({
      userId: user.id,
      username: user.username,
      timestamp: Date.now(),
      random: Math.random()
    }));
  }

  _saveAdminUsers(users) {
    localStorage.setItem('museumAdminUsers', JSON.stringify(users));
  }

  // ✅ CHANGE PASSWORD - Changer mot de passe
  async changePassword(oldPassword, newPassword) {
    try {
      const currentUser = this.currentUser;
      if (!currentUser) {
        throw new Error('Utilisateur non connecté');
      }

      const user = this.adminUsers.find(u => u.id === currentUser.id);
      if (!user || user.password !== this._hashPassword(oldPassword)) {
        throw new Error('Ancien mot de passe incorrect');
      }

      user.password = this._hashPassword(newPassword);
      this._saveAdminUsers(this.adminUsers);

      console.log('✅ Mot de passe changé avec succès');
      return true;
    } catch (error) {
      console.error('❌ Erreur changement mot de passe:', error);
      throw new Error(`Échec changement: ${error.message}`);
    }
  }
}

// Export singleton instance
export default new AuthService();