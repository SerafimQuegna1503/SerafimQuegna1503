import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl,
  ActivityIndicator, Linking, Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { MediaCard } from '../../src/components/MediaCard';
import { mediaService, churchService, MediaContent, ChurchInfo } from '../../src/services/api';

export default function PlatformScreen() {
  const { isAdmin } = useAuth();
  const [media, setMedia] = useState<MediaContent[]>([]);
  const [churchInfo, setChurchInfo] = useState<ChurchInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newMedia, setNewMedia] = useState({ title: '', description: '', media_type: 'video', url: '' });

  const fetchData = useCallback(async () => {
    try { const [m, c] = await Promise.all([mediaService.getAll(), churchService.getInfo()]); setMedia(m.data); setChurchInfo(c.data); }
    catch (e) { console.error(e); } finally { setLoading(false); }
  }, []);

  const onRefresh = useCallback(async () => { setRefreshing(true); await fetchData(); setRefreshing(false); }, [fetchData]);
  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    if (!newMedia.title || !newMedia.url) { Alert.alert('Erro', 'Preencha título e URL.'); return; }
    try { await mediaService.create(newMedia); setModalVisible(false); setNewMedia({ title: '', description: '', media_type: 'video', url: '' }); fetchData(); }
    catch (e) { Alert.alert('Erro', 'Não foi possível criar.'); }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Eliminar', 'Eliminar este conteúdo?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { try { await mediaService.delete(id); fetchData(); } catch (e) {} } },
    ]);
  };

  const handleSocial = (p: string) => {
    let url = '';
    if (p === 'instagram') url = `https://instagram.com/${churchInfo?.instagram?.replace('@', '')}`;
    else if (p === 'facebook') url = `https://facebook.com/${churchInfo?.facebook}`;
    else if (p === 'youtube') url = `https://youtube.com/${churchInfo?.youtube}`;
    if (url) Linking.openURL(url);
  };

  const socials = [
    { p: 'youtube', icon: 'logo-youtube' as const, color: '#FF0000', label: 'YouTube', v: churchInfo?.youtube },
    { p: 'instagram', icon: 'logo-instagram' as const, color: '#E1306C', label: 'Instagram', v: churchInfo?.instagram },
    { p: 'facebook', icon: 'logo-facebook' as const, color: '#1877F2', label: 'Facebook', v: churchInfo?.facebook },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View><Text style={styles.title}>Plataforma</Text><Text style={styles.subtitle}>Conteúdos e redes sociais</Text></View>
        {isAdmin && (<TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}><Ionicons name="add" size={24} color="#FFF" /></TouchableOpacity>)}
      </View>
      {loading ? (<View style={styles.center}><ActivityIndicator size="large" color="#B91C1C" /></View>) : (
        <ScrollView style={styles.content} contentContainerStyle={styles.contentPad}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#B91C1C" />} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>Redes Sociais</Text>
          <View style={styles.socialGrid}>
            {socials.filter(s => s.v).map(s => (
              <TouchableOpacity key={s.p} style={[styles.socialCard, {borderColor: `${s.color}50`}]} onPress={() => handleSocial(s.p)}>
                <View style={[styles.socialIcon, {backgroundColor: `${s.color}20`}]}><Ionicons name={s.icon} size={28} color={s.color} /></View>
                <Text style={styles.socialLabel}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.sectionTitle}>Conteúdos</Text>
          {media.length === 0 ? (<View style={styles.emptySmall}><Text style={styles.emptyText}>Nenhum conteúdo</Text></View>) :
            media.map(m => (<View key={m.id}><MediaCard media={m} />{isAdmin && (<TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(m.id)}><Ionicons name="trash-outline" size={16} color="#EF4444" /><Text style={styles.deleteBtnText}>Eliminar</Text></TouchableOpacity>)}</View>))}
          <Text style={styles.sectionTitle}>Links Rápidos</Text>
          <View style={styles.quickGrid}>
            <TouchableOpacity style={styles.quickLink} onPress={() => churchInfo?.website && Linking.openURL(churchInfo.website)}><Ionicons name="globe-outline" size={24} color="#3B82F6" /><Text style={styles.quickText}>Website</Text></TouchableOpacity>
            <TouchableOpacity style={styles.quickLink} onPress={() => churchInfo?.email && Linking.openURL(`mailto:${churchInfo.email}`)}><Ionicons name="mail-outline" size={24} color="#10B981" /><Text style={styles.quickText}>Email</Text></TouchableOpacity>
            <TouchableOpacity style={styles.quickLink} onPress={() => churchInfo?.phone && Linking.openURL(`tel:${churchInfo.phone}`)}><Ionicons name="call-outline" size={24} color="#F59E0B" /><Text style={styles.quickText}>Telefone</Text></TouchableOpacity>
            <TouchableOpacity style={styles.quickLink} onPress={() => churchInfo?.address && Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(churchInfo.address)}`)}><Ionicons name="location-outline" size={24} color="#EF4444" /><Text style={styles.quickText}>Mapa</Text></TouchableOpacity>
          </View>
        </ScrollView>
      )}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}><Text style={styles.modalTitle}>Novo Conteúdo</Text><TouchableOpacity onPress={() => setModalVisible(false)}><Ionicons name="close" size={24} color="#9CA3AF" /></TouchableOpacity></View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.label}>Título *</Text><TextInput style={styles.input} placeholder="Título" placeholderTextColor="#6B7280" value={newMedia.title} onChangeText={t => setNewMedia({...newMedia, title: t})} />
              <Text style={styles.label}>Descrição</Text><TextInput style={[styles.input,{minHeight:80,textAlignVertical:'top'}]} placeholder="Descrição" placeholderTextColor="#6B7280" value={newMedia.description} onChangeText={t => setNewMedia({...newMedia, description: t})} multiline />
              <Text style={styles.label}>Tipo</Text>
              <View style={styles.typeRow}>{['video','audio','link'].map(t => (<TouchableOpacity key={t} style={[styles.typeBtn, newMedia.media_type===t && styles.typeBtnActive]} onPress={() => setNewMedia({...newMedia, media_type: t})}><Text style={[styles.typeBtnText, newMedia.media_type===t && {color:'#FFF'}]}>{t.charAt(0).toUpperCase()+t.slice(1)}</Text></TouchableOpacity>))}</View>
              <Text style={styles.label}>URL *</Text><TextInput style={styles.input} placeholder="https://..." placeholderTextColor="#6B7280" value={newMedia.url} onChangeText={t => setNewMedia({...newMedia, url: t})} autoCapitalize="none" />
              <TouchableOpacity style={styles.submitBtn} onPress={handleCreate}><Text style={styles.submitBtnText}>Adicionar</Text></TouchableOpacity>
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
  title: { fontSize: 28, fontWeight: 'bold', color: '#FFF' }, subtitle: { fontSize: 14, color: '#9CA3AF', marginTop: 2 },
  addButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#B91C1C', alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 }, contentPad: { paddingHorizontal: 20, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#FFF', marginBottom: 14, marginTop: 8 },
  socialGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 16 },
  socialCard: { flex: 1, minWidth: 100, backgroundColor: '#1F2937', borderRadius: 16, padding: 16, alignItems: 'center', borderWidth: 1 },
  socialIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  socialLabel: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  emptySmall: { alignItems: 'center', paddingVertical: 24, backgroundColor: '#1F2937', borderRadius: 16, marginBottom: 16 },
  emptyText: { color: '#9CA3AF', fontSize: 14 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  quickLink: { flex: 1, minWidth: '45%', backgroundColor: '#1F2937', borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  quickText: { color: '#D1D5DB', fontSize: 14, fontWeight: '500' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#EF444420', marginTop: -8, marginBottom: 12, gap: 4 },
  deleteBtnText: { color: '#EF4444', fontSize: 12, fontWeight: '500' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#1F2937', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 40, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#374151', marginBottom: 16 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  label: { color: '#D1D5DB', fontSize: 14, fontWeight: '500', marginBottom: 8, marginTop: 12 },
  input: { backgroundColor: '#374151', borderRadius: 12, padding: 14, color: '#FFF', fontSize: 16 },
  typeRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  typeBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#374151', alignItems: 'center' },
  typeBtnActive: { backgroundColor: '#B91C1C' },
  typeBtnText: { color: '#9CA3AF', fontWeight: '500' },
  submitBtn: { backgroundColor: '#B91C1C', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  submitBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
});
