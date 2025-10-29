import * as Location from 'expo-location';
import LocationModel from '../models/locationModel';

/**
 * Controller para gerenciar a lógica de geolocalização
 * Responsável por solicitar permissões, obter localização e tratar erros
 */
class LocationController {
  constructor() {
    this.locationModel = new LocationModel();
    this.watchSubscription = null; // Para armazenar a assinatura do watchPosition
  }

  /**
   * Solicita permissão e obtém a localização atual do usuário
   * @returns {Promise<Object>} Coordenadas do usuário
   * @throws {Error} Erro se permissão for negada ou localização indisponível
   */
  async getCurrentLocation() {
    try {
      console.log('Solicitando permissão de localização...');
      
      // Verifica o status atual da permissão
      let { status } = await Location.getForegroundPermissionsAsync();
      
      // Se a permissão ainda não foi concedida, solicita ao usuário
      if (status !== 'granted') {
        console.log('Permissão não concedida, solicitando...');
        const { status: newStatus } = await Location.requestForegroundPermissionsAsync();
        status = newStatus;
      }

      // Se o usuário negou a permissão, lança um erro
      if (status !== 'granted') {
        throw new Error('Permissão de localização negada. Por favor, habilite a localização nas configurações do app.');
      }

      console.log('Permissão concedida, obtendo localização...');
      
      // Obtém a localização atual com alta precisão
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation, // Alta precisão para navegação
        timeout: 15000 // Timeout de 15 segundos
      });

      const { latitude, longitude } = location.coords;
      console.log(`Localização obtida: ${latitude}, ${longitude}`);

      // Atualiza o model com as novas coordenadas
      this.locationModel.setCoords(latitude, longitude);

      return this.locationModel.getCoords();
    } catch (error) {
      console.error('Erro ao obter localização:', error);
      throw new Error(`Falha ao acessar localização: ${error.message}`);
    }
  }

  /**
   * Inicia o monitoramento contínuo da localização
   * @param {Function} onLocationUpdate - Callback chamado quando a localização é atualizada
   */
  async startWatchingLocation(onLocationUpdate) {
    try {
      // Solicita permissão primeiro
      await this.getCurrentLocation();
      
      // Configura o observador no model
      this.locationModel.setLocationObserver(onLocationUpdate);

      // Inicia o watch position para atualizações em tempo real
      this.watchSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 10, // Atualiza a cada 10 metros
          timeInterval: 5000 // Atualiza a cada 5 segundos
        },
        (location) => {
          const { latitude, longitude } = location.coords;
          console.log('Localização atualizada:', latitude, longitude);
          this.locationModel.setCoords(latitude, longitude);
        }
      );

      console.log('Monitoramento de localização iniciado');
    } catch (error) {
      console.error('Erro ao iniciar monitoramento:', error);
      throw error;
    }
  }

  /**
   * Para o monitoramento contínuo da localização
   */
  stopWatchingLocation() {
    if (this.watchSubscription) {
      this.watchSubscription.remove();
      this.watchSubscription = null;
      this.locationModel.clearLocationObserver();
      console.log('Monitoramento de localização parado');
    }
  }

  /**
   * Retorna as coordenadas atuais do model
   * @returns {Object|null} Coordenadas atuais
   */
  getCurrentCoords() {
    return this.locationModel.getCoords();
  }
}

export default LocationController;