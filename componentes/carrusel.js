import React, { useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ImageBackground
} from 'react-native';
import axios from 'axios';

export default function GaleriaRecetas({ token, onSalir }) {
  const [recetas, setRecetas] = useState([]);
  const [msg, setMsg] = useState('');

  // Obtener las recetas desde la API
  useEffect(() => {
    const obtenerRecetas = async () => {
      try {
        const res = await axios.get('http://localhost:3000/api/recetas', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRecetas(res.data);
      } catch (err) {
        setMsg('Error al cargar recetas');
      }
    };
    obtenerRecetas();
  }, [token]);

  // Función para votar (+1 o -1)
  const votarReceta = async (id, valor) => {
    try {
      const resp = await axios.put(`http://localhost:3000/api/recetas/recetas/vota/${id}`, 
        { calificacion: valor }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (resp.status === 200) {
        setRecetas((prev) =>
          prev.map(r =>
            r._id === id ? { ...r, calificacion: resp.data.calificacion } : r
          )
        );
      }
    } catch (err) {
      setMsg('Error al votar receta');
    }
  };

  // Renderizado de cada receta
  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <Text style={styles.title}>{item.nombre}</Text>
      <Text style={styles.description}>{item.descripcion}</Text>
      <Text style={styles.ingredients}><b>Ingredientes:</b> {item.ingredientes?.join(', ') || 'No especificados'}</Text>
      <Text style={styles.creator}>
        <b>Creador:</b> {item.creador?.nombre || 'Desconocido'} ({item.creador?.correo || '-'})
      </Text>
      <Text style={styles.ratingText}>Calificación: {item.calificacion || 0}</Text>
      <TouchableOpacity style={styles.voteButton} onPress={() => votarReceta(item._id, 1)}>
        <Text style={styles.voteText}>Votar +1</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.voteButton} onPress={() => votarReceta(item._id, -1)}>
        <Text style={styles.voteText}>Votar -1</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground source={{ uri: 'https://picsum.photos/800/1600' }} style={styles.background}>
        <TouchableOpacity style={styles.exitButton} onPress={onSalir}>
          <Text style={styles.exitText}>Salir</Text>
        </TouchableOpacity>
        {msg ? <Text style={styles.exitText}>{msg}</Text> : null} {/* Mensaje de error */}
        <FlatList
          data={recetas}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 20 }}
        />
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  background: { flex: 1 },
  exitButton: {
    position: 'absolute',
    top: 10,
    right: 15,
    backgroundColor: 'rgba(255,0,0,0.7)', // Igual que en el primer código
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    zIndex: 2
  },
  exitText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  itemContainer: { alignItems: 'center', marginVertical: 20 },
  title: { fontWeight: 'bold', fontSize: 18, color: '#fff' },
  description: { color: '#fff', marginVertical: 5 },
  ingredients: { color: '#fff', marginVertical: 5 },
  creator: { color: '#fff', marginVertical: 5 },
  ratingText: { color: '#fff', fontWeight: 'bold', marginVertical: 10 },
  voteButton: { 
    backgroundColor: '#007AFF', // Igual que en el primer código
    padding: 10, 
    borderRadius: 5, 
    marginVertical: 5 
  },
  voteText: { color: '#fff' }
});
