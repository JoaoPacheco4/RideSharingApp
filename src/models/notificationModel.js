/**
 * Model para gerenciar dados de notificação
 * Armazena token, status de permissão e configurações do usuário
 */
class NotificationModel {
    constructor() {
      this.expoPushToken = null;
      this.permissionGranted = false;
      this.notificationSettings = {
        rideUpdates: true,
        promotions: true,
        emergencyAlerts: true
      };
      this.lastNotification = null;
    }
  
    /**
     * Define o token push do Expo
     * @param {string} token - Token único do dispositivo
     */
    setExpoPushToken(token) {
      this.expoPushToken = token;
      console.log('Token de notificação definido:', token);
    }
  
    /**
     * Retorna o token push armazenado
     * @returns {string|null} Token do dispositivo
     */
    getExpoPushToken() {
      return this.expoPushToken;
    }
  
    /**
     * Define o status da permissão de notificação
     * @param {boolean} status - Status da permissão
     */
    setPermissionStatus(status) {
      this.permissionGranted = status;
      console.log('Status da permissão definido:', status);
    }
  
    /**
     * Verifica se a permissão foi concedida
     * @returns {boolean} Status da permissão
     */
    isPermissionGranted() {
      return this.permissionGranted;
    }
  
    /**
     * Atualiza as configurações de notificação do usuário
     * @param {Object} settings - Novas configurações
     */
    updateNotificationSettings(settings) {
      this.notificationSettings = { ...this.notificationSettings, ...settings };
      console.log('Configurações atualizadas:', this.notificationSettings);
    }
  
    /**
     * Retorna as configurações atuais
     * @returns {Object} Configurações de notificação
     */
    getNotificationSettings() {
      return this.notificationSettings;
    }
  
    /**
     * Armazena a última notificação recebida
     * @param {Object} notification - Dados da notificação
     */
    setLastNotification(notification) {
      this.lastNotification = {
        ...notification,
        receivedAt: new Date().toISOString()
      };
    }
  
    /**
     * Retorna a última notificação recebida
     * @returns {Object|null} Última notificação
     */
    getLastNotification() {
      return this.lastNotification;
    }
  }
  
  export default NotificationModel;