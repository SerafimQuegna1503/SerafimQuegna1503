import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MediaContent } from '../services/api';

interface MediaCardProps {
  media: MediaContent;
}

const getMediaIcon = (type: string): keyof typeof Ionicons.glyphMap => {
  switch (type) {
    case 'video':
      return 'videocam';
    case 'audio':
      return 'musical-notes';
    default:
      return 'link';
  }
};

const getMediaColor = (type: string) => {
  switch (type) {
    case 'video':
      return '#EF4444';
    case 'audio':
      return '#8B5CF6';
    default:
      return '#3B82F6';
  }
};

export const MediaCard: React.FC<MediaCardProps> = ({ media }) => {
  const handlePress = async () => {
    try {
      await Linking.openURL(media.url);
    } catch (error) {
      console.error('Error opening URL:', error);
    }
  };

  const color = getMediaColor(media.media_type);

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress} activeOpacity={0.8}>
      <View style={[styles.iconContainer, { backgroundColor: `${color}20` }]}>
        <Ionicons name={getMediaIcon(media.media_type)} size={32} color={color} />
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.type, { color }]}>
            {media.media_type.charAt(0).toUpperCase() + media.media_type.slice(1)}
          </Text>
        </View>
        <Text style={styles.title}>{media.title}</Text>
        <Text style={styles.description} numberOfLines={2}>{media.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#6B7280" />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  content: {
    flex: 1,
  },
  header: {
    marginBottom: 4,
  },
  type: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  title: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  description: {
    color: '#9CA3AF',
    fontSize: 13,
    lineHeight: 18,
  },
});
