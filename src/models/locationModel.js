/**
 * Model para gerenciar dados de localização
 * Responsável por armazenar e fornecer acesso às coordenadas geográficas
 */
class LocationModel {
    constructor() {
      // Inicializa as coordenadas como nulo
      this.coords = null;
      // Inicializa o observador para atualizações em tempo real
      this.locationObserver = null;
    }
  
    /**
     * Define as coordenadas atuais
     * @param {number} latitude - Latitude da localização
     * @param {number} longitude - Longitude da localização
     */
    setCoords(latitude, longitude) {
      this.coords = {
        latitude,
        longitude,
        timestamp: new Date().toISOString() // Adiciona timestamp para rastreamento
      };
      
      // Notifica o observador se existir (para atualizações em tempo real)
      if (this.locationObserver) {
        this.locationObserver(this.coords);
      }
    }
  
    /**
     * Retorna as coordenadas atuais
     * @returns {Object|null} Objeto com latitude e longitude
     */
    getCoords() {
      return this.coords;
    }
  
    /**
     * Define um observador para receber atualizações de localização
     * @param {Function} callback - Função chamada quando a localização é atualizada
     */
    setLocationObserver(callback) {
      this.locationObserver = callback;
    }
  
    /**
     * Limpa o observador de localização
     */
    clearLocationObserver() {
      this.locationObserver = null;
    }
  }
  
  export default LocationModel;