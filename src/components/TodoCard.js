import React from 'react';
import { TouchableOpacity, Text, View, Image, StyleSheet } from 'react-native';

const TodoCard = ({ item, onPress, colors }) => (
  <TouchableOpacity
    style={[styles.card, { backgroundColor: item.color || '#ffffff', borderColor: colors.border }]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    {!!item.image && (
      <Image source={{ uri: item.image }} style={styles.thumbnail} resizeMode="cover" />
    )}
    {!!item.title && (
      <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
    )}
    {!!item.description && (
      <Text style={styles.description} numberOfLines={5}>{item.description}</Text>
    )}
    {item.completed && (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>✓ Done</Text>
      </View>
    )}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    flex: 1, margin: 6, borderRadius: 12,
    borderWidth: 1, minHeight: 100, elevation: 2,
    overflow: 'hidden',
  },
  thumbnail:   { width: '100%', height: 120 },
  title:       { fontSize: 16, fontWeight: '600', color: '#202124', marginBottom: 6, paddingHorizontal: 14, paddingTop: 14 },
  description: { fontSize: 14, color: '#5F6368', lineHeight: 20, paddingHorizontal: 14, paddingBottom: 10 },
  badge: {
    marginHorizontal: 14, marginBottom: 10, alignSelf: 'flex-start',
    backgroundColor: '#e0f7e9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10,
  },
  badgeText:   { fontSize: 11, color: '#2e7d32', fontWeight: '600' },
});

export default TodoCard;
