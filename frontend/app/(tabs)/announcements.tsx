import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
  ActivityIndicator, Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { AnnouncementCard } from '../../src/components/AnnouncementCard';
import { announcementService, Announcement } from '../../src/services/api';

export default function AnnouncementsScreen() {
  const { isAdmin } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showImportant, setShowImportant] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newAnn, setNewAnn] = useState({ title: '', content: '', is_important: false });

  const fetchData = useCallback(async () => {
    try { setAnnouncements((await (showImportant ? announcementService.getImportant() : announcementService.getAll())).data); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  }, [showImportant]);

  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchData(); setRefreshing(false); }, [fetchData]);
  useEffect(() => { setLoading(true); fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    if (!newAnn.title || !newAnn.content) { Alert.alert('Erro', 'Preencha título e conteúdo.'); return; }
    try {
      await announcementService.create(newAnn);
      setModalVisible(false); setNewAnn({ title: '', content: '', is_important: false }); fetchData();
    } catch (e) { Alert.alert('Erro', 'Não foi possível criar.'); }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Eliminar', 'Eliminar este comunicado?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { try { await announcementService.delete(id); fetchData(); } catch (e) { Alert.alert('Erro', 'Falhou.'); } } },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View><Text style={styles.title}>Comunicados</Text><Text style={styles.subtitle}>Avisos e notícias</Text></View>
        {isAdmin && (<TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}><Ionicons name="add" size={24} color="#FFF" /></TouchableOpacity>)}
      </View>

      <View style={styles.filterRow}>
        <TouchableOpacity style={[styles.filterBtn, !showImportant && styles.filterBtnActive]} onPress={() => setShowImportant(false)}>
          <Text style={[styles.filterText, !showImportant && {color:'#FFF'}]}>Todos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, showImportant && styles.filterBtnActive]} onPress={() => setShowImportant(true)}>
          <Text style={[styles.filterText, showImportant && {color:'#FFF'}]}>Importantes</Text>
        </TouchableOpacity>
      </View>

      {loading ? (<View style={styles.center}><ActivityIndicator size="large" color="#B91C1C" /></View>) : (
        <ScrollView style={styles.content} contentContainerStyle={styles.contentPad}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#B91C1C" />} showsVerticalScrollIndicator={false}>
          {announcements.length === 0 ? (
            <View style={styles.empty}><Ionicons name="megaphone-outline" size={64} color="#4B5563" /><Text style={styles.emptyText}>Nenhum comunicado</Text></View>
          ) : announcements.map(a => (
            <View key={a.id}>
              <AnnouncementCard announcement={a} />
              {isAdmin && (<TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(a.id)}><Ionicons name="trash-outline" size={16} color="#EF4444" /><Text style={styles.deleteBtnText}>Eliminar</Text></TouchableOpacity>)}
            </View>
          ))}
        </ScrollView>
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}><Text style={styles.modalTitle}>Novo Comunicado</Text><TouchableOpacity onPress={() => setModalVisible(false)}><Ionicons name="close" size={24} color="#9CA3AF" /></TouchableOpacity></View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Título *</Text>
              <TextInput style={styles.input} placeholder="Título" placeholderTextColor="#6B7280" value={newAnn.title} onChangeText={t => setNewAnn({...newAnn, title: t})} />
              <Text style={styles.label}>Conteúdo *</Text>
              <TextInput style={[styles.input, {minHeight:120, textAlignVertical:'top'}]} placeholder="Escreva o comunicado..." placeholderTextColor="#6B7280" value={newAnn.content} onChangeText={t => setNewAnn({...newAnn, content: t})} multiline />
              <TouchableOpacity style={styles.checkRow} onPress={() => setNewAnn({...newAnn, is_important: !newAnn.is_important})}>
                <View style={[styles.checkbox, newAnn.is_important && styles.checkboxActive]}>{newAnn.is_important && <Ionicons name="checkmark" size={14} color="#FFF" />}</View>
                <Text style={styles.checkLabel}>Marcar como importante</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitBtn} onPress={handleCreate}><Text style={styles.submitBtnText}>Publicar</Text></TouchableOpacity>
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
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#B91C1C', alignItems: 'center', justifyContent: 'center' },
  filterRow: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 12, gap: 10 },
  filterBtn: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: '#374151', alignItems: 'center' },
  filterBtnActive: { backgroundColor: '#B91C1C' },
  filterText: { color: '#9CA3AF', fontSize: 14, fontWeight: '500' },
  content: { flex: 1 }, contentPad: { paddingHorizontal: 20, paddingBottom: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { color: '#9CA3AF', fontSize: 18, marginTop: 16 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#EF444420', marginTop: -8, marginBottom: 12, gap: 4 },
  deleteBtnText: { color: '#EF4444', fontSize: 12, fontWeight: '500' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#1F2937', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 40, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#374151', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  label: { color: '#D1D5DB', fontSize: 14, fontWeight: '500', marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#374151', borderRadius: 12, padding: 14, color: '#FFF', fontSize: 16 },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#6B7280', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  checkboxActive: { backgroundColor: '#EF4444', borderColor: '#EF4444' },
  checkLabel: { color: '#D1D5DB', fontSize: 14 },
  submitBtn: { backgroundColor: '#B91C1C', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});
