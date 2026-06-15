import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { io } from 'socket.io-client';

// 💻 Certifique-se de que este IP é o mesmo que funcionou no navegador do seu celular
const IP_SERVIDOR = "192.168.1.112"; 
const GELADEIRA_ALVO = "posto_centro_01";

export default function App() {
  const [leitura, setLeitura] = useState(null);
  const [statusConexao, setStatusConexao] = useState("Conectando...");

  useEffect(() => {
    // A configuração de "transports" força o uso de WebSocket puro, evitando travamentos
    const socket = io(`http://${IP_SERVIDOR}:3000`, {
      transports: ['websocket'], 
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log("Conectado ao servidor!");
      setStatusConexao("Conectado à Central de Saúde");
    });

    socket.on('connect_error', (err) => {
      console.error("Erro de conexão:", err);
      setStatusConexao("Erro na conexão");
    });

    socket.on('disconnect', () => {
      setStatusConexao("Desconectado do servidor");
    });

    // Escuta o canal específico desta geladeira
    socket.on(`telemetria_${GELADEIRA_ALVO}`, (dadosRecebidos) => {
      setLeitura(dadosRecebidos);
    });

    // Limpa a conexão ao fechar o app
    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Telemetria de Vacinas 🌡️</Text>
      
      <Text style={[styles.status, statusConexao.includes("Conectado") ? styles.online : styles.offline]}>
        {statusConexao}
      </Text>

      <View style={styles.card}>
        <Text style={styles.cardTitulo}>Geladeira: {GELADEIRA_ALVO}</Text>
        
        {leitura ? (
          <>
            <Text style={styles.temperatura}>{leitura.temperatura.toFixed(1)} °C</Text>
            <Text style={styles.timestamp}>
              Atualizado em: {new Date(leitura.timestamp).toLocaleTimeString('pt-BR')}
            </Text>
          </>
        ) : (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#0000ff" />
            <Text style={{ marginTop: 10 }}>Aguardando primeira leitura do sensor...</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', alignItems: 'center', justifyContent: 'center', padding: 20 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  status: { fontSize: 14, fontWeight: '600', marginBottom: 30 },
  online: { color: 'green' },
  offline: { color: 'red' },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: 10, padding: 20, alignItems: 'center', elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 3.84 },
  cardTitulo: { fontSize: 16, color: '#666', marginBottom: 10 },
  temperatura: { fontSize: 48, fontWeight: 'bold', color: '#2c3e50' },
  timestamp: { fontSize: 12, color: '#999', marginTop: 15 },
  loading: { alignItems: 'center', justifyContent: 'center' }
});
