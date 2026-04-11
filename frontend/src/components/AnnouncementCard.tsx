import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { pt } from 'date-fns/locale';
import { Announcement } from '../services/api';

interface AnnouncementCardProps {
  announcement: Announcement;
  onPress?: () => void;
}

export const AnnouncementCard: React.FC<AnnouncementCardProps> = ({ announcement, onPress }) => {
  const createdDate = parseISO(announcement.created_at);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      {announcement.is_important && (
        <View style={styles.importantBadge}>
          <Ionicons name="alert-circle" size={14} color="#FFF" />
          <Text style={styles.importantText}>Importante</Text>
        </View>
      )}
      {announcement.image_base64 && (
        <Image
          source={{ uri: `data:image/jpeg;base64,${announcement.image_base64}` }}
          style={styles.image}
          resizeMode="cover"
        />
      )}
      <View style={styles.content}>
        <Text style={styles.title}>{announcement.title}</Text>
        <Text style={styles.contentText} numberOfLines={3}>{announcement.content}</Text>
        <View style={styles.footer}>
          <Ionicons name="time-outline" size={14} color="#9CA3AF" />
          <Text style={styles.dateText}>
            {format(createdDate, "d 'de' MMMM 'às' HH:mm", { locale: pt })}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  importantBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  importantText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  image: {
    width: '100%',
    height: 160,
  },
  content: {
    padding: 16,
  },
  title: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  contentText: {
    color: '#D1D5DB',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    color: '#9CA3AF',
    fontSize: 12,
    marginLeft: 4,
  },
});
