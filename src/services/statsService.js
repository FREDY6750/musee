// ========================================
// services/statsService.js - SERVICE STATISTIQUES
// ========================================

class StatsService {
    constructor() {
      this.statsKey = 'museumStats';
    }
  
    // ✅ GET - Récupérer toutes les stats
    async getStats() {
      try {
        const savedStats = localStorage.getItem(this.statsKey);
        if (savedStats) {
          return JSON.parse(savedStats);
        }
        
        // Stats par défaut
        const defaultStats = this._getDefaultStats();
        this._saveStats(defaultStats);
        return defaultStats;
      } catch (error) {
        console.error('❌ Erreur récupération stats:', error);
        return this._getDefaultStats();
      }
    }
  
    // ✅ UPDATE - Mettre à jour les stats
    async updateStats(updates) {
      try {
        const currentStats = await this.getStats();
        const newStats = { ...currentStats, ...updates };
        this._saveStats(newStats);
        
        console.log('✅ Statistiques mises à jour');
        return newStats;
      } catch (error) {
        console.error('❌ Erreur mise à jour stats:', error);
        throw new Error('Échec mise à jour statistiques');
      }
    }
  
    // ✅ INCREMENT - Incrémenter les visites
    async incrementVisits() {
      try {
        const hasVisited = sessionStorage.getItem('hasVisited');
        if (!hasVisited) {
          const stats = await this.getStats();
          const newStats = {
            ...stats,
            weeklyVisits: stats.weeklyVisits + 1,
            monthlyVisits: stats.monthlyVisits + 1,
            totalVisits: stats.totalVisits + 1
          };
          
          await this.updateStats(newStats);
          sessionStorage.setItem('hasVisited', 'true');
          
          console.log('✅ Visite enregistrée');
        }
      } catch (error) {
        console.error('❌ Erreur incrément visites:', error);
      }
    }
  
    // ✅ INCREMENT AR - Incrémenter sessions AR
    async incrementARSessions() {
      try {
        const stats = await this.getStats();
        const newStats = {
          ...stats,
          arSessions: stats.arSessions + 1
        };
        
        return await this.updateStats(newStats);
      } catch (error) {
        console.error('❌ Erreur incrément AR:', error);
        throw error;
      }
    }
  
    // ✅ GET DASHBOARD - Stats pour dashboard
    async getDashboardStats() {
      try {
        const stats = await this.getStats();
        
        return {
          ...stats,
          // Calculer quelques métriques supplémentaires
          dailyAvg: Math.round(stats.totalVisits / 30),
          arUsage: Math.round((stats.arSessions / stats.totalVisits) * 100) || 0
        };
      } catch (error) {
        console.error('❌ Erreur stats dashboard:', error);
        return this._getDefaultStats();
      }
    }
  
    // 🔒 MÉTHODES PRIVÉES
    _getDefaultStats() {
      return {
        totalVisits: 15240,
        monthlyVisits: 2156,
        weeklyVisits: 489,
        arSessions: 1240,
        userTypes: { 
          visitors: 1200, 
          researchers: 350, 
          teachers: 200 
        },
        avgSessionDuration: '23 min'
      };
    }
  
    _saveStats(stats) {
      localStorage.setItem(this.statsKey, JSON.stringify(stats));
    }
  
    // ✅ RESET - Réinitialiser les stats (admin seulement)
    async resetStats() {
      try {
        const defaultStats = this._getDefaultStats();
        this._saveStats(defaultStats);
        
        console.log('✅ Statistiques réinitialisées');
        return defaultStats;
      } catch (error) {
        console.error('❌ Erreur reset stats:', error);
        throw new Error('Échec réinitialisation statistiques');
      }
    }
  }
  
  // Export singleton instance
  export default new StatsService();