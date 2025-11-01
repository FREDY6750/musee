// ========================================
// services/eventService.js - SERVICE MODULAIRE ÉVÉNEMENTS
// ========================================
import dbManager from '../utils/indexedDBManager';

class EventService {
  // ✅ GET - Récupérer tous les événements
  async getAllEvents() {
    try {
      console.log('🔄 Récupération de tous les événements...');
      const events = await dbManager.getAllEvents();
      console.log(`✅ ${events.length} événements chargés`);
      return events;
    } catch (error) {
      console.error('❌ Erreur récupération événements:', error);
      throw new Error('Impossible de charger les événements');
    }
  }

  // ✅ GET BY ID - Récupérer un événement spécifique
  async getEventById(id) {
    try {
      console.log(`🔄 Récupération événement ID: ${id}`);
      const event = await dbManager.getEvent(id);
      return event;
    } catch (error) {
      console.error(`❌ Erreur récupération événement ${id}:`, error);
      throw new Error('Événement non trouvé');
    }
  }

  // ✅ CREATE - Créer un nouvel événement
  async createEvent(eventData) {
    try {
      console.log('🔄 Création nouvel événement:', eventData.name);
      
      // Validation
      if (!eventData.name || !eventData.date) {
        throw new Error('Nom et date sont obligatoires');
      }

      const eventId = await dbManager.addEvent(eventData);
      const newEvent = { ...eventData, id: eventId };
      
      console.log(`✅ Événement créé avec ID: ${eventId}`);
      return newEvent;
    } catch (error) {
      console.error('❌ Erreur création événement:', error);
      throw new Error(`Échec création: ${error.message}`);
    }
  }

  // ✅ UPDATE - Mettre à jour un événement
  async updateEvent(id, updates) {
    try {
      console.log(`🔄 Mise à jour événement ID: ${id}`, updates);
      
      if (!id) {
        throw new Error('ID événement requis');
      }

      await dbManager.updateEvent(id, updates);
      const updatedEvent = await this.getEventById(id);
      
      console.log(`✅ Événement ${id} mis à jour`);
      return updatedEvent;
    } catch (error) {
      console.error(`❌ Erreur mise à jour événement ${id}:`, error);
      throw new Error(`Échec mise à jour: ${error.message}`);
    }
  }

  // ✅ DELETE - Supprimer un événement
  async deleteEvent(id) {
    try {
      console.log(`🔄 Suppression événement ID: ${id}`);
      
      if (!id) {
        throw new Error('ID événement requis');
      }

      await dbManager.deleteEvent(id);
      console.log(`✅ Événement ${id} supprimé`);
      return true;
    } catch (error) {
      console.error(`❌ Erreur suppression événement ${id}:`, error);
      throw new Error(`Échec suppression: ${error.message}`);
    }
  }

  // ✅ SEARCH - Recherche d'événements
  async searchEvents(query = '', filters = {}) {
    try {
      console.log(`🔍 Recherche événements: "${query}"`, filters);
      
      const allEvents = await this.getAllEvents();
      const results = allEvents.filter(event => {
        const matchQuery = !query || 
          event.name?.toLowerCase().includes(query.toLowerCase()) ||
          event.description?.toLowerCase().includes(query.toLowerCase());
        
        const matchType = !filters.type || filters.type === 'all' || 
          event.type === filters.type;
        
        const matchStatus = !filters.status || filters.status === 'all' || 
          event.status === filters.status;
        
        return matchQuery && matchType && matchStatus;
      });

      console.log(`✅ ${results.length} événements trouvés`);
      return results;
    } catch (error) {
      console.error('❌ Erreur recherche événements:', error);
      throw new Error('Échec recherche événements');
    }
  }

  // ✅ GET UPCOMING - Événements à venir
  async getUpcomingEvents(limit = 5) {
    try {
      const allEvents = await this.getAllEvents();
      const now = new Date();
      
      const upcoming = allEvents
        .filter(event => new Date(event.date) > now)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, limit);
      
      return upcoming;
    } catch (error) {
      console.error('❌ Erreur événements à venir:', error);
      return [];
    }
  }
}

// Export singleton instance
export default new EventService();