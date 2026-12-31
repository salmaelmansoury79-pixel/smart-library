import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Book } from '../types';

interface BookCardProps {
  book: Book;
  onPress: () => void;
}

export function BookCard({ book, onPress }: BookCardProps) {
  const isAvailable = book.availableCopies > 0;

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {book.title}
        </Text>
        <Text style={styles.subtitle}>
          {book.author} • {book.category}
        </Text>
      </View>
      <View
        style={[
          styles.badge,
          isAvailable ? styles.badgeAvailable : styles.badgeUnavailable,
        ]}
      >
        <Text
          style={[
            styles.badgeText,
            isAvailable ? styles.textAvailable : styles.textUnavailable,
          ]}
        >
          {book.availableCopies} dispo.
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  info: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeAvailable: {
    backgroundColor: '#DCFCE7',
  },
  badgeUnavailable: {
    backgroundColor: '#FEE2E2',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  textAvailable: {
    color: '#166534',
  },
  textUnavailable: {
    color: '#991B1B',
  },
});