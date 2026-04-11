import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Linking,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { MediaCard } from '../../src/components/MediaCard';
import { mediaService, churchService, MediaContent, ChurchInfo } from '../../src/services/api';

export default function PlatformScreen() {
  const [media, setMedia] = useState<MediaContent[]>([]);
  const [churchInfo, setChurchInfo] = useState<ChurchInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newMedia, setNewMedia] = useState({
    title: '',
    description: '',
    media_type: 'video',
    url: '',
  });

  const fetchData = useCallback(async () => {
    try {
      const [mediaRes, churchRes] = await Promise.all([
        mediaService.getAll(),
        churchService.getInfo(),
      ]);
      setMedia(mediaRes.data);
      setChurchInfo(churchRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateMedia = async () => {
    if (!newMedia.title || !newMedia.url) {
      Alert.alert('Erro', 'Por favor, preencha o título e URL.');
      return;
    }
    try {
      await mediaService.create(newMedia);
      setModalVisible(false);
      setNewMedia({ title: '', description: '', media_type: 'video', url: '' });
      fetchData();
      Alert.alert('Sucesso', 'Conteúdo adicionado com sucesso!');
    } catch (error) {
      console.error('Error creating media:', error);
      Alert.alert('Erro', 'Não foi possível adicionar o conteúdo.');
    }
  };

  const handleSocial = (platform: string) => {
    let url = '';
    switch (platform) {
      case 'instagram':
        url = `https://instagram.com/${churchInfo?.instagram?.replace('@', '')}`;
        break;
      case 'facebook':
        url = `https://facebook.com/${churchInfo?.facebook}`;
        break;
      case 'youtube':
        url = `https://youtube.com/${churchInfo?.youtube}`;
        break;
    }
    if (url) Linking.openURL(url);
  };

  const socialLinks = [
    { platform: 'youtube', icon: 'logo-youtube' as const, color: '#FF0000', label: 'YouTube', value: churchInfo?.youtube },
    { platform: 'instagram', icon: 'logo-instagram' as const, color: '#E1306C', label: 'Instagram', value: churchInfo?.instagram },
    { platform: 'facebook', icon: 'logo-facebook' as const, color: '#1877F2', label: 'Facebook', value: churchInfo?.facebook },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Plataforma</Text>
          <Text style={styles.subtitle}>Conteúdos e redes sociais</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#8B5CF6"
              colors={['#8B5CF6']}
            />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Redes Sociais</Text>
            <View style={styles.socialGrid}>
              {socialLinks.filter(s => s.value).map((social) => (
                <TouchableOpacity
                  key={social.platform}
                  style={[styles.socialCard, { borderColor: `${social.color}50` }]}
                  onPress={() => handleSocial(social.platform)}
                >
                  <View style={[styles.socialIconContainer, { backgroundColor: `${social.color}20` }]}>
                    <Ionicons name={social.icon} size={32} color={social.color} />
                  </View>
                  <Text style={styles.socialLabel}>{social.label}</Text>
                  <Text style={styles.socialValue}>{social.value}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Conteúdos</Text>
            {media.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="play-circle-outline" size={48} color="#4B5563" />
                <Text style={styles.emptyText}>Nenhum conteúdo disponível</Text>
              </View>
            ) : (
              media.map((item) => <MediaCard key={item.id} media={item} />)
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Links Rápidos</Text>
            <View style={styles.quickLinksGrid}>
              <TouchableOpacity
                style={styles.quickLink}
                onPress={() => churchInfo?.website && Linking.openURL(churchInfo.website)}
              >
                <Ionicons name="globe-outline" size={24} color="#3B82F6" />
                <Text style={styles.quickLinkText}>Website</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickLink}
                onPress={() => churchInfo?.email && Linking.openURL(`mailto:${churchInfo.email}`)}
              >
                <Ionicons name="mail-outline" size={24} color="#10B981" />
                <Text style={styles.quickLinkText}>Email</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickLink}
                onPress={() => churchInfo?.phone && Linking.openURL(`tel:${churchInfo.phone}`)}
              >
                <Ionicons name="call-outline" size={24} color="#F59E0B" />
                <Text style={styles.quickLinkText}>Telefone</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickLink}
                onPress={() => {
                  if (churchInfo?.address) {
                    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(churchInfo.address)}`;
                    Linking.openURL(url);
                  }
                }}
              >
                <Ionicons name="location-outline" size={24} color="#EF4444" />
                <Text style={styles.quickLinkText}>Mapa</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Novo Conteúdo</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Título *</Text>
              <TextInput
                style={styles.input}
                placeholder="Título do conteúdo"
                placeholderTextColor="#6B7280"
                value={newMedia.title}
                onChangeText={(text) => setNewMedia({ ...newMedia, title: text })}
              />

              <Text style={styles.inputLabel}>Descrição</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Descrição do conteúdo"
                placeholderTextColor="#6B7280"
                multiline
                numberOfLines={3}
                value={newMedia.description}
                onChangeText={(text) => setNewMedia({ ...newMedia, description: text })}
              />

              <Text style={styles.inputLabel}>Tipo</Text>
              <View style={styles.typeButtons}>
                {['video', 'audio', 'link'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeButton,
                      newMedia.media_type === type && styles.typeButtonActive,
                    ]}
                    onPress={() => setNewMedia({ ...newMedia, media_type: type })}
                  >
                    <Ionicons
                      name={type === 'video' ? 'videocam' : type === 'audio' ? 'musical-notes' : 'link'}
                      size={20}
                      color={newMedia.media_type === type ? '#FFF' : '#9CA3AF'}
                    />
                    <Text
                      style={[
                        styles.typeButtonText,
                        newMedia.media_type === type && styles.typeButtonTextActive,
                      ]}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>URL *</Text>
              <TextInput
                style={styles.input}
                placeholder="https://..."
                placeholderTextColor="#6B7280"
                value={newMedia.url}
                onChangeText={(text) => setNewMedia({ ...newMedia, url: text })}
                autoCapitalize="none"
                keyboardType="url"
              />

              <TouchableOpacity style={styles.submitButton} onPress={handleCreateMedia}>
                <Text style={styles.submitButtonText}>Adicionar Conteúdo</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 2,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 14,
  },
  socialGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  socialCard: {
    flex: 1,
    minWidth: 100,
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
  },
  socialIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  socialLabel: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  socialValue: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#1F2937',
    borderRadius: 16,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 14,
    marginTop: 8,
  },
  quickLinksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickLink: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quickLinkText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1F2937',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  inputLabel: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#374151',
    borderRadius: 12,
    padding: 14,
    color: '#FFF',
    fontSize: 16,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#374151',
    gap: 6,
  },
  typeButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  typeButtonText: {
    color: '#9CA3AF',
    fontWeight: '500',
  },
  typeButtonTextActive: {
    color: '#FFF',
  },
  submitButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
