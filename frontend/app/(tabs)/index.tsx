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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { churchService, ChurchInfo } from '../../src/services/api';

export default function ChurchScreen() {
  const [churchInfo, setChurchInfo] = useState<ChurchInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchChurchInfo = useCallback(async () => {
    try {
      const response = await churchService.getInfo();
      setChurchInfo(response.data);
    } catch (error) {
      console.error('Error fetching church info:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchChurchInfo();
    setRefreshing(false);
  }, [fetchChurchInfo]);

  useEffect(() => {
    fetchChurchInfo();
  }, [fetchChurchInfo]);

  const handleOpenMap = () => {
    if (churchInfo?.latitude && churchInfo?.longitude) {
      const url = `https://www.google.com/maps/search/?api=1&query=${churchInfo.latitude},${churchInfo.longitude}`;
      Linking.openURL(url);
    } else if (churchInfo?.address) {
      const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(churchInfo.address)}`;
      Linking.openURL(url);
    }
  };

  const handleCall = () => {
    if (churchInfo?.phone) {
      Linking.openURL(`tel:${churchInfo.phone}`);
    }
  };

  const handleEmail = () => {
    if (churchInfo?.email) {
      Linking.openURL(`mailto:${churchInfo.email}`);
    }
  };

  const handleWebsite = () => {
    if (churchInfo?.website) {
      Linking.openURL(churchInfo.website);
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

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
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
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Ionicons name="home" size={48} color="#8B5CF6" />
          </View>
          <Text style={styles.churchName}>{churchInfo?.name || 'Super Igreja'}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sobre Nós</Text>
          <View style={styles.card}>
            <Text style={styles.aboutText}>
              {churchInfo?.about || 'Informações sobre a igreja.'}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Localização</Text>
          <TouchableOpacity style={styles.card} onPress={handleOpenMap}>
            <View style={styles.cardRow}>
              <View style={[styles.cardIcon, { backgroundColor: '#EF444420' }]}>
                <Ionicons name="location" size={24} color="#EF4444" />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Endereço</Text>
                <Text style={styles.cardValue}>{churchInfo?.address || 'Não informado'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6B7280" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contactos</Text>
          
          <TouchableOpacity style={styles.card} onPress={handleCall}>
            <View style={styles.cardRow}>
              <View style={[styles.cardIcon, { backgroundColor: '#10B98120' }]}>
                <Ionicons name="call" size={24} color="#10B981" />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Telefone</Text>
                <Text style={styles.cardValue}>{churchInfo?.phone || 'Não informado'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6B7280" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card} onPress={handleEmail}>
            <View style={styles.cardRow}>
              <View style={[styles.cardIcon, { backgroundColor: '#3B82F620' }]}>
                <Ionicons name="mail" size={24} color="#3B82F6" />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Email</Text>
                <Text style={styles.cardValue}>{churchInfo?.email || 'Não informado'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6B7280" />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card} onPress={handleWebsite}>
            <View style={styles.cardRow}>
              <View style={[styles.cardIcon, { backgroundColor: '#8B5CF620' }]}>
                <Ionicons name="globe" size={24} color="#8B5CF6" />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.cardLabel}>Website</Text>
                <Text style={styles.cardValue}>{churchInfo?.website || 'Não informado'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#6B7280" />
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Redes Sociais</Text>
          <View style={styles.socialContainer}>
            {churchInfo?.instagram && (
              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: '#E1306C20' }]}
                onPress={() => handleSocial('instagram')}
              >
                <Ionicons name="logo-instagram" size={28} color="#E1306C" />
                <Text style={styles.socialText}>Instagram</Text>
              </TouchableOpacity>
            )}
            {churchInfo?.facebook && (
              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: '#1877F220' }]}
                onPress={() => handleSocial('facebook')}
              >
                <Ionicons name="logo-facebook" size={28} color="#1877F2" />
                <Text style={styles.socialText}>Facebook</Text>
              </TouchableOpacity>
            )}
            {churchInfo?.youtube && (
              <TouchableOpacity
                style={[styles.socialButton, { backgroundColor: '#FF000020' }]}
                onPress={() => handleSocial('youtube')}
              >
                <Ionicons name="logo-youtube" size={28} color="#FF0000" />
                <Text style={styles.socialText}>YouTube</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#8B5CF620',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  churchName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardContent: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 2,
  },
  cardValue: {
    fontSize: 15,
    color: '#FFF',
    fontWeight: '500',
  },
  aboutText: {
    fontSize: 15,
    color: '#D1D5DB',
    lineHeight: 24,
  },
  socialContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  socialButton: {
    flex: 1,
    minWidth: 100,
    alignItems: 'center',
    paddingVertical: 20,
    borderRadius: 16,
  },
  socialText: {
    color: '#D1D5DB',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 8,
  },
});
