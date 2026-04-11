import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
  ActivityIndicator, Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { childActivityService, ChildActivity } from '../../src/services/api';

type FilterType = 'todos' | 'atividade' | 'noticia';

export default function SuperIgrejaScreen() {
  const { isAdmin } = useAuth();
  const [activities, setActivities] = useState<ChildActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterType>('todos');
  const [modalVisible, setModalVisible] = useState(false);
  const [newItem, setNewItem] = useState({
    title: '', description: '', date: '', time: '', location: '', activity_type: 'atividade'
  });

  const fetchData = useCallback(async () => {
    try {
      const res = await childActivityService.getAll();
      setActivities(res.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = filter === 'todos' ? activities : activities.filter(a => a.activity_type === filter);

  const handleCreate = async () => {
    if (!newItem.title || !newItem.description) {
      Alert.alert('Erro', 'Preencha título e descrição.');
      return;
    }
    try {
      await childActivityService.create(newItem);
      setModalVisible(false);
      setNewItem({ title: '', description: '', date: '', time: '', location: '', activity_type: 'atividade' });
      fetchData();
      Alert.alert('Sucesso', 'Criado com sucesso!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível criar.');
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Eliminar', 'Eliminar este item?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive',
        onPress: async () => {
          try { await childActivityService.delete(id); fetchData(); }
          catch (error) { Alert.alert('Erro', 'Não foi possível eliminar.'); }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Super Igreja</Text>
          <Text style={styles.subtitle}>Atividades e notícias das crianças</Text>
        </View>
        {isAdmin && (
          <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="add" size={24} color="#FFF" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterContainer}>
        {(['todos', 'atividade', 'noticia'] as FilterType[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterButton, filter === f && styles.filterButtonActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'todos' ? 'Todos' : f === 'atividade' ? 'Atividades' : 'Notícias'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#F59E0B" />
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#F59E0B" />}
          showsVerticalScrollIndicator={false}
        >
          {filtered.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="star-outline" size={64} color="#4B5563" />
              <Text style={styles.emptyText}>Nenhum item encontrado</Text>
            </View>
          ) : (
            filtered.map((item) => (
              <View key={item.id} style={styles.card}>
                <View style={[styles.typeBadge, { backgroundColor: item.activity_type === 'noticia' ? '#3B82F6' : '#F59E0B' }]}>
                  <Ionicons name={item.activity_type === 'noticia' ? 'newspaper' : 'star'} size={14} color="#FFF" />
                  <Text style={styles.typeBadgeText}>
                    {item.activity_type === 'noticia' ? 'Notícia' : 'Atividade'}
                  </Text>
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDescription}>{item.description}</Text>
                {item.date ? (
                  <View style={styles.cardFooter}>
                    <View style={styles.cardInfo}>
                      <Ionicons name="calendar-outline" size={14} color="#9CA3AF" />
                      <Text style={styles.cardInfoText}>{item.date}</Text>
                    </View>
                    {item.time ? (
                      <View style={styles.cardInfo}>
                        <Ionicons name="time-outline" size={14} color="#9CA3AF" />
                        <Text style={styles.cardInfoText}>{item.time}</Text>
                      </View>
                    ) : null}
                    {item.location ? (
                      <View style={styles.cardInfo}>
                        <Ionicons name="location-outline" size={14} color="#9CA3AF" />
                        <Text style={styles.cardInfoText}>{item.location}</Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}
                {isAdmin && (
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo Item</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Tipo</Text>
              <View style={styles.typeButtons}>
                {['atividade', 'noticia'].map((type) => (
                  <TouchableOpacity key={type} style={[styles.typeButton, newItem.activity_type === type && styles.typeButtonActive]} onPress={() => setNewItem({ ...newItem, activity_type: type })}>
                    <Text style={[styles.typeButtonText, newItem.activity_type === type && styles.typeButtonTextActive]}>
                      {type === 'atividade' ? 'Atividade' : 'Notícia'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.inputLabel}>Título *</Text>
              <TextInput style={styles.input} placeholder="Título" placeholderTextColor="#6B7280" value={newItem.title} onChangeText={(t) => setNewItem({ ...newItem, title: t })} />
              <Text style={styles.inputLabel}>Descrição *</Text>
              <TextInput style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]} placeholder="Descrição" placeholderTextColor="#6B7280" value={newItem.description} onChangeText={(t) => setNewItem({ ...newItem, description: t })} multiline />
              <Text style={styles.inputLabel}>Data (AAAA-MM-DD)</Text>
              <TextInput style={styles.input} placeholder="2025-07-15" placeholderTextColor="#6B7280" value={newItem.date} onChangeText={(t) => setNewItem({ ...newItem, date: t })} />
              <Text style={styles.inputLabel}>Hora</Text>
              <TextInput style={styles.input} placeholder="10:00" placeholderTextColor="#6B7280" value={newItem.time} onChangeText={(t) => setNewItem({ ...newItem, time: t })} />
              <Text style={styles.inputLabel}>Local</Text>
              <TextInput style={styles.input} placeholder="Local" placeholderTextColor="#6B7280" value={newItem.location} onChangeText={(t) => setNewItem({ ...newItem, location: t })} />
              <TouchableOpacity style={styles.submitButton} onPress={handleCreate}>
                <Text style={styles.submitButtonText}>Criar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFF' },
  subtitle: { fontSize: 14, color: '#9CA3AF', marginTop: 2 },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center' },
  filterContainer: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 12, gap: 8 },
  filterButton: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: '#374151', alignItems: 'center' },
  filterButtonActive: { backgroundColor: '#F59E0B' },
  filterText: { color: '#9CA3AF', fontSize: 14, fontWeight: '500' },
  filterTextActive: { color: '#FFF' },
  content: { flex: 1 },
  contentContainer: { paddingHorizontal: 20, paddingBottom: 20 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  emptyText: { color: '#9CA3AF', fontSize: 18, fontWeight: '500', marginTop: 16 },
  card: { backgroundColor: '#1F2937', borderRadius: 16, padding: 16, marginBottom: 12, position: 'relative' as const },
  typeBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, gap: 4, marginBottom: 8 },
  typeBadgeText: { color: '#FFF', fontSize: 11, fontWeight: '600' },
  cardTitle: { color: '#FFF', fontSize: 17, fontWeight: '600', marginBottom: 6 },
  cardDescription: { color: '#D1D5DB', fontSize: 14, lineHeight: 20, marginBottom: 10 },
  cardFooter: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cardInfo: { flexDirection: 'row', alignItems: 'center' },
  cardInfoText: { color: '#9CA3AF', fontSize: 12, marginLeft: 4 },
  deleteBtn: { position: 'absolute' as const, top: 12, right: 12, width: 36, height: 36, borderRadius: 18, backgroundColor: '#EF444420', alignItems: 'center', justifyContent: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1F2937', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 40, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#374151', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  inputLabel: { color: '#D1D5DB', fontSize: 14, fontWeight: '500', marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#374151', borderRadius: 12, padding: 14, color: '#FFF', fontSize: 16 },
  typeButtons: { flexDirection: 'row', gap: 10 },
  typeButton: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#374151', alignItems: 'center' },
  typeButtonActive: { backgroundColor: '#F59E0B' },
  typeButtonText: { color: '#9CA3AF', fontWeight: '500' },
  typeButtonTextActive: { color: '#FFF' },
  submitButton: { backgroundColor: '#F59E0B', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  submitButtonText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});
